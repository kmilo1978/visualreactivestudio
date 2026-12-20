import * as THREE from "three";

// Rebuild a small, static subset. No CSS, href, SMIL, filters, entities or
// embedded HTML. Paint servers are allowed only by local fragment ID.
async function staticSvg(file: File) {
  if (file.size > 2 * 1024 * 1024) throw Error("SVG superior a 2 MB");
  const text = await file.text();
  if (/<!DOCTYPE|<!ENTITY/i.test(text))
    throw Error("No se permiten entidades XML");
  const ns = "http://www.w3.org/2000/svg";
  const root = new DOMParser().parseFromString(
    text,
    "image/svg+xml",
  ).documentElement;
  if (root.localName !== "svg" || root.namespaceURI !== ns)
    throw Error("SVG inválido");
  const tags = new Set(
    "svg g path rect circle polygon polyline line ellipse defs linearGradient radialGradient stop title desc".split(
      " ",
    ),
  );
  const attrs = new Set(
    "id viewBox width height x y cx cy r rx ry fx fy x1 x2 y1 y2 d points transform fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin opacity gradientUnits gradientTransform offset stop-color stop-opacity preserveAspectRatio".split(
      " ",
    ),
  );
  let count = 0;
  function copy(el: Element, depth: number): Element {
    if (++count > 12000 || depth > 64) throw Error("SVG demasiado complejo");
    const out = document.createElementNS(ns, el.localName);
    for (const { name, value } of el.attributes) {
      if (!attrs.has(name) || /[\\@:;/*]/.test(value)) continue;
      if (/url/i.test(value) && !/^url\(#[\w-]+\)$/.test(value)) continue;
      out.setAttribute(name, value);
    }
    for (const child of Array.from(el.children))
      if (child.namespaceURI === ns && tags.has(child.localName))
        out.append(copy(child, depth + 1));
    return out;
  }
  const clean = copy(root, 0);
  if (!clean.querySelector("path,rect,circle,polygon,polyline,line,ellipse"))
    throw Error("Convierte el SVG a trazados");
  return new Blob([new XMLSerializer().serializeToString(clean)], {
    type: "image/svg+xml",
  });
}

function inspectModel(data: ArrayBuffer, binary: boolean) {
  const view = new DataView(data);
  if (
    binary &&
    (view.getUint32(0, true) !== 0x46546c67 ||
      view.getUint32(4, true) !== 2 ||
      view.getUint32(8, true) !== data.byteLength ||
      view.getUint32(16, true) !== 0x4e4f534a)
  )
    throw Error("Cabecera GLB inválida");
  const json = new TextDecoder().decode(
    binary ? new Uint8Array(data, 20, view.getUint32(12, true)) : data,
  );
  const spec = JSON.parse(json, (key, value) => {
    if (["__proto__", "constructor", "prototype"].includes(key))
      throw Error("Clave no admitida");
    if (
      key === "uri" &&
      (typeof value !== "string" ||
        !/^data:(application\/(octet-stream|gltf-buffer)|image\/(png|jpeg|webp));base64,/i.test(
          value,
        ))
    )
      throw Error("Se requieren recursos integrados en el modelo");
    return value;
  });
  if (
    spec.asset?.version !== "2.0" ||
    !spec.meshes?.length ||
    spec.nodes?.length > 4096 ||
    spec.images?.length > 64
  )
    throw Error(
      "Se necesita un modelo glTF 2.0 con mallas y hasta 4096 nodos y 64 imágenes",
    );
  let total = 0;
  for (const { count } of spec.accessors ?? []) {
    if (!Number.isSafeInteger(count) || count < 0 || (total += count) > 12e6)
      throw Error("Modelo demasiado complejo");
  }
  return binary ? data : json;
}

function releaseGroup(group: THREE.Group) {
  const textures = new Set<THREE.Texture>();
  group.traverse((node) => {
    if (!(
      node instanceof THREE.Mesh ||
      node instanceof THREE.Points ||
      node instanceof THREE.Line
    ))
      return;
    node.geometry.dispose();
    for (const material of [node.material].flat()) {
      for (const value of Object.values(material))
        if (value instanceof THREE.Texture) textures.add(value);
      material.dispose();
    }
  });
  for (const texture of textures) {
    if (texture.image instanceof ImageBitmap) texture.image.close();
    texture.dispose();
  }
}

type Item = { draw: (t: number) => CanvasImageSource; dispose: () => void };

export class Media {
  private items = new Map<string, Item>();
  private pending = new Map<string, symbol>();
  private renderer?: THREE.WebGLRenderer;
  private async model(file: File): Promise<Item> {
    if (!/\.gl(b|tf)$/i.test(file.name) || file.size > 64 * 1024 * 1024)
      throw Error("Se requiere glTF o GLB hasta 64 MB");
    const input = inspectModel(
      await file.arrayBuffer(),
      /\.glb$/i.test(file.name),
    );
    const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
    const manager = new THREE.LoadingManager();
    manager.setURLModifier((url) => {
      if (!/^(blob:|data:)/i.test(url))
        throw Error("Recurso externo bloqueado");
      return url;
    });
    const model = await new GLTFLoader(manager).parseAsync(input, "");
    const scene = new THREE.Scene(),
      pivot = new THREE.Group();
    const box = new THREE.Box3().setFromObject(model.scene);
    const size = box.getSize(new THREE.Vector3()).length();
    if (!Number.isFinite(size) || size <= 0) {
      releaseGroup(model.scene);
      throw Error("Modelo sin geometría visible");
    }
    model.scene.position.sub(box.getCenter(new THREE.Vector3()));
    pivot.add(model.scene);
    pivot.scale.setScalar(2 / size);
    const light = new THREE.DirectionalLight(0xfffaff, 3);
    light.position.set(3, 4, 5);
    const rim = new THREE.DirectionalLight(0x9070ff, 5);
    rim.position.set(-3, 1, -2);
    scene.add(
      pivot,
      light,
      rim,
      new THREE.HemisphereLight(0xffffff, 0xa89bd9, 1.7),
    );
    const camera = new THREE.PerspectiveCamera(43, 1, 0.01, 30);
    camera.position.z = 2.8;
    return {
      draw: (t) => {
        if (!this.renderer) {
          this.renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            preserveDrawingBuffer: true,
          });
          this.renderer.setSize(768, 768, false);
        }
        pivot.rotation.y = t * 0.45;
        this.renderer.render(scene, camera);
        return this.renderer.domElement;
      },
      dispose: () => {
        for (const group of model.scenes) releaseGroup(group);
      },
    };
  }
  private async bitmap(file: File, video: boolean): Promise<Item> {
    if (
      video
        ? !/\.(mp4|webm)$/i.test(file.name)
        : !/\.(jpe?g|png|svg|webp)$/i.test(file.name)
    )
      throw Error("Formato no admitido");
    const svg = /\.svg$/i.test(file.name);
    const signature = String.fromCharCode(
      ...new Uint8Array(await file.slice(0, 12).arrayBuffer()),
    );
    const type = signature.startsWith("\x89PNG\r\n\x1a\n")
      ? "image/png"
      : signature.startsWith("\xff\xd8\xff")
        ? "image/jpeg"
        : signature.startsWith("RIFF") && signature.endsWith("WEBP")
          ? "image/webp"
          : "";
    if (!svg && !video && !type) throw Error("Contenido de imagen inválido");
    const url = URL.createObjectURL(
      svg
        ? await staticSvg(file)
        : video
          ? file
          : file.slice(0, file.size, type),
    );
    const el = video ? document.createElement("video") : new Image();
    const dispose = () => {
      if (el instanceof HTMLVideoElement) {
        el.pause();
        el.removeAttribute("src");
        el.load();
      }
      URL.revokeObjectURL(url);
    };
    try {
      if (el instanceof HTMLVideoElement) {
        el.playsInline = el.loop = el.muted = true;
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(
            () => reject(Error("Tiempo de carga agotado")),
            20000,
          );
          el.onloadeddata = () => {
            clearTimeout(timeout);
            resolve();
          };
          el.onerror = () => {
            clearTimeout(timeout);
            reject(Error("Vídeo no compatible"));
          };
          el.src = url;
        });
        if (!Number.isFinite(el.duration) || el.duration <= 0)
          throw Error("Vídeo sin duración");
        return {
          draw: (t) => {
            const target = t % el.duration;
            if (!el.seeking && Math.abs(el.currentTime - target) > 0.025)
              el.currentTime = target;
            return el;
          },
          dispose,
        };
      }
      el.src = url;
      await el.decode();
      if (!el.naturalWidth || el.naturalWidth * el.naturalHeight > 32e6)
        throw Error("Imagen vacía o superior a 32 megapíxeles");
      return { draw: () => el, dispose };
    } catch (e) {
      dispose();
      throw e;
    }
  }
  async load(key: string, file: File, kind: string) {
    if (!file.size || file.size > (kind === "Vídeo" ? 512 : 64) * 1024 * 1024)
      throw Error("Tamaño de recurso inválido");
    const token = Symbol();
    this.pending.set(key, token);
    try {
      const item =
        kind === "Modelo"
          ? await this.model(file)
          : await this.bitmap(file, kind === "Vídeo");
      if (this.pending.get(key) !== token) {
        item.dispose();
        return;
      }
      this.items.get(key)?.dispose();
      this.items.set(key, item);
    } finally {
      if (this.pending.get(key) === token) this.pending.delete(key);
    }
  }
  async seek(keys: string[], t: number, signal: AbortSignal) {
    for (const key of keys) {
      const el = this.render(key, t);
      if (!(el instanceof HTMLVideoElement)) continue;
      const wait = async () => {
        if (!el.seeking) return;
        await new Promise<void>((resolve, reject) => {
          const finish = () => {
            clearTimeout(timer);
            signal.removeEventListener("abort", cancel);
            el.removeEventListener("seeked", done);
          };
          const done = () => {
            finish();
            resolve();
          };
          const cancel = () => {
            finish();
            reject(Error("No se pudo posicionar el vídeo"));
          };
          const timer = setTimeout(cancel, 10000);
          el.addEventListener("seeked", done);
          signal.addEventListener("abort", cancel);
        });
      };
      await wait();
      const target = t % el.duration;
      if (Math.abs(el.currentTime - target) > 0.001) {
        el.currentTime = target;
        await wait();
      }
    }
  }
  render(key: string, t: number) {
    return this.items.get(key)?.draw(t);
  }
  prune(keys: string[]) {
    for (const key of this.pending.keys())
      if (!keys.includes(key)) this.pending.delete(key);
    for (const [key, item] of this.items)
      if (!keys.includes(key)) {
        item.dispose();
        this.items.delete(key);
      }
  }
  dispose() {
    this.prune([]);
    this.renderer?.dispose();
    this.renderer?.forceContextLoss();
    this.renderer = undefined;
  }
}
