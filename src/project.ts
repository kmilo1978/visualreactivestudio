import Dexie from "dexie";
import { z } from "zod";
import { effects } from "./gallery";
const num = z.number().min(0).max(10),
  unit = num.max(1),
  hex = z.string().regex(/^#[0-9a-f]{6}$/i),
  text = z.string().max(180);
const id = text.refine((s) => effects.some((e) => e.id === s) || s === "milk");
const layer = z
  .object({
    id,
    kind: z.enum(["FX", "Texto", "Imagen", "Vídeo", "Modelo"]),
    name: text,
    asset: z.string().uuid().optional(),
    speed: num,
    intensity: num,
    scale: num,
    rotation: z.number().min(-7).max(7),
    complexity: num,
    brightness: num,
    cameraDistance: z.number().min(1.5).max(8).default(2.7),
    cameraYaw: z.number().min(-3.14).max(3.14).default(0),
    cameraPitch: z.number().min(-1.3).max(1.3).default(0),
    cameraSeed: z.number().int().min(1).max(2147483647).default(1234),
    pathOffset: z.number().min(-10800).max(10800).default(0),
    fogDensity: z.number().min(0).max(4).default(1),
    lightPower: z.number().min(0).max(3).default(1),
    bassGain: num.max(3).default(1),
    midGain: num.max(3).default(1),
    trebleGain: num.max(3).default(1),
    modSource: z.enum(["off", "audio", "lfo"]).default("off"),
    modTarget: z.enum(["zoom", "light", "rotation", "color", "prism"]).default("zoom"),
    modBand: z.number().int().min(-1).max(6).default(1),
    modAmount: z.number().min(0).max(1).default(0.35),
    modAttack: z.number().min(0.01).max(1).default(0.12),
    modRelease: z.number().min(0.01).max(2).default(0.5),
    modRate: z.number().min(0.01).max(2).default(0.15),
    kaleido: z.number().min(0).max(1).default(0),
    kaleidoSegments: z.number().int().min(2).max(24).default(6),
    kaleidoDepth: z.number().min(0).max(1).default(0.5),
    kaleidoRotation: z.number().min(-3.14).max(3.14).default(0),
    echo: z.number().min(0).max(1).default(0),
    color: hex,
    color2: hex,
    background: hex,
    opacity: unit,
    x: unit,
    y: unit,
    band: z.number().int().min(-1).max(6),
    hidden: z.boolean(),
    locked: z.boolean(),
    blend: z.enum(["source-over", "screen", "lighter", "multiply", "overlay"]),
    font: z.enum(["Arial", "Georgia", "monospace", "Impact"]),
    glow: num,
    outline: num,
    saturation: num,
    contrast: num,
    vignette: unit,
    pixel: num,
    shift: num,
    grain: num,
    exposure: num,
    blur: num.max(1).default(0),
    chroma: num.max(1).default(0),
    bloom: num.max(1).default(0),
    scanlines: unit.default(0),
    imageWarp: num.max(1).default(0),
    imageEcho: unit.default(0),
    imageKaleido: z.number().int().min(1).max(12).default(1),
    imageHue: z.number().min(-180).max(180).default(0),
    glitchType: z.enum(["none", "rgb", "blocks", "tear", "smear", "slice", "mosaic", "scanlines", "static", "wave", "melt", "ghost", "crush", "drift", "shards"]).default("none"),
    glitchAmount: unit.default(0),
    glitchSpeed: num.max(4).default(1),
    motionPreset: z.enum(["still", "sway", "push", "pull", "breathe", "orbit", "pan", "tilt", "spiral", "shake"]).default("still"),
    motionAmount: unit.default(0),
    trigger: z.enum(["always", "kick", "bass", "snare", "hats"]).default("always"),
  })
  .refine(
    (l) => Boolean(l.asset) === ["Imagen", "Vídeo", "Modelo"].includes(l.kind),
    "Recurso de capa incorrecto",
  );
export type Layer = z.infer<typeof layer>;
export const fresh = (id = "torus-knot"): Layer => ({
  kind: "FX",
  id,
  name: "NOVA",
  speed: 1,
  intensity: 1,
  scale: 1,
  rotation: 0,
  complexity: 1,
  brightness: 1,
  cameraDistance: 2.7,
  cameraYaw: 0,
  cameraPitch: 0,
  cameraSeed: 1234,
  pathOffset: 0,
  fogDensity: 1,
  lightPower: 1,
  bassGain: 1,
  midGain: 1,
  trebleGain: 1,
  modSource: "off",
  modTarget: "zoom",
  modBand: 1,
  modAmount: 0.35,
  modAttack: 0.12,
  modRelease: 0.5,
  modRate: 0.15,
  kaleido: 0,
  kaleidoSegments: 6,
  kaleidoDepth: 0.5,
  kaleidoRotation: 0,
  echo: 0,
  color: "#9747ff",
  color2: "#38eeff",
  background: "#060518",
  opacity: 1,
  x: 0.5,
  y: 0.5,
  band: -1,
  hidden: false,
  locked: false,
  blend: "source-over",
  font: "Arial",
  glow: 0,
  outline: 0,
  saturation: 1,
  contrast: 1,
  vignette: 0,
  pixel: 0,
  shift: 0,
  grain: 0,
  exposure: 1,
  blur: 0,
  chroma: 0,
  bloom: 0,
  scanlines: 0,
  imageWarp: 0,
  imageEcho: 0,
  imageKaleido: 1,
  imageHue: 0,
  glitchType: "none",
  glitchAmount: 0,
  glitchSpeed: 1,
  motionPreset: "still",
  motionAmount: 0,
  trigger: "always",
});
export const schema = z.object({
  version: z.literal(1),
  mix: z
    .object({
      start: z.number().min(0).max(3600),
      end: z.number().min(0).max(3600),
      loop: z.boolean(),
      volume: num.max(2),
      sensitivity: num.max(4),
      attack: unit,
      release: unit,
      threshold: unit,
    })
    .optional(),
  title: text,
  layers: z.array(layer).min(1).max(8),
  marks: z
    .array(
      z.object({
        t: z.number().min(0).max(86400),
        id: id.optional(),
        value: num.optional(),
        duration: z.number().min(0.1).max(10).optional(),
        transition: z.enum([
          "Corte",
          "Fundido",
          "Zoom",
          "Flash",
          "Deslizar",
          "Glitch",
          "Negro",
          "Iris",
          "Neblina",
          "Vórtice",
          "Prisma",
          "Enfoque",
          "Marea",
          "Aurora",
        ]),
      }),
    )
    .max(500),
  auto: z.boolean(),
  track: z.string().uuid().optional(),
  ratio: z.enum(["16:9", "9:16", "1:1", "4:5", "Libre"]),
  width: z.number().int().min(128).max(4096),
  height: z.number().int().min(128).max(4096),
});
export type Project = z.infer<typeof schema>;
export const initial = (): Project => ({
  version: 1,
  title: "Órbita nocturna",
  layers: [fresh()],
  marks: [],
  auto: false,
  ratio: "16:9",
  width: 1280,
  height: 720,
});
const db = new Dexie("vrs1");
db.version(1).stores({ projects: "title", assets: "", prefs: "" });
export const projects = db.table<Project, string>("projects"),
  assets = db.table<File, string>("assets"),
  prefs = db.table("prefs");
export function download(b: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function dims(p: Project, h: number) {
  if (p.ratio === "Libre") return [p.width, p.height].map((x) => x - (x % 2));
  const [x, y] = p.ratio.split(":").map(Number);
  return [x, y].map((n) => 2 * Math.round((h * n) / Math.min(x, y) / 2));
}
export const assetKeys = (p: Project) => [
  ...new Set(
    [p.track, ...p.layers.map((l) => l.asset)].filter((x): x is string => !!x),
  ),
];
export async function pack(p: Project) {
  const { zipSync } = await import("fflate");
  const data: Record<string, Uint8Array> = {};
  const names: Record<string, string> = {};
  let total = 0;
  for (const k of assetKeys(p)) {
    const f = await assets.get(k);
    if (!f) throw Error("Falta recurso");
    if ((total += f.size) > 299e6)
      throw Error("El ZIP supera el límite de 300 MB");
    data[k] = new Uint8Array(await f.arrayBuffer());
    names[k] = f.name;
  }
  data["manifest.json"] = new TextEncoder().encode(
    JSON.stringify({ project: p, names }),
  );
  download(
    new Blob([new Uint8Array(zipSync(data, { level: 0 }))]),
    p.title + ".zip",
  );
}
export async function unpack(f: File) {
  if (f.size > 300e6) throw Error("Archivo demasiado grande");
  if (!/\.zip$/i.test(f.name)) {
    if (f.size > 2e6) throw Error("JSON demasiado grande");
    return schema.parse(JSON.parse(await f.text()));
  }
  const { unzipSync } = await import("fflate");
  let total = 0,
    count = 0;
  const data = unzipSync(new Uint8Array(await f.arrayBuffer()), {
    filter: (e) => {
      if (
        ++count > 10 ||
        e.compression !== 0 ||
        e.size !== e.originalSize ||
        (total += e.size) > 300e6
      )
        throw Error("ZIP no válido");
      return true;
    },
  });
  if (!data["manifest.json"] || data["manifest.json"].length > 2e6)
    throw Error("Manifiesto no válido");
  const { project, names } = JSON.parse(
    new TextDecoder().decode(data["manifest.json"]),
  );
  const p = schema.parse(project);
  for (const key of assetKeys(p)) {
    if (!data[key] || typeof names[key] !== "string")
      throw Error("Falta recurso");
    const next = crypto.randomUUID();
    await assets.put(new File([new Uint8Array(data[key])], names[key]), next);
    if (p.track === key) p.track = next;
    p.layers.forEach((l) => {
      if (l.asset === key) l.asset = next;
    });
  }
  return p;
}
