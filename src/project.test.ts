import { expect, it } from "vitest";
import { initial, schema, dims } from "./project";
import { effects } from "./gallery";
it("rejects unknown shaders and invalid opacity", () => {
  const p = initial();
  expect(schema.parse(p)).toEqual(p);
  p.layers[0].id = "javascript:alert(1)";
  expect(schema.safeParse(p).success).toBe(false);
  p.layers[0].id = effects[0].id;
  p.layers[0].opacity = 4;
  expect(schema.safeParse(p).success).toBe(false);
});
it("uses even dimensions and unique ids", () => {
  expect(new Set(effects.map((e) => e.id)).size).toBe(56);
  expect(dims(initial(), 1080)).toEqual([1920, 1080]);
  expect(dims({ ...initial(), ratio: "9:16" }, 2160)).toEqual([2160, 3840]);
  expect(dims({ ...initial(), ratio: "4:5" }, 720)).toEqual([720, 900]);
});


