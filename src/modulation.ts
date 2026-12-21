import type { Layer } from "./project";
import type { Features, Sound } from "./sound";

export function envelope(previous: number, input: number, dt: number, attack: number, release: number) {
  const tau = input > previous ? attack : release;
  return previous + (input - previous) * (1 - Math.exp(-Math.max(0, dt) / Math.max(0.01, tau)));
}
function amplitude(a: Features, band: number) {
  return Math.max(0, Math.min(1, band === 6 ? a.beat : band < 0 ? a.volume : (a.bands[band] ?? 0)));
}
/** Recorded audio is sampled on a fixed clock so seeks and exports reproduce the same envelope. */
export class Modulation {
  private buffer: AudioBuffer | null = null;
  private cache = new Map<string, number[]>();
  private live = new Map<number, { t: number; value: number; key: string }>();
  value(s: Sound, layer: Layer, time: number, a: Features, index: number) {
    if (layer.modSource === "off") return 0;
    if (layer.modSource === "lfo") return 0.5 + 0.5 * Math.sin(time * layer.modRate * 2 * Math.PI);
    if (s.autonomous) return 0;
    const key = [layer.modBand, layer.modAttack, layer.modRelease, s.attack, s.release, s.sensitivity, s.threshold].join("/");
    if (s.isLive) {
      const old = this.live.get(index);
      const dt = old && old.key === key ? Math.max(0, Math.min(0.1, time - old.t)) : 0;
      const value = envelope(old?.key === key ? old.value : 0, amplitude(a, layer.modBand), dt, layer.modAttack, layer.modRelease);
      this.live.set(index, { t: time, value, key });
      return value;
    }
    if (this.buffer !== s.buffer) { this.buffer = s.buffer; this.cache.clear(); }
    if (!s.buffer || time < 0 || time >= s.duration) return 0;
    let values = this.cache.get(key);
    if (!values) {
      if (this.cache.size >= 16) this.cache.delete(this.cache.keys().next().value!);
      values = []; this.cache.set(key, values);
    }
    const at = time * 30, i = Math.floor(at);
    while (values.length <= i + 1) {
      const n = values.length;
      values.push(envelope(values[n - 1] ?? 0, amplitude(s.frame(n / 30), layer.modBand), 1 / 30, layer.modAttack, layer.modRelease));
    }
    return values[i] + (values[i + 1] - values[i]) * (at - i);
  }
}
function hue(color: string, angle: number) {
  const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
  const [r, g, b] = rgb, c = Math.cos(angle), s = Math.sin(angle);
  const out = [
    (.213 + .787*c - .213*s)*r + (.715 - .715*c - .715*s)*g + (.072 - .072*c + .928*s)*b,
    (.213 - .213*c + .143*s)*r + (.715 + .285*c + .140*s)*g + (.072 - .072*c - .283*s)*b,
    (.213 - .213*c - .787*s)*r + (.715 - .715*c + .715*s)*g + (.072 + .928*c + .072*s)*b,
  ];
  return "#" + out.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0")).join("");
}
export function applyModulation(layer: Layer, value: number): Layer {
  const amount = Math.max(0, Math.min(1, value)) * layer.modAmount;
  switch (layer.modTarget) {
    case "zoom": return { ...layer, cameraDistance: Math.min(8, layer.cameraDistance + amount * 2), scale: Math.min(10, layer.scale * (1 + amount * 0.3)) };
    case "light": return { ...layer, lightPower: Math.min(3, layer.lightPower + amount), brightness: Math.min(10, layer.brightness + amount * 0.4) };
    case "rotation": return { ...layer, rotation: Math.max(-7, Math.min(7, layer.rotation + amount * 0.3)) };
    case "color": return { ...layer, color: hue(layer.color, amount * Math.PI), color2: hue(layer.color2, amount * Math.PI) };
    case "prism": return { ...layer, shift: Math.min(1, layer.shift + amount * 0.35) };
  }
}
