import { Mixer, type Transition } from "./mixer";
import { sanctuary } from "./sanctuary";
import { cosmos } from "./cosmos";
import { trance } from "./trance";
import { depth } from "./depth";
import { fractal3d } from "./fractal3d";
import { voyages } from "./voyages";
import { fractr } from "./fractr";
import { advanced } from "./advanced";
import { CameraPath, structureScale } from "./cameraPath";
const inner = [
  ...cosmos,
  ...sanctuary,
  ...trance,
  ...depth,
  ...fractal3d,
  ...voyages,
  ...fractr,
  ...advanced,
];
import * as T from "three";
import { shape, meshVertex, meshFragment } from "./geometry";
import { cloud, pointsVertex, pointsFragment } from "./particles";
import { common, screen, quad, finish, iterate } from "./passes";
import { field } from "./fields";

export type Params = {
  speed: number;
  intensity: number;
  scale: number;
  rotation: number;
  complexity: number;
  brightness: number;
  cameraDistance?: number;
  cameraYaw?: number;
  cameraPitch?: number;
  cameraSeed?: number;
  pathOffset?: number;
  fogDensity?: number;
  lightPower?: number;
  kaleido?: number;
  echo?: number;
  kaleidoSegments?: number;
  kaleidoDepth?: number;
  kaleidoRotation?: number;
  color: string;
  color2: string;
  background: string;
};
export type Features = {
  low: number;
  mid: number;
  high: number;
  beat: number;
  volume: number;
};

const categories = [
  "Geometría 3D",
  "Fractales",
  "Partículas",
  "Materiales",
  "Psicodélicos",
  "Inmersivas",
  "Arte psicodélico",
];
const names = [
  "Torus Knot|Glass Torus|Hilbert Curve|Fibonacci Sphere|Sacred Geometry|Morphing Icosahedron|Möbius Strip|Lissajous 3D|Superformula|Parametric Spiral",
  "Mandelbrot|Julia Set|Mandelbulb|Mandelbox|Menger Sponge|Sierpinski|Fractal Tunnel|Infinite Portal|Apollonian Fractal|Recursive Geometry",
  "Galaxy|Particle Explosion|Cosmic Dust|Particle Vortex|Audio Reactive Rain|Particle Sphere|Starfield|Fireflies|Lorenz Attractor|Particle Waves",
  "Liquid Metal|Iridescent Glass|Lava Flow|Plasma|Neon Tubes|Holographic Surface|Aurora Borealis|Energy Field|Reaction Diffusion|Fluid Simulation",
  "Infinite Tunnel|Kaleidoscope|Mirror Dimension|Psychedelic Spiral|Hypnotic Waves|Chromatic Distortion|Glitch|Feedback Loop|Rainbow Portal|Cosmic Dimension",
  "Prism Cathedral|Opal Bloom|Orbital Foundry|Crystal Circuit",
  "Bosque astral|Ojo solar",
];
const notes = [
  "Nudo de filamentos de luz|Anillo de reflejos especulares|Trayectoria cúbica continua|Puntos sobre una esfera áurea|Roseta de doce arcos|Poliedro elástico|Cinta de una cara|Órbita armónica|Superficie floral|Hélice de radio creciente",
  "Viaje al borde del conjunto|Plano complejo de constante móvil|Potencias esféricas iteradas|Pliegues e inversiones 3D|Cubo perforado recursivo|Tetraedros autosimilares|Pliegues logarítmicos|Marcos en expansión|Círculos por inversión|Órbitas plegadas",
  "Brazos de polvo espiral|Pulsos radiales|Nube turbulenta|Remolino ascendente|Cascada de gotas|Membrana de estrellas|Viaje interestelar|Destellos flotantes|Dinámica caótica de tres variables|Oleaje de puntos",
  "Reflejos sobre líquido|Burbuja de interferencias|Gotas incandescentes|Ondas superpuestas|Cables luminosos|Barrido de líneas|Cortinas de luz|Órbitas vibrantes|Difusión de Gray–Scott|Advección de tinta",
  "Rejilla en fuga|Mosaico plegado|Reflejos en cuadrantes|Espiral logarítmica|Anillos de fase|Desfase de canales|Saltos de barrido|Ecos de imagen rotados|Halo de espectro continuo|Inversiones estelares",
  "Vuelo entre arcos de filigrana|Pétalos de película iridiscente|Anillos de metal por raymarching|Circuito prismático recursivo",
  "Hongos luminosos y esporas de luz|Mandala fractal con iris y órbitas solares",
];
const meshes = (i: number) => i < 10;
const dots = (i: number) => i >= 20 && i < 30;
const iterative = (i: number) => [38, 39, 47].includes(i);
const palettes = [
  ["#9747ff", "#38eeff"],
  ["#008af8", "#67ffbd"],
  ["#eb2974", "#ffa561"],
  ["#653bff", "#ff4bb7"],
  ["#2848ed", "#73bcff"],
  ["#e8671e", "#ffe08b"],
];
const original = names.flatMap((row, g) =>
  row.split("|").map((name, j) => {
    const i = g * 10 + j;
    const [color, color2] = palettes[(i * 7 + g) % palettes.length];
    return {
      name,
      id: name.toLowerCase().replaceAll(" ", "-"),
      category: categories[g],
      description: notes[g].split("|")[j],
      color,
      color2,
      engine: meshes(i)
        ? "Three.js"
        : dots(i)
          ? "Points"
          : g === 1
            ? "Fractal"
            : "GLSL",
      license: "Original",
      cost: i >= 50 || iterative(i) || (i >= 10 && i <= 15) ? "high" : "medium",
    };
  }),
);

