import { expect, it } from "vitest";
import { Analyzer, analyze, quiet, smooth, tempo } from "./analysis";
import { Sound, demoFile } from "./index";

it("routes synthetic tones to all six bands, follows their onset and releases on silence", () => {
  const settings = new Sound();
  for (const [band, hz] of [44, 120, 372, 1100, 3150, 8400].entries()) {
    const dsp = new Analyzer();
    const signal = Float32Array.from(
      { length: 2048 },
      (_, i) => 0.45 * Math.sin((2 * Math.PI * hz * i) / 44100),
    );
    const raw = dsp.read(signal, 44100);
    const active = smooth(raw, quiet(), settings);
    expect(active.bands.indexOf(Math.max(...active.bands))).toBe(band);
    expect(active.centroid).toBeCloseTo(hz, -2);
    expect(active.rms).toBeCloseTo(0.318, 1);
    expect(active.beat).toBe(1);
    expect(smooth(dsp.read(signal, 44100), active, settings).onset).toBe(false);
    const silent = smooth(
      dsp.read(new Float32Array(2048), 44100),
      active,
      settings,
    );
    expect(silent.silent).toBe(true);
    expect(silent.volume).toBeLessThan(active.volume);
    expect(silent.volume).toBeGreaterThan(0);
  }
});

it("recognizes the rendered 120 BPM demo and reports no tempo for silence", async () => {
  const bytes = await demoFile().arrayBuffer();
  const samples = Float32Array.from(
    new Int16Array(bytes, 44),
    (v) => v / 32768,
  );
  const buffer = {
    getChannelData: () => samples,
    sampleRate: 44100,
    duration: 8,
    numberOfChannels: 1,
  } as unknown as AudioBuffer;
  const frames = await analyze(buffer, () => false);
  expect(tempo(frames)).toBe(120);
  expect(tempo(frames.map(() => quiet()))).toBe(0);
});
