import { describe, expect, it } from "vitest";
import { envelope, Modulation, applyModulation } from "./modulation";
import { fresh } from "./project";
import type { Sound, Features } from "./sound";

const features = (v: number): Features => ({ low: v, mid: v, high: v, volume: v, beat: v, bands: [v,v,v,v,v,v], rms: v, centroid: 0, flux: 0, onset: false, silent: v === 0 });
describe("modulación", () => {
  it("suaviza el ataque y la liberación según el tiempo transcurrido", () => {
    const raised = envelope(0, 1, .1, .2, .5);
    expect(raised).toBeGreaterThan(0);
    expect(raised).toBeLessThan(1);
    expect(envelope(raised, 0, .1, .2, .5)).toBeGreaterThan(0);
    expect(envelope(0, 1, .2, .2, .5)).toBeCloseTo(envelope(envelope(0, 1, .1, .2, .5), 1, .1, .2, .5));
  });
  it("reproduce el mismo valor al buscar y al recorrer el audio", () => {
    const sound = { buffer: {}, duration: 10, isLive: false, autonomous: false, attack: .01, release: .1, sensitivity: 1, threshold: 0, frame: (t: number) => features(t < 1 ? 0 : .8) } as unknown as Sound;
    const layer = { ...fresh(), modSource: "audio" as const };
    const mod = new Modulation();
    const sought = mod.value(sound, layer, 2, features(.8), 0);
    mod.value(sound, layer, .5, features(0), 0);
    expect(mod.value(sound, layer, 2, features(.8), 0)).toBe(sought);
    expect(sought).toBeGreaterThan(.7);
    expect(applyModulation(layer, sought).scale).toBeGreaterThan(layer.scale);
  });
});
