import * as mp4 from "mp4-muxer";
import * as webm from "webm-muxer";
import {
  createVideoConfigCandidates,
  getSupportedVideoConfig,
  waitForVideoQueue,
  closeEncoder,
  withTimeout,
  yieldToBrowser,
} from "./export/webcodecs";

export type Options = {
  width: number;
  height: number;
  fps: number;
  bitrate: number;
  start: number;
  end: number;
  audio: boolean;
  format: "mp4" | "webm";
};

async function choose(o: Options, buffer: AudioBuffer) {
  const { width, height, fps, bitrate, format } = o;
  if (
    ![width, height].every(
      (n) => Number.isInteger(n) && n >= 16 && n <= 4096 && n % 2 === 0,
    ) ||
    width * height > 4096 * 2160 ||
    ![24, 30, 60].includes(fps) ||
    !Number.isFinite(bitrate) ||
    bitrate <= 0 ||
    bitrate > 200e6 ||
    !["mp4", "webm"].includes(format) ||
    typeof VideoFrame === "undefined"
  )
    return null;
  const base = { width, height, bitrate, framerate: fps };
  const video = await getSupportedVideoConfig(
    format === "mp4"
      ? createVideoConfigCandidates(
          { ...base, avc: { format: "avc" } },
          width,
          height,
          fps,
        )
          .filter((v) => v.latencyMode === "quality")
          .slice(0, 3)
      : [
          { ...base, codec: "vp09.00.51.08" },
          { ...base, codec: "vp8" },
        ],
  );
  if (!video) return null;
  if (!o.audio) return { video, audio: null };
  const audio = {
    codec: format === "mp4" ? "mp4a.40.2" : "opus",
    sampleRate: buffer.sampleRate,
    numberOfChannels: buffer.numberOfChannels,
    bitrate: 192000,
  };
  if (
    typeof AudioData === "undefined" ||
    !(await AudioEncoder.isConfigSupported(audio)).supported
  )
    return null;
  return { video, audio };
}

export async function supported(o: Options, buffer: AudioBuffer) {
  try {
    return !!(await choose(o, buffer));
  } catch {
    return false;
  }
}

// Enqueue matching PCM slices alongside frames. Both start at timestamp zero.
function sendAudio(
  encoder: AudioEncoder,
  buffer: AudioBuffer,
  offset: number,
  start: number,
  end: number,
) {
  const frames = end - start;
  if (frames < 1) return;
  const { numberOfChannels, sampleRate } = buffer;
  const data = new Float32Array(frames * numberOfChannels);
  for (let ch = 0; ch < numberOfChannels; ch++)
    data.set(
      buffer.getChannelData(ch).subarray(offset + start, offset + end),
      ch * frames,
    );
  const pcm = new AudioData({
    data,
    numberOfChannels,
    sampleRate,
    numberOfFrames: frames,
    format: "f32-planar",
    timestamp: Math.round((start * 1e6) / sampleRate),
  });
  try {
    encoder.encode(pcm);
  } finally {
    pcm.close();
  }
}

export async function movie(
  o: Options,
  buffer: AudioBuffer,
  draw: (canvas: HTMLCanvasElement, t: number) => void | Promise<void>,
  progress: (v: number) => void,
  signal: AbortSignal,
): Promise<Blob> {
  signal.throwIfAborted();
  const { width, height, fps, start, end, format } = o;
  if (!(start >= 0 && end > start && end <= buffer.duration + 0.00001))
    throw Error("Intervalo de exportación inválido");
  const config = await choose(o, buffer);
  if (!config) throw Error("Este navegador no admite la configuración elegida");
  signal.throwIfAborted();
  const total = Math.ceil((end - start) * fps - 1e-9);
  const video = { width, height, frameRate: fps };
  const audio = {
    numberOfChannels: buffer.numberOfChannels,
    sampleRate: buffer.sampleRate,
  };
  const muxer =
    format === "mp4"
      ? new mp4.Muxer({
          target: new mp4.ArrayBufferTarget(),
          firstTimestampBehavior: "offset",
          fastStart: {
            expectedVideoChunks: total,
            expectedAudioChunks:
              Math.ceil(((end - start) * buffer.sampleRate) / 1024) + 16,
          },
          video: { ...video, codec: "avc" },
          audio: o.audio ? { ...audio, codec: "aac" } : undefined,
        })
      : new webm.Muxer({
          target: new webm.ArrayBufferTarget(),
          firstTimestampBehavior: "offset",
          video: {
            ...video,
            codec: config.video.codec === "vp8" ? "V_VP8" : "V_VP9",
          },
          audio: o.audio ? { ...audio, codec: "A_OPUS" } : undefined,
        });
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  let error: unknown,
    frames = 0,
    chunks = 0;
  const fail = (e: unknown) => {
    error ??= e;
  };
  const check = () => {
    signal.throwIfAborted();
    if (error) throw error;
  };
  const ve = new VideoEncoder({
    error: fail,
    output: (chunk, meta) => {
      try {
        muxer.addVideoChunk(chunk, meta);
        frames++;
      } catch (e) {
        fail(e);
      }
    },
  });
  let ae: AudioEncoder | undefined;
  function close() {
    closeEncoder(ve);
    if (ae) closeEncoder(ae);
  }
  try {
    signal.addEventListener("abort", close, { once: true });
    ve.configure(config.video);
    if (config.audio) {
      ae = new AudioEncoder({
        error: fail,
        output: (chunk, meta) => {
          try {
            muxer.addAudioChunk(chunk, meta);
            chunks++;
          } catch (e) {
            fail(e);
          }
        },
      });
      ae.configure(config.audio);
    }
    const offset = Math.round(start * buffer.sampleRate);
    const samples = Math.min(
      buffer.length - offset,
      Math.round(end * buffer.sampleRate) - offset,
    );
    let cursor = 0;
    progress(0);
    for (let i = 0; i < total; i++) {
      check();
      await draw(canvas, start + i / fps);
      check();
      if (canvas.width !== width || canvas.height !== height)
        throw Error("Cambió el tamaño del lienzo");
      const timestamp = Math.round((i * 1e6) / fps);
      const frame = new VideoFrame(canvas, {
        timestamp,
        duration:
          Math.round(Math.min(end - start, (i + 1) / fps) * 1e6) - timestamp,
      });
      try {
        ve.encode(frame, { keyFrame: i % (2 * fps) === 0 });
      } finally {
        frame.close();
      }
      if (ae) {
        const until = Math.min(
          samples,
          Math.round(((i + 1) * buffer.sampleRate) / fps),
        );
        sendAudio(ae, buffer, offset, cursor, until);
        cursor = until;
      }
      if (ve.encodeQueueSize > 6) await waitForVideoQueue(ve, 3, check, signal);
      if (i % 4 === 0) {
        progress((0.97 * (i + 1)) / total);
        await yieldToBrowser();
      }
    }
    check();
    await withTimeout(
      Promise.all([ve.flush(), ae?.flush()]),
      60000,
      "El codificador no responde",
    );
    check();
    if (frames !== total || (ae && !chunks))
      throw Error("El codificador produjo un archivo incompleto");
    muxer.finalize();
    const result = new Blob([muxer.target.buffer], { type: "video/" + format });
    progress(1);
    return result;
  } finally {
    signal.removeEventListener("abort", close);
    close();
    canvas.width = canvas.height = 1;
  }
}
