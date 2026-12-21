import { FFT_SIZE, computeWaveform } from "../audio/fft";
import {
  Analyzer,
  analyze,
  fps,
  quiet,
  smooth,
  tempo,
  interpolateFeatures,
  type Features,
} from "./analysis";
import { demoFile } from "./demo";
export { demoFile };
export type { Features } from "./analysis";

export class Sound {
  buffer: AudioBuffer | null = null;
  file: File | null = null;
  waveform: number[] = [];
  bpm = 0;
  sensitivity = 1;
  threshold = 0.14;
  attack = 0.012;
  release = 0.12;
  private ctx?: AudioContext;
  private gain?: GainNode;
  private level = 0.8;
  private source?: AudioBufferSourceNode;
  private stream?: MediaStream;
  private input?: MediaStreamAudioSourceNode;
  private meter?: AnalyserNode;
  private liveAnalyzer = new Analyzer();
  private lastLive = quiet();
  private liveData = new Float32Array(FFT_SIZE);
  private lastRead = 0;
  private raw: Features[] = [];
  private cache: Features[] = [];
  private key = "";
  private offset = 0;
  private clock = 0;
  private from = 0;
  private to = 0;
  private repeat = false;
  private request = 0;
  autonomous = false;
  private silentRunning = false;
  private trackRange: [number, number] = [0, 0];

