import { FFT_SIZE, computeSpectrogram } from "../audio/fft";

export const fps = 60;
export const edges = [20, 60, 250, 500, 2000, 4000, 20000];
const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const quiet = () => ({
  rms: 0,
  volume: 0,
  bands: [0, 0, 0, 0, 0, 0],
  centroid: 0,
  flux: 0,
  beat: 0,
  onset: false,
  silent: true,
  low: 0,
  mid: 0,
  high: 0,
});
export type Features = ReturnType<typeof quiet>;
export function interpolateFeatures(a: Features, b: Features, weight: number): Features {
  const t = Math.max(0, Math.min(1, weight));
  const mix = (x: number, y: number) => x + (y - x) * t;
  return {
    rms: mix(a.rms, b.rms),
    volume: mix(a.volume, b.volume),
    bands: a.bands.map((value, i) => mix(value, b.bands[i] ?? value)),
    centroid: mix(a.centroid, b.centroid),
    flux: mix(a.flux, b.flux),
    beat: mix(a.beat, b.beat),
    low: mix(a.low, b.low),
    mid: mix(a.mid, b.mid),
    high: mix(a.high, b.high),
    onset: a.onset,
    silent: a.silent,
  };
}
export type Dynamics = {
  attack: number;
  release: number;
  sensitivity: number;
  threshold: number;
};

// The FFT is discarded immediately. Only compact features persist per frame.
export class Analyzer {
  private previous = new Float32Array(FFT_SIZE / 2);
  read(data: Float32Array, rate: number) {
    const fft = computeSpectrogram(data, rate)[0];
    const f = quiet();
    let power = 0,
      weight = 0,
      change = 0,
      band = 0;
    for (const x of data) power += x * x;
    f.rms = Math.sqrt(power / data.length);
    f.silent = f.rms < 0.001;
    f.volume = clamp(f.rms * 3);
    for (let i = 1; i < fft.length; i++) {
      const hz = (i * rate) / FFT_SIZE;
      if (hz < 20) continue;
      if (hz >= 20000) break;
      while (hz >= edges[band + 1]) band++;
      f.bands[band] += fft[i] ** 2;
      change += Math.max(0, fft[i] - this.previous[i]) ** 2;
      weight += fft[i];
      f.centroid += hz * fft[i];
    }
    this.previous.set(fft);
    f.centroid /= weight || 1;
    f.flux = clamp(5 * Math.sqrt(change));
    f.bands = f.bands.map((v, j) => clamp(Math.sqrt(v) * (5 + j)));
    return f;
  }
}

export function smooth(
  f: Features,
  prev: Features,
  p: Dynamics,
  dt = 1 / fps,
): Features {
  function envelope(raw: number, last: number) {
    const target = clamp(raw * p.sensitivity);
    return (
      target +
      (last - target) *
        Math.exp(-dt / Math.max(0.0001, target > last ? p.attack : p.release))
    );
  }
  const bands = f.bands.map((v, i) => envelope(v, prev.bands[i]));
  const onset = !f.silent && f.flux * p.sensitivity > p.threshold;
  return {
    ...f,
    bands,
    onset,
    volume: envelope(f.volume, prev.volume),
    beat: onset ? 1 : prev.beat * Math.exp(-dt / 0.09),
    low: Math.max(bands[0], bands[1]),
    mid: Math.max(bands[2], bands[3]),
    high: Math.max(bands[4], bands[5]),
  };
}

// Flux autocorrelation. Return 0 for insufficient evidence, never a default tempo.
export function tempo(frames: Features[]) {
  let best = 0,
    period = 0;
  const x = frames.map((f) => Math.max(0, f.flux - 0.045));
  if (x.length < fps * 2) return 0;
  for (let lag = 18; lag <= 60; lag++) {
    let score = 0;
    for (let i = lag; i < x.length; i++) score += x[i] * x[i - lag];
    if (score > best) {
      best = score;
      period = lag;
    }
  }
  return period ? Math.round((60 * fps) / period) : 0;
}

export async function analyze(buffer: AudioBuffer, cancelled: () => boolean) {
  const analyzer = new Analyzer(),
    frames: Features[] = [];
  const data = new Float32Array(FFT_SIZE);
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) =>
    buffer.getChannelData(i),
  );
  for (let i = 0; i < buffer.duration * fps; i++) {
    const offset = Math.round((i * buffer.sampleRate) / fps) - FFT_SIZE / 2;
    data.fill(0);
    for (const channel of channels) {
      for (
        let j = Math.max(0, -offset);
        j < FFT_SIZE && j + offset < channel.length;
        j++
      )
        data[j] += channel[offset + j] / channels.length;
    }
    frames.push(analyzer.read(data, buffer.sampleRate));
    if (i % 360 === 359) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (cancelled())
        throw new DOMException("Análisis cancelado", "AbortError");
    }
  }
  return frames;
}