export const journeys = inner.map(
  ({ name, description, color, color2 }, index) => ({
    name,
    description,
    color,
    color2,
    id: "viaje-" + (index + 1),
    category:
      index >= 21
        ? "Exploración fractal 3D"
        : index >= 19
          ? "Viajes inmersivos"
          : index >= 18
            ? "Motor fractal 3D"
            : index >= 15
              ? "Fractales profundos"
              : ["Cosmos", "Santuarios", "Trance"][Math.floor(index / 5)],
    engine: "GLSL",
    license: "Original",
    cost: "high",
  }),
);
export const effects = [...original, ...journeys];
export type Blend = {
  id: string;
  params: Params;
  mode: Transition;
  amount: number;
};
function color(s: string) {
  return new T.Color().setStyle(s, T.LinearSRGBColorSpace);
}
function target() {
  return new T.WebGLRenderTarget(1, 1, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  });
}
export class Gallery {
  private cameraPaths = new Map<number, CameraPath>();
  private gpu = new T.WebGLRenderer({
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  private camera = new T.PerspectiveCamera(43, 1, 0.05, 60);
  private buffer = target();
  private mixer = new Mixer();
  private scratch = [
    new T.WebGLRenderTarget(1, 1, { depthBuffer: false }),
    new T.WebGLRenderTarget(1, 1, { depthBuffer: false }),
  ];
  private plane = new T.PlaneGeometry(2, 2);
  private points = cloud();
  private pictures: T.Texture[] = [];
  readonly ready = Promise.all(
    ["bosque", "ojo"].map(async (name, index) => {
      const pic = await new T.TextureLoader().loadAsync(
        "./art/" + name + ".png",
      );
      pic.wrapS = pic.wrapT = T.MirroredRepeatWrapping;
      this.pictures[index] = pic;
    }),
  )
    .then(() => window.dispatchEvent(new Event("vrs-restored")))
    .catch(() => false);
  private u = {
    pathEye: { value: new T.Vector3(0, 0, 2.8) },
    pathForward: { value: new T.Vector3(0, 0, -1) },
    structureScale: { value: 1 },
    kaleido: { value: 0 },
    echo: { value: 0 },
    kaleidoSegments: { value: 6 },
    kaleidoDepth: { value: 0.5 },
    kaleidoRotation: { value: 0 },
    artwork: { value: null as T.Texture | null },
    cameraDistance: { value: 4 },
    cameraYaw: { value: 0 },
    cameraPitch: { value: 0 },
    fogDensity: { value: 1 },
    lightPower: { value: 1 },
    c1: { value: new T.Color() },
    c2: { value: new T.Color() },
    bg: { value: new T.Color() },
    res: { value: new T.Vector2() },
    sizePx: { value: new T.Vector2() },
    t: { value: 0 },
    b: { value: 0 },
    h: { value: 0 },
    m: { value: 0 },
    k: { value: 0 },
    zoom: { value: 1 },
    angle: { value: 0 },
    brightness: { value: 1 },
    stars: { value: 0 },
    frame: { value: 0 },
    src: { value: this.buffer.texture },
  };
  private post = new T.Mesh(
    this.plane,
    new T.ShaderMaterial({
      uniforms: this.u,
      vertexShader: quad,
      fragmentShader: finish,
    }),
  );
  private cache = new Map<
    number,
    | T.Mesh<T.BufferGeometry, T.ShaderMaterial>
    | T.Points<T.BufferGeometry, T.ShaderMaterial>
  >();
  constructor() {
    this.gpu.domElement.addEventListener("webglcontextrestored", () =>
      window.dispatchEvent(new Event("vrs-restored")),
    );
    this.camera.position.z = 5;
    this.post.frustumCulled = false;
  }
  private build(i: number) {
    if (meshes(i)) {
      const flag =
        ["", "#define GLASS", "", "#define SPHERE", "", "#define MORPH"][i] ??
        "";
      const prefix = flag + "\n" + common;
      return new T.Mesh(
        shape(i),
        new T.ShaderMaterial({
          uniforms: this.u,
          vertexShader: prefix + meshVertex,
          fragmentShader: prefix + meshFragment,
          side: T.DoubleSide,
        }),
      );
    }
    if (dots(i))
      return new T.Points(
        this.points,
        new T.ShaderMaterial({
          uniforms: this.u,
          defines: i === 24 ? { RAIN: 1 } : {},
          vertexShader: common + pointsVertex(i - 20),
          fragmentShader: pointsFragment,
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      );
    return new T.Mesh(
      this.plane,
      new T.ShaderMaterial({
        uniforms: this.u,
        vertexShader: quad,
        fragmentShader:
          screen +
          (i >= original.length
            ? inner[i - original.length].shader
            : iterative(i)
              ? iterate(i)
              : field(i)),
      }),
    );
  }
  render(
    id: string,
    width: number,
    height: number,
    timeSeconds: number,
    p: Params,
    a: Features,
    blend?: Blend,
    target?: T.WebGLRenderTarget,
  ): HTMLCanvasElement {
    if (blend && blend.amount < 1) {
      this.mixer.resize(width, height);
      this.render(
        blend.id,
        width,
        height,
        timeSeconds,
        blend.params,
        a,
        undefined,
        this.mixer.from,
      );
      this.render(
        id,
        width,
        height,
        timeSeconds,
        p,
        a,
        undefined,
        this.mixer.to,
      );
      return this.mixer.draw(this.gpu, this.camera, blend.mode, blend.amount);
    }
    const i = effects.findIndex((e) => e.id === id);
    if (i < 0) throw Error("Efecto desconocido: " + id);
    const gpu = this.gpu,
      u = this.u,
      cam = this.camera,
      canvas = gpu.domElement;
    if (gpu.getContext().isContextLost()) throw Error("Contexto WebGL perdido");
    if (canvas.width !== width || canvas.height !== height)
      gpu.setSize(width, height, false);
    this.buffer.setSize(width, height);
    if (i >= 54 && i < original.length) {
      u.artwork.value = this.pictures[i - 54] ?? null;
      if (!u.artwork.value) throw Error("Cargando ilustración…");
    }
    u.res.value.set(width, height);
    u.sizePx.value.copy(u.res.value);
    u.c1.value.copy(color(p.color));
    u.c2.value.copy(color(p.color2));
    u.bg.value.copy(color(p.background));
    gpu.setClearColor(new T.Color(p.background));
    u.b.value = a.low * 0.16 * p.intensity;
    u.h.value = (a.high + 0.28 * a.volume) * p.intensity;
    u.m.value = a.mid * p.intensity;
    const t = (u.t.value = timeSeconds * p.speed);
    const fit =
      i >= original.length
        ? (1 + 0.22 * u.b.value) / (1 + u.b.value)
        : i === 0
          ? 0.8
          : i === 2
            ? 0.69
            : i === 13 || i === 14 || i === 4 || i === 9
              ? 0.83
              : i === 12
                ? 1.19
                : 1;
    const z = (u.zoom.value = Math.max(0.05, p.scale) * (1 + u.b.value) * fit);
    u.angle.value = p.rotation;
    u.k.value = p.complexity;
    u.stars.value = Number(meshes(i) || dots(i));
    u.brightness.value = p.brightness;
    u.cameraDistance.value = p.cameraDistance ?? 4;
    u.cameraYaw.value = p.cameraYaw ?? 0;
    u.cameraPitch.value = p.cameraPitch ?? 0;
    u.fogDensity.value = p.fogDensity ?? 1;
    u.lightPower.value = p.lightPower ?? 1;
    u.kaleido.value = p.kaleido ?? 0;
    u.echo.value = p.echo ?? 0;
    u.kaleidoSegments.value = p.kaleidoSegments ?? 6;
    u.kaleidoDepth.value = p.kaleidoDepth ?? 0.5;
    u.kaleidoRotation.value = p.kaleidoRotation ?? 0;
    if (id === "viaje-22") {
      const seed = p.cameraSeed ?? 1234;
      let path = this.cameraPaths.get(seed);
      if (!path) {
        if (this.cameraPaths.size >= 4)
          this.cameraPaths.delete(this.cameraPaths.keys().next().value!);
        path = new CameraPath(seed);
        this.cameraPaths.set(seed, path);
      }
      const pathTime = timeSeconds * p.speed + (p.pathOffset ?? 0);
      const camera = path.sample(pathTime);
      u.t.value = Math.max(0, Math.min(3599.9, pathTime));
      u.pathEye.value.fromArray(camera.position);
      u.pathForward.value.fromArray(camera.look);
      u.structureScale.value = structureScale(Math.max(0, pathTime), seed);
    }
    let obj = this.cache.get(i);
    if (!obj) {
      obj = this.build(i);
      obj.frustumCulled = false;
      this.cache.set(i, obj);
    }
    cam.aspect = width / height;
    cam.zoom = z * Math.min(1, cam.aspect);
    cam.updateProjectionMatrix();
    if (meshes(i))
      obj.rotation.set(
        0.31 + 0.36 * Math.sin(t * 0.34),
        0.38 + t * 0.29,
        p.rotation + t * 0.14,
      );
    if (dots(i)) {
      this.points.setDrawRange(
        0,
        Math.floor((i === 27 ? 1100 : 20000) * Math.max(0.02, p.complexity)),
      );
      obj.rotation.set(
        i === 28 ? 1.14 : 0.12,
        i === 24 || i === 26 || i === 29 ? 0 : t * 0.16,
        p.rotation + 0.17,
      );
    }
    u.src.value = this.scratch[0].texture;
    if (iterative(i)) {
      const ratio = Math.min(1, 480 / Math.max(width, height));
      const w = Math.ceil(width * ratio),
        h = Math.ceil(height * ratio);
      this.scratch.forEach((rt) => rt.setSize(w, h));
      for (let f = 0; f <= 22; f++) {
        u.frame.value = f;
        u.src.value = this.scratch[(f + 1) % 2].texture;
        if (f === 22) u.sizePx.value.copy(u.res.value);
        else u.sizePx.value.set(w, h);
        gpu.setRenderTarget(f === 22 ? this.buffer : this.scratch[f % 2]);
        gpu.render(obj, cam);
      }
    } else {
      gpu.setRenderTarget(this.buffer);
      gpu.render(obj, cam);
    }
    gpu.setRenderTarget(target ?? null);
    u.src.value = this.buffer.texture;
    gpu.render(this.post, cam);
    return canvas;
  }
  dispose() {
    this.cache.forEach((o, i) => {
      o.material.dispose();
      if (meshes(i)) o.geometry.dispose();
    });
    this.pictures.forEach((pic) => pic.dispose());
    this.mixer.dispose();
    this.cache.clear();
    this.post.material.dispose();
    this.plane.dispose();
    this.points.dispose();
    this.buffer.dispose();
    this.scratch.forEach((rt) => rt.dispose());
    this.gpu.dispose();
    this.gpu.forceContextLoss();
  }
}