  get volume() {
    return this.level;
  }
  set volume(x: number) {
    this.level = Math.max(0, Math.min(x, 2));
    if (this.gain && this.ctx)
      this.gain.gain.setTargetAtTime(this.level, this.ctx.currentTime, 0.01);
  }
  get isLive() {
    return !!this.stream;
  }
  setAutonomous(enabled: boolean) {
    if (enabled === this.autonomous) return;
    const resume = this.playing && !this.isLive;
    this.pause();
    if (enabled) {
      this.trackRange = [this.from, this.to];
      this.from = 0;
      this.to = 900;
    }
    this.autonomous = enabled;
    if (!enabled) {
      [this.from, this.to] = this.trackRange;
      this.offset = Math.min(this.offset, this.duration);
    }
    if (resume) this.play();
  }
  get playing() {
    return !!this.source || this.isLive || this.silentRunning;
  }
  get duration() {
    return this.autonomous ? 900 : (this.buffer?.duration ?? 0);
  }
  get time() {
    if (!this.playing || !this.ctx) return this.offset;
    const t = this.ctx.currentTime - this.clock + this.offset;
    if (this.isLive) return t;
    if (this.loop && t >= this.end && this.end > this.start)
      return this.start + ((t - this.start) % (this.end - this.start));
    if (this.silentRunning && t >= this.duration) {
      this.silentRunning = false;
      this.offset = this.duration;
    }
    return Math.min(this.duration, t);
  }
  get start() {
    return this.from;
  }
  set start(x: number) {
    this.changeRange(x, this.to, this.repeat);
  }
  get end() {
    return this.to;
  }
  set end(x: number) {
    this.changeRange(this.from, x, this.repeat);
  }
  get loop() {
    return this.repeat;
  }
  set loop(x: boolean) {
    this.changeRange(this.from, this.to, x);
  }
  private changeRange(a: number, b: number, loop: boolean) {
    const restart = !!this.source && (this.repeat || loop);
    if (restart) this.pause();
    this.to = Math.min(this.duration, Math.max(0.01, b));
    this.from = Math.max(0, Math.min(a, this.to - 0.01));
    this.repeat = loop;
    if (restart) this.play();
  }
  private context() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.gain = this.ctx.createGain();
      this.gain.gain.value = this.level;
      this.gain.connect(this.ctx.destination);
    }
    return this.ctx;
  }
  async load(file: File) {
    if (
      !file.size ||
      file.size > 256 * 1024 * 1024 ||
      !/\.(mp3|m4a|wav|ogg|oga|flac|aac|opus|webm|mp4)$/i.test(file.name)
    )
      throw Error("Formato de audio no admitido o archivo superior a 256 MB");
    const token = ++this.request;
    const ctx = this.context();
    const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
    if (buffer.duration > 3600) throw Error("El audio supera una hora");
    const frames = await analyze(buffer, () => token !== this.request);
    if (token !== this.request)
      throw new DOMException("Carga cancelada", "AbortError");
    this.stop();
    this.autonomous = false;
    this.file = file;
    this.buffer = buffer;
    this.from = 0;
    this.to = buffer.duration;
    this.raw = frames;
    this.cache = [];
    this.waveform = Array.from(computeWaveform(buffer.getChannelData(0), 1024));
    this.bpm = tempo(frames);
  }
  async demo() {
    await this.load(demoFile());
  }
  async live(system: boolean) {
    const token = ++this.request;
    const ctx = this.context();
    void ctx.resume();
    const stream = await (system
      ? navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
      : navigator.mediaDevices.getUserMedia({ audio: true }));
    try {
      if (token !== this.request)
        throw new DOMException("Captura cancelada", "AbortError");
      if (!stream.getAudioTracks().length)
        throw Error("Activa Compartir audio en el selector");
      const input = ctx.createMediaStreamSource(stream);
      const meter = ctx.createAnalyser();
      meter.fftSize = FFT_SIZE;
      input.connect(meter);
      this.stop();
      this.autonomous = false;
      this.input = input;
      this.meter = meter;
      this.stream = stream;
      for (const track of stream.getTracks())
        track.onended = () => {
          if (this.stream === stream) this.stop();
        };
      this.clock = this.lastRead = ctx.currentTime;
      this.liveAnalyzer = new Analyzer();
      this.lastLive = quiet();
      // Keep the previous local track available when capture ends.
    } catch (error) {
      stream.getTracks().forEach((track) => track.stop());
      throw error;
    }
  }
  play() {
    if (this.playing || (!this.buffer && !this.autonomous)) return;
    const ctx = this.context();
    void ctx.resume();
    if (this.autonomous) {
      if (!this.buffer && this.to <= this.from) this.to = this.duration;
      if (this.offset >= this.duration) this.offset = 0;
      if (this.loop && (this.offset < this.start || this.offset >= this.end))
        this.offset = this.start;
      this.clock = ctx.currentTime;
      this.silentRunning = true;
      return;
    }
    const source = ctx.createBufferSource();
    source.buffer = this.buffer!;
    source.connect(this.gain!);
    if (this.loop) {
      source.loop = true;
      source.loopStart = this.start;
      source.loopEnd = this.end;
      if (this.offset < this.start || this.offset >= this.end)
        this.offset = this.start;
    } else if (this.offset >= this.duration) this.offset = 0;
    source.onended = () => {
      if (source !== this.source) return;
      source.disconnect();
      this.source = undefined;
      this.offset = this.duration;
    };
    this.source = source;
    this.clock = ctx.currentTime;
    source.start(this.clock, this.offset);
  }
  pause() {
    this.offset = this.time;
    this.silentRunning = false;
    if (this.source) {
      this.source.onended = null;
      this.source.stop();
      this.source.disconnect();
      this.source = undefined;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.input?.disconnect();
      this.meter?.disconnect();
      this.stream = this.input = this.meter = undefined;
      this.offset = 0;
    }
  }
  stop() {
    this.request++;
    this.pause();
    this.offset = 0;
  }
  seek(seconds: number) {
    if (!this.buffer && !this.autonomous) return;
    const resume = this.playing;
    this.pause();
    this.offset = Math.min(this.duration, Math.max(0, seconds));
    if (resume) this.play();
  }
  energyAt(time: number) {
    if (this.isLive || this.autonomous) return 0;
    return this.raw[Math.floor(time * fps)]?.volume ?? 0;
  }
  frame(time: number): Features {
    if (this.autonomous && !this.isLive) return quiet();
    if (this.meter && this.ctx) {
      const now = this.ctx.currentTime,
        dt = now - this.lastRead;
      if (dt >= 1 / 120) {
        this.meter.getFloatTimeDomainData(this.liveData);
        this.lastLive = smooth(
          this.liveAnalyzer.read(this.liveData, this.ctx.sampleRate),
          this.lastLive,
          this,
          dt,
        );
        this.lastRead = now;
      }
      return this.lastLive;
    }
    if (
      !this.raw.length ||
      time < 0 ||
      time >= this.duration ||
      !Number.isFinite(time)
    )
      return quiet();
    const key = [
      this.attack,
      this.release,
      this.sensitivity,
      this.threshold,
    ].join("/");
    if (key !== this.key) {
      this.key = key;
      this.cache = [];
    }
    const position = time * fps;
    const index = Math.min(Math.floor(position), this.raw.length - 1);
    const next = Math.min(index + 1, this.raw.length - 1);
    while (this.cache.length <= next) {
      const i = this.cache.length;
      this.cache.push(smooth(this.raw[i], this.cache[i - 1] ?? quiet(), this));
    }
    return interpolateFeatures(
      this.cache[index],
      this.cache[next],
      position - index,
    );
  }
  dispose() {
    this.stop();
    this.buffer = this.file = null;
    this.waveform = [];
    this.cache = this.raw = [];
    this.gain?.disconnect();
    void this.ctx?.close();
    this.ctx = this.gain = undefined;
  }
}
