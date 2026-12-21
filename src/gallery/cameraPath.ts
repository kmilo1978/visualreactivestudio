// Camera-only translation of Fractr's MIT Mandelbox distance estimator.
// See FRACTR_LICENSE.txt and THIRD_PARTY_NOTICES.md.
type V = [number, number, number];
export type CameraFrame = { position: V; forward: V; look: V; clearance: number };
const step = 1 / 20,
  clearance = 0.055,
  maxFrames = 20 * 3600;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V, b: number): V => [a[0] * b, a[1] * b, a[2] * b];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V): V => mul(a, 1 / Math.max(1e-9, Math.hypot(...a)));
const mix = (a: V, b: V, t: number): V => add(mul(a, 1 - t), mul(b, t));
export function distance(point: V, scale = 1) {
  const p = mul(point, 1 / scale);
  let z: V = [...p],
    dr = 1;
  for (let i = 0; i < 6; i++) {
    if (Math.hypot(...z) > 100) break;
    z = z.map((v) => clamp(v, -1, 1) * 2 - v) as V;
    const r = dot(z, z),
      factor = r < 0.25 ? 4 : r < 1 ? 1 / r : 1;
    z = add(mul(z, factor * -1.5), p);
    dr = dr * factor * 1.5 + 1;
  }
  return (Math.hypot(...z) / Math.abs(dr)) * scale;
}
function normal(p: V, scale: number): V {
  const h = 0.002,
    axis = (i: number): V => [
      i === 0 ? h : 0,
      i === 1 ? h : 0,
      i === 2 ? h : 0,
    ];
  return unit(
    [0, 1, 2].map(
      (i) =>
        distance(add(p, axis(i)), scale) -
        distance(add(p, mul(axis(i), -1)), scale),
    ) as V,
  );
}
function rand(index: number, seed: number, channel: number) {
  let x =
    (index ^ Math.imul(seed, 0x9e3779b1) ^ Math.imul(channel, 0x85ebca6b)) | 0;
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return (((x ^ (x >>> 16)) >>> 0) / 4294967295) * 2 - 1;
}
function noise(t: number, seed: number, channel: number) {
  const i = Math.floor(t),
    f = t - i,
    u = f * f * (3 - 2 * f);
  return rand(i, seed, channel) * (1 - u) + rand(i + 1, seed, channel) * u;
}
export function structureScale(seconds: number, seed: number) {
  return 1 + 0.035 * noise(seconds * 0.015, seed, 8);
}
export class CameraPath {
  private states: CameraFrame[] = [
    {
      position: [0.32, 0.18, 2.8],
      forward: unit([-0.12, -0.05, -1]),
      look: unit([-0.12, -0.05, -1]),
      clearance: distance([0.32, 0.18, 2.8]),
    },
  ];
  readonly seed: number;
  constructor(seed = 1234) {
    this.seed = seed;
  }
  private next(previous: CameraFrame, index: number): CameraFrame {
    const time = index * step,
      p = previous.position;
    const wander: V = [
      noise(time * 0.037, this.seed, 1) * 0.55,
      noise(time * 0.029, this.seed, 2) * 0.42,
      -0.62 + noise(time * 0.017, this.seed, 3) * 0.22,
    ];
    const scale = structureScale(time, this.seed);
    let target = unit(wander),
      proximity = distance(p, scale);
    // Keep the explorer near geometry instead of escaping into empty space.
    const seek = clamp((proximity - 0.32) / 0.8, 0, 0.9);
    target = unit(mix(target, unit(mul(p, -1)), seek));
    if (proximity < clearance * 4) {
      const n = normal(p, scale),
        toward = dot(target, n);
      if (toward < 0) target = unit(add(target, mul(n, -toward + 0.18)));
    }
    const forward = unit(
      mix(previous.forward, target, 1 - Math.exp(-step * 0.36)),
    );
    let proposed = add(p, mul(forward, step * 0.13));
    let d = distance(proposed, scale);
    // Distance estimators are approximate. Reject unsafe moves, then try a
    // small tangential move. Never claim this is exact collision detection.
    if (!Number.isFinite(d) || d < clearance) {
      const n = normal(p, scale),
        tangent = unit(add(forward, mul(n, -dot(forward, n))));
      proposed = add(p, mul(tangent, step * 0.04));
      d = distance(proposed, scale);
      if (!Number.isFinite(d) || d < clearance) {
        proposed = add(p, mul(n, step * 0.1));
        d = distance(proposed, scale);
        if (!Number.isFinite(d) || d < clearance) {
          proposed = p;
          d = proximity;
        }
      }
    }
    // Steer the gaze independently of motion, so a tangential flight keeps
    // the Mandelbox in view instead of looking out into empty space.
    const gaze = unit(mix(forward, unit(mul(proposed, -1)), 0.75));
    const look = unit(mix(previous.look, gaze, 1 - Math.exp(-step * 0.45)));
    return { position: proposed, forward, look, clearance: d };
  }
  sample(seconds: number): CameraFrame {
    const at =
      clamp(Number.isFinite(seconds) ? seconds : 0, 0, (maxFrames - 2) * step) /
      step;
    const i = Math.floor(at),
      f = at - i;
    while (this.states.length <= i + 1)
      this.states.push(
        this.next(this.states[this.states.length - 1], this.states.length),
      );
    const a = this.states[i],
      b = this.states[i + 1];
    return {
      position: mix(a.position, b.position, f),
      forward: unit(mix(a.forward, b.forward, f)),
      look: unit(mix(a.look, b.look, f)),
      clearance: a.clearance + (b.clearance - a.clearance) * f,
    };
  }
}
