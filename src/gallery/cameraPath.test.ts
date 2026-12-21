import { describe, expect, it } from "vitest";
import { CameraPath, distance, structureScale } from "./cameraPath";

describe("deterministic fractal camera", () => {
  it("replays the same route for preview, seek and export", () => {
    const first = new CameraPath(1234);
    const linear = Array.from({ length: 601 }, (_, i) => first.sample(i / 20));
    const seek = new CameraPath(1234);
    for (const index of [600, 1, 250, 400, 0]) {
      expect(seek.sample(index / 20)).toEqual(linear[index]);
    }
    expect(new CameraPath(42).sample(30).position).not.toEqual(
      linear[600].position,
    );
  });

  it("keeps finite, bounded steps and rejects sampled unsafe moves", () => {
    const path = new CameraPath(1234);
    let previous = path.sample(0);
    for (let i = 1; i <= 18000; i++) {
      const frame = path.sample(i / 20);
      expect(frame.position.every(Number.isFinite)).toBe(true);
      expect(
        Math.hypot(...frame.position.map((v, j) => v - previous.position[j])),
      ).toBeLessThan(0.007);
      expect(
        distance(frame.position, structureScale(i / 20, 1234)),
      ).toBeGreaterThanOrEqual(0.0549);
      previous = frame;
    }
  });
});
