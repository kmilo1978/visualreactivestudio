import { useState, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  Save,
  FolderOpen,
  Undo2,
  Redo2,
  Download,
  Search,
  Heart,
  Shuffle,
  Expand,
  MonitorUp,
  Camera,
  Play,
  Pause,
  Square,
  Repeat2,
  Plus,
  Mic,
  Monitor,
  Music2,
  Layers,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Trash2,
  Copy,
  Lock,
  Unlock,
  ChevronUp,
  ChevronDown,
  Type,
  ImagePlus,
  Settings2,
  Flag,
  Volume2,
  SkipBack,
  SkipForward,
  X,
  RotateCcw,
  Diamond,
  Radio,
  Link2,
} from "lucide-react";
import { effects } from "./gallery";
import { Sound } from "./sound";
import { Composer } from "./composer";
import {
  schema,
  initial,
  fresh,
  assets,
  projects,
  prefs,
  download,
  dims,
  pack,
  unpack,
  type Project,
  type Layer,
} from "./project";
import Inspector from "./Inspector";
import Output from "./Output";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "./studio.css";
type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void> };
const s = new Sound(),
  engine = new Composer();
const title = (id: string) =>
  effects.find((e) => e.id === id)?.name || "Orbit Loom";
const time = (t: number) =>
  Math.floor(t / 60) +
  ":" +
  ("0" + Math.floor(t % 60)).slice(-2) +
  "." +
  Math.floor((t * 10) % 10);
const icon = (
  text: string,
  child: ReactNode,
  fn: () => void,
  active = false,
  disabled = false,
) => (
  <button
    className={active ? "active" : ""}
    disabled={disabled}
    onClick={fn}
    title={text}
    aria-label={text}
  >
    {child}
  </button>
);
function pick(accept: string, run: (f: File) => void) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = accept;
  input.onchange = () => {
    if (input.files?.[0]) run(input.files[0]);
  };
  input.click();
}
function pickMany(accept: string, run: (files: File[]) => void) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = accept;
  input.multiple = true;
  input.onchange = () => { if (input.files?.length) run(Array.from(input.files)); };
  input.click();
}
const history: Project[] = [],
  future: Project[] = [];
let savedAt = 0,
  viewer: Window | null = null;
function Studio() {
  const [p, set] = useState(initial),
    [idx, I] = useState(0),
    [tab, T] = useState("Ajustes"),
    [q, Q] = useState(""),
    [cat, C] = useState("Todos"),
    [fav, F] = useState<string[]>([]),
    [queue, setQueue] = useState<File[]>([]),
    [modal, D] = useState(""),
    [msg, M] = useState(""),
    [ready, R] = useState(false),
    [list, L] = useState<string[]>([]),
    [quality, U] = useState(540),
    [live, V] = useState(false),
    [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null),
    [transition, B] =
      useState<Project["marks"][number]["transition"]>("Fundido"),
    [snap, N] = useState(false),
    [duration, SetDuration] = useState(1.5),
    [, tick] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null),
    meter = useRef<HTMLDivElement>(null),
    cursor = useRef<HTMLDivElement>(null),
    clock = useRef<HTMLSpanElement>(null),
    stats = useRef<HTMLSpanElement>(null),
    info = useRef<HTMLSpanElement>(null),
    manualPreview = useRef(false),
    wasPlaying = useRef(false),
    queueLoading = useRef(false);
  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); setInstallPrompt(e as BeforeInstallPromptEvent); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  useEffect(() => {
    void prefs.get("fav").then((value) => {
      if (Array.isArray(value)) F(value.filter((id): id is string => typeof id === "string"));
    });
  }, []);
  const install = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };
  const index = Math.min(idx, p.layers.length - 1),
    l = p.layers[index],
    refresh = () => tick((x) => x + 1);
  function snapshot(): Project {
    return {
      ...p,
      mix: {
        start: s.start,
        end: s.end,
        loop: s.loop,
        volume: s.volume,
        sensitivity: s.sensitivity,
        attack: s.attack,
        release: s.release,
        threshold: s.threshold,
      },
    };
  }
  function error(e: unknown) {
    M(String(e).slice(0, 180));
  }
  async function task(fn: () => Promise<unknown>) {
    M("Procesando…");
    try {
      await fn();
      M("");
    } catch (e) {
      error(e);
    }
  }
  function edit(patch: Partial<Project>, group = false) {
    const now = Date.now();
    if (!group || now - savedAt > 350) {
      history.push(p);
      if (history.length > 80) history.shift();
    }
    savedAt = group ? now : 0;
    future.length = 0;
    set({ ...p, ...patch });
  }
  function change(patch: Partial<Layer>, group = true) {
    if (l.kind === "FX" && l.id === "viaje-22" && patch.speed !== undefined) {
      patch = {
        ...patch,
        pathOffset: Math.max(
          -10800,
          Math.min(10800, l.pathOffset + s.time * (l.speed - patch.speed)),
        ),
      };
    }
    if (!l.locked || "locked" in patch)
      edit(
        {
          layers: p.layers.map((v, i) =>
            i === index ? { ...v, ...patch } : v,
          ),
        },
        group,
      );
  }
  function add(v: Layer) {
    if (p.layers.length >= 8) return M("Máximo de ocho capas");
    edit({ layers: [...p.layers, v] });
    I(p.layers.length);
    T("Capas");
  }
  function move(d: number) {
    const a = p.layers.slice();
    a.splice(index, 1);
    a.splice(index + d, 0, l);
    edit({ layers: a });
    I(index + d);
  }
  function undo(reverse = false) {
    const [a, b] = reverse ? [future, history] : [history, future];
    const prev = a.pop();
    if (prev) {
      b.push(p);
      set(prev);
    }
  }
  async function open(project: Project) {
    const next = schema.parse(project);
    for (const layer of next.layers)
      if (layer.asset) {
        const f = await assets.get(layer.asset);
        if (!f) throw Error("Recurso ausente. Usa el ZIP completo.");
        await engine.media.load(layer.asset, f, layer.kind);
      }
    if (
      next.layers.some((v) => v.id === "milk") ||
      next.marks.some((m) => m.id === "milk")
    )
      await engine.initMilk();
    if (next.track) {
      const f = await assets.get(next.track);
      if (!f) throw Error("Pista ausente");
      await s.load(f);
    } else await s.demo();
    if (next.mix) {
      const { start, end, loop, ...rest } = next.mix;
      Object.assign(s, rest);
      if (end > start) {
        s.end = end;
        s.start = start;
      }
      s.loop = loop;
    } else {
      s.loop = false;
      Object.assign(s, {
        volume: 0.8,
        sensitivity: 1,
        attack: 0.012,
        release: 0.12,
        threshold: 0.14,
      });
    }
    engine.media.prune(next.layers.flatMap((v) => (v.asset ? [v.asset] : [])));
    history.length = future.length = 0;
    I(0);
    set(next);
    D("");
  }
  useEffect(() => {
    void task(async () => {
      F((await prefs.get("fav")) || []);
      const draft = await prefs.get("draft");
      await open(draft || initial());
      R(true);
    }).then(() => {
      if (!s.buffer)
        s.demo()
          .then(() => {
            R(true);
            refresh();
          })
          .catch(error);
    });
    window.addEventListener("vrs-restored", () => set((v) => ({ ...v })));
    window.onpagehide = () => {
      s.dispose();
      engine.dispose();
      viewer?.close();
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(
      () => prefs.put(snapshot(), "draft").catch(error),
      350,
    );
    return () => clearTimeout(timer);
  }, [
    p,
    ready,
    s.start,
    s.end,
    s.loop,
    s.volume,
    s.attack,
    s.release,
    s.sensitivity,
    s.threshold,
  ]);
  useEffect(() => {
    if (msg && msg !== "Procesando…") {
      const id = setTimeout(() => M(""), 4600);
      return () => clearTimeout(id);
    }
  }, [msg]);
  function select(id: string) {
    manualPreview.current = true;
    if (live) {
      const fx = p.layers.findIndex((v) => v.kind === "FX");
      if (fx >= 0 && !p.layers[fx].locked) {
        edit({
          auto: false,
          layers: p.layers.map((v, i) => (i === fx ? { ...v, id } : v)),
        });
        return;
      }
    }
    if (l.kind !== "FX") {
      add({ ...fresh(id), blend: "screen" });
      return;
    }
    const e = effects.find((v) => v.id === id);
    if (p.auto) {
      edit({
        auto: false,
        layers: p.layers.map((v, i) =>
          i === index
            ? { ...v, id, ...(e ? { color: e.color, color2: e.color2 } : {}) }
            : v,
        ),
      });
      return;
    }
    change({ id, ...(e ? { color: e.color, color2: e.color2 } : {}) }, false);
  }
  function random() {
    select(effects[Math.floor(Math.random() * effects.length)].id);
  }
  function resetStudio() {
    if (!confirm("¿Comenzar de cero? Se quitarán las capas y marcas del proyecto actual, pero no tus proyectos guardados.")) return;
    history.length = 0;
    future.length = 0;
    set(initial());
    I(0);
    C("Todos");
    Q("");
    manualPreview.current = false;
    M("Estudio restablecido");
  }
  function clearFavorites() {
    if (!fav.length) return M("No hay favoritos para limpiar");
    if (!confirm("¿Quitar todos los favoritos?")) return;
    F([]);
    void prefs.put([], "fav");
    if (cat === "Favoritos") C("Todos");
    M("Favoritos limpiados");
  }
  function play() {
    if (s.playing) s.pause();
    else s.play();
    refresh();
  }
  function full() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else canvas.current?.requestFullscreen().catch(error);
  }
  function output() {
    viewer = window.open("", "studio-output", "popup,width=960,height=540");
    if (!viewer) return M("Permite ventanas emergentes");
    const doc = viewer.document;
    doc.title = "Visual Reactive Studio • OBS";
    doc.body.style.cssText =
      "margin:0;background:black;display:grid;place-items:center;height:100vh";
    const copy = doc.createElement("canvas");
    copy.style.cssText =
      "max-width:100%;max-height:100vh;width:100%;object-fit:contain";
    doc.body.replaceChildren(copy);
    refresh();
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        modal ||
        /INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement).tagName)
      )
        return;
      if (e.key === "Escape") V(false);
      if (e.code === "Space") {
        e.preventDefault();
        play();
      }
      if (e.ctrlKey && e.key === "z") {
        e.preventDefault();
        undo(e.shiftKey);
      }
      if (e.key === "f") full();
      if (e.key === "v") V(!live);
      if (e.key === "r") random();
      if (/^[1-9]$/.test(e.key)) select(effects[+e.key - 1].id);
      if (["+", "-"].includes(e.key))
        change({
          intensity: Math.min(
            2,
            Math.max(0, l.intensity + (e.key === "+" ? 0.1 : -0.1)),
          ),
        });
      if (["[", "]"].includes(e.key))
        s.sensitivity = Math.min(
          4,
          Math.max(0, s.sensitivity + (e.key === "]" ? 0.1 : -0.1)),
        );
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  useEffect(() => {
    if (modal === "Exportar") return;
    let id = 0,
      frames = 0,
      last = performance.now(),
      res = quality,
      prior = -1,
      was = s.playing;
    function draw(now: number) {
      const c = canvas.current!,
        t = s.time;
      if (was !== s.playing) {
        was = s.playing;
        refresh();
      }
      if (wasPlaying.current && !s.playing && queue.length && !queueLoading.current) {
        const [next, ...rest] = queue;
        queueLoading.current = true;
        setQueue(rest);
        void s.load(next).then(() => { s.play(); }).catch(error).finally(() => { queueLoading.current = false; });
      }
      wasPlaying.current = s.playing;
      if (
        t !== prior ||
        s.isLive ||
        (p.layers.some((v) => v.kind === "Vídeo") && now - last < 700) ||
        p.layers.some((v) => v.id === "milk")
      ) {
        prior = t;
        const [w, h] = dims(p, res),
          ratio = p.ratio === "Libre" ? Math.min(1, res / Math.min(w, h)) : 1;
        if (
          c.width !== Math.round(w * ratio) ||
          c.height !== Math.round(h * ratio)
        ) {
          c.width = Math.round(w * ratio);
          c.height = Math.round(h * ratio);
        }
        let a;
        try {
          a = engine.draw(
            c,
            t,
            (live && !p.auto) || manualPreview.current
              ? { ...p, marks: [] }
              : p,
            s,
          );
        } catch (err) {
          error(err);
          return;
        }
        const dest =
          viewer && !viewer.closed && viewer.document.querySelector("canvas");
        if (dest) {
          if (dest.width !== c.width || dest.height !== c.height) {
            dest.width = c.width;
            dest.height = c.height;
          }
          dest.getContext("2d")!.drawImage(c, 0, 0);
        }
        if (clock.current) clock.current.textContent = time(t);
        if (cursor.current)
          cursor.current.style.left =
            Math.min(100, (100 * t) / (s.duration || 1)) + "%";
        if (meter.current)
          a.bands.forEach((v, i) => {
            (meter.current!.children[i] as HTMLElement).style.height =
              3 + 23 * v + "px";
          });
        if (info.current)
          info.current.textContent =
            "RMS " +
            a.rms.toFixed(2) +
            " · " +
            Math.round(a.centroid) +
            " Hz · Flux " +
            a.flux.toFixed(2) +
            (a.silent ? " · Silencio" : "");
        frames++;
        if (now - last > 900 || (frames === 1 && last === 0)) {
          const fps = Math.round((frames * 1000) / (now - last));
          if (stats.current)
            stats.current.textContent =
              c.width + " × " + c.height + "  ·  " + fps + " FPS";
          if (fps < 24 && s.playing && res > 320)
            res = Math.max(320, Math.round(res * 0.75));
          last = now;
          frames = 0;
        }
        if (!s.playing && stats.current)
          stats.current.textContent = c.width + " × " + c.height + "  ·  Pausa";
      }
      id = requestAnimationFrame(draw);
    }
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [
    p,
    quality,
    modal,
    ready,
    live,
    tab,
    s.buffer,
    s.playing,
    viewer,
    s.sensitivity,
    s.attack,
    s.release,
    s.threshold,
    queue,
  ]);
  function importSong(f: File) {
    if (!ready) return;
    return task(async () => {
      await s.load(f);
      const track = crypto.randomUUID();
      await assets.put(f, track);
      history.length = future.length = 0;
      set({ ...p, track, marks: [] });
      s.play();
    });
  }
  function audio() {
    pick("audio/*,.mp3,.flac,.aac,.ogg,.wav,.m4a,.opus,.webm,.aiff,.aif,.caf", importSong);
  }
  function externalAudio() {
    const raw = prompt("Pega un enlace de YouTube o Spotify");
    if (!raw) return;
    let url: URL;
    try { url = new URL(raw); } catch { return M("Enlace no válido"); }
    const host = url.hostname.replace(/^www\./, "");
    if (!["youtube.com", "youtu.be", "open.spotify.com", "soundcloud.com"].includes(host))
      return M("Solo se admiten enlaces de YouTube, Spotify o SoundCloud");
    const popup = window.open(url.toString(), "vrs-external-audio", "popup,width=980,height=620");
    if (!popup) return M("Permite ventanas emergentes para abrir el reproductor");
    M("Reproductor oficial abierto. Usa audio local o micrófono para la reacción visual.");
  }
  function addToQueue() {
    pickMany("audio/*,.mp3,.flac,.aac,.ogg,.wav,.m4a,.opus,.webm,.aiff,.aif,.caf", (files) => {
      setQueue((current) => [...current, ...files]);
      M(files.length + " canción(es) añadida(s) a la cola");
    });
  }
  function media() {
    pick(".png,.jpg,.jpeg,.webp,.svg,.mp4,.webm,.glb,.gltf", (f) =>
      task(async () => {
        const kind = /\.(glb|gltf)$/i.test(f.name)
          ? "Modelo"
          : /\.(mp4|webm)$/i.test(f.name)
            ? "Vídeo"
            : "Imagen";
        const asset = crypto.randomUUID();
        await engine.media.load(asset, f, kind);
        await assets.put(f, asset);
        add({
          ...fresh(),
          kind,
          name: f.name.slice(0, 150),
          asset,
          scale: kind === "Imagen" ? 0.4 : 1,
        });
      }),
    );
  }
  function mark(mode: number) {
    manualPreview.current = false;
    if (p.marks.length >= 500) return M("Máximo de 500 puntos");
    const beat = 60 / (s.bpm || 120),
      t = snap ? Math.round(s.time / beat) * beat : s.time;
    edit({
      marks: [
        ...p.marks,
        {
          t,
          transition,
          duration,
          ...(mode === 1
            ? { id: l.id }
            : mode === 2
              ? { value: l.intensity }
              : {}),
        },
      ].sort((a, b) => a.t - b.t),
    });
  }
  const visible = [
    ...effects.slice(56),
    ...effects.slice(54, 56),
    ...effects.slice(50, 54),
    ...effects.slice(0, 50),
  ].filter(
    (e) =>
      (cat === "Todos" ||
        cat === e.category ||
        (cat === "Favoritos" && fav.includes(e.id))) &&
      [e.name, e.category, e.description]
        .join(" ")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .includes(
          q
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase(),
        ),
  );
  const save = async () => {
    await projects.put(snapshot());
    M("Proyecto guardado en este navegador");
  };
  const toggle = () => {
    manualPreview.current = false;
    const a = !p.auto;
    edit({ auto: a });
  };
  const scrub = (t: number) => {
    manualPreview.current = false;
    s.seek(t);
    refresh();
  };
  const enter = (name: string) => {
    D(name);
    if (name === "Proyectos") projects.toCollection().primaryKeys().then(L);
  };
  const panel = (side: string) => (e: React.PointerEvent) => {
    const x = e.currentTarget.parentElement!.offsetWidth;
    const start = e.clientX;
    window.onpointermove = (m) =>
      document.documentElement.style.setProperty(
        "--" + side,
        Math.min(
          450,
          Math.max(230, x + (m.clientX - start) * (side === "left" ? 1 : -1)),
        ) + "px",
      );
    window.onpointerup = () => (window.onpointermove = null);
  };
  return (
    <main className={live ? "live" : ""}>
      <header className="row">
        <div className="brand">
          <i>
            <AudioLines />
          </i>
          Visual Reactive <em>Studio</em>
        </div>
        {icon("Proyectos", <FolderOpen />, () => enter("Proyectos"))}
        <input
          className="title"
          aria-label="Nombre del proyecto"
          value={p.title}
          maxLength={96}
          onChange={(e) => edit({ title: e.target.value }, true)}
        />
        {icon("Guardar", <Save />, () => save().catch(error))}
        <u />
        {icon("Deshacer", <Undo2 />, () => undo(), false, !history.length)}
        {icon("Rehacer", <Redo2 />, () => undo(true), false, !future.length)}
        <span className="grow" />
        <button className="import" onClick={audio}>
          <Music2 />
          Importar audio
        </button>
        <button className="import" onClick={externalAudio} title="Pegar enlace de YouTube o Spotify">
          <Link2 />
          Pegar enlace
        </button>
        <button className="import" onClick={media} title="Subir una imagen o vídeo">
          <ImagePlus />
          Subir imagen
        </button>
        {icon("Configuración", <Settings2 />, () => D("Configuración"))}
        <button className="header-action" onClick={resetStudio} title="Quitar capas y empezar un proyecto limpio">
          <RotateCcw /> Empezar de cero
        </button>
        <button className="header-action" onClick={clearFavorites} disabled={!fav.length} title="Eliminar todos los favoritos">
          <Trash2 /> Limpiar favoritos
        </button>
        {installPrompt && <button onClick={install} title="Instalar Visual Reactive Studio">Instalar app</button>}
        <button onClick={() => V(true)}>
          <Radio />
          Modo VJ
        </button>
        <button
          className="primary"
          disabled={!ready}
          onClick={() => {
            s.pause();
            D("Exportar");
          }}
        >
          <Download />
          Exportar
        </button>
      </header>
      <aside className="library">
        <div className="resize" onPointerDown={panel("left")} />
        <div className="row">
          <h2 className="grow">Biblioteca</h2>
          <button className="library-action" title="Comenzar de cero" onClick={resetStudio}>
            <RotateCcw /> <span>Empezar</span>
          </button>
          <button className="library-action" title="Limpiar favoritos" onClick={clearFavorites} disabled={!fav.length}>
            <Trash2 /> <span>Limpiar</span>
          </button>
          {icon("Aleatorio", <Shuffle />, random)}
          {icon(
            "Favoritos",
            <Heart />,
            () => C(cat === "Favoritos" ? "Todos" : "Favoritos"),
            cat === "Favoritos",
          )}
        </div>
        <label className="search">
          <Search />
          <input
            placeholder="Buscar efectos…"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
        </label>
        <div className="categories" role="group" aria-label="Categorías">
          {[
            "Todos",
            "Exploración fractal 3D",
            "Viajes inmersivos",
            "Motor fractal 3D",
            "Fractales profundos",
            "Cosmos",
            "Santuarios",
            "Trance",
            "Arte psicodélico",
            "Inmersivas",
            "Fractales",
            "Psicodélicos",
            "Geometría 3D",
            "Partículas",
            "Materiales",
          ].map((name) => {
            const members = effects.filter((e) => e.category === name);
            return (
              <button
                key={name}
                aria-pressed={cat === name}
                onClick={() => {
                  C(name);
                  Q("");
                }}
              >
                <span>{name}</span>
                <small>
                  {name === "Todos" ? effects.length : members.length}
                </small>
              </button>
            );
          })}
        </div>{" "}
        <div className="cards" key={cat}>
          {visible.map((e) => (
            <article
              key={e.id}
              className={l.id === e.id && l.kind === "FX" ? "chosen" : ""}
            >
              <button title={e.description} onClick={() => select(e.id)}>
                <img
                  src={"./thumbs/" + e.id + ".webp"}
                  onError={(event) => {
                    const image = event.currentTarget;
                    if (!image.dataset.fallback) {
                      image.dataset.fallback = "1";
                      image.src = "./art/ojo.png";
                    }
                  }}
                />
                {e.name}
              </button>
              <button
                title="Favorito"
                className={fav.includes(e.id) ? "liked" : ""}
                onClick={() => {
                  const a = fav.includes(e.id)
                    ? fav.filter((v) => v !== e.id)
                    : [...fav, e.id];
                  F(a);
                  void prefs.put(a, "fav");
                }}
              >
                <Heart />
              </button>
            </article>
          ))}
          {!visible.length && <p>Sin resultados</p>}
        </div>
        <button
          className="wide"
          onClick={() =>
            task(async () => {
              await engine.initMilk();
              select("milk");
            })
          }
        >
          <Radio />
          Orbit Loom · MilkDrop
        </button>
      </aside>
      <div className="stage">
        <div className="row top">
          <span className="dot" /> Vista previa <span className="grow" />
          <span ref={stats} />
          <select
            aria-label="Proporción"
            value={p.ratio}
            onChange={(e) =>
              edit({ ratio: e.target.value as Project["ratio"] })
            }
          >
            {["16:9", "9:16", "1:1", "4:5", "Libre"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
        <div
          className="screen"
          onDragOver={(e) => {
            e.preventDefault();
            e.currentTarget.classList.add("drop");
          }}
          onDragLeave={(e) => e.currentTarget.classList.remove("drop")}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.classList.remove("drop");
            const f = e.dataTransfer.files[0];
            if (f) void importSong(f);
          }}
        >
          <canvas ref={canvas} onDoubleClick={full} />
        </div>
        <div className="row tools">
          <button className="song" onClick={audio} disabled={!ready}>
            <Music2 />
            Subir música
          </button>
          <button className="song" onClick={externalAudio} title="Abrir reproductor oficial de YouTube o Spotify">
            <Link2 />
            Enlace
          </button>
          <button
            aria-pressed={s.autonomous}
            title="Reproduce la animación sin música ni reacción al audio"
            className={s.autonomous ? "active" : ""}
            onClick={() => {
              s.setAutonomous(!s.autonomous);
              refresh();
            }}
          >
            Sin música
          </button>
          <button onClick={toggle} className={p.auto ? "active" : ""}>
            <Shuffle />
            Auto
          </button>
          <span className="grow" />
          {icon("Capturar PNG", <Camera />, () =>
            canvas.current?.toBlob((b) => b && download(b, p.title + ".png")),
          )}
          {icon("Ventana OBS", <MonitorUp />, output)}
          {icon("Pantalla completa", <Expand />, full)}
        </div>
      </div>
      <aside className="right">
        <div className="resize" onPointerDown={panel("right")} />
        <nav className="row">
          {["Ajustes", "Capas", "Audio"].map((v, i) => (
            <button
              key={v}
              className={tab === v ? "active" : ""}
              onClick={() => T(v)}
            >
              {[<SlidersHorizontal />, <Layers />, <AudioLines />][i]}
              {v}
            </button>
          ))}
        </nav>
        <div className="scroll">
          {tab === "Audio" ? (
            <>
              <h2>Fuente de audio</h2>
              <button className="wide" onClick={audio}>
                <Music2 />
                Importar pista
              </button>
              <p className="hint">Formatos: MP3, WAV, FLAC, AAC, OGG, M4A, Opus, WebM, AIFF y CAF. La compatibilidad final depende del navegador.</p>
              <div className="row group">
                <button onClick={() => task(() => s.live(false))}>
                  <Mic />
                  Micrófono
                </button>
                <button onClick={() => task(() => s.live(true))}>
                  <Monitor />
                  Sistema
                </button>
              </div>
              <button
                onClick={() =>
                  task(async () => {
                    await s.demo();
                    set({ ...p, track: undefined, marks: [] });
                    history.length = future.length = 0;
                  })
                }
              >
                Cargar demo
              </button>
              <h3>Análisis</h3>
              {(["sensitivity", "attack", "release", "threshold"] as const).map(
                (v, i) => (
                  <label key={v}>
                    {["Sensibilidad", "Ataque", "Relajación", "Umbral"][i]}
                    <input
                      type="range"
                      min="0"
                      max={i ? 1 : 4}
                      step=".001"
                      value={s[v]}
                      onChange={(e) => {
                        s[v] = +e.target.value;
                        refresh();
                      }}
                    />
                    {s[v].toFixed(3)}
                  </label>
                ),
              )}
              <span ref={info} />
            </>
          ) : (
            <>
              {tab === "Capas" && (
                <>
                  <div className="row">
                    <h3 className="grow">Composición · {p.layers.length}/8</h3>
                    {icon("Quitar capas desbloqueadas", <Trash2 />, () => {
                      const kept = p.layers.filter((layer) => layer.locked);
                      if (kept.length === p.layers.length) return M("Todas las capas están bloqueadas");
                      if (!confirm("¿Quitar las capas desbloqueadas?")) return;
                      edit({ layers: kept.length ? kept : [fresh()] });
                      I(0);
                    })}
                  </div>
                  <button className="wide primary" onClick={media}><ImagePlus /> Subir imagen</button>
                  <div className="row">
                    <button
                      onClick={() =>
                        add({ ...fresh("galaxy"), blend: "screen" })
                      }
                    >
                      <Plus />
                      Efecto
                    </button>
                    {icon("Añadir texto", <Type />, () =>
                      add({ ...fresh(), kind: "Texto", color: "#ffffff" }),
                    )}
                    {icon("Imagen, vídeo o modelo", <ImagePlus />, media)}
                    {icon("Duplicar capa", <Copy />, () => add({ ...l }))}
                  </div>
                  {p.layers
                    .map((v, i) => (
                      <button
                        key={i}
                        onClick={() => I(i)}
                        className={"wide " + (index === i ? "active" : "")}
                      >
                        {v.hidden ? <EyeOff /> : <Eye />}
                        {v.kind === "FX" ? title(v.id) : v.name}
                        {v.locked && <Lock />}
                      </button>
                    ))
                    .reverse()}
                  <div className="row">
                    {icon(
                      "Subir",
                      <ChevronUp />,
                      () => move(1),
                      false,
                      l.locked || index === p.layers.length - 1,
                    )}
                    {icon(
                      "Bajar",
                      <ChevronDown />,
                      () => move(-1),
                      false,
                      l.locked || !index,
                    )}
                    {icon("Visibilidad", l.hidden ? <EyeOff /> : <Eye />, () =>
                      change({ hidden: !l.hidden }),
                    )}
                    {icon("Bloqueo", l.locked ? <Lock /> : <Unlock />, () =>
                      change({ locked: !l.locked }),
                    )}
                    {icon(
                      "Eliminar capa",
                      <Trash2 />,
                      () => {
                        edit({
                          layers: p.layers.filter((_, i) => i !== index),
                        });
                        I(0);
                      },
                      false,
                      l.locked || p.layers.length === 1,
                    )}
                  </div>
                  <label>
                    Mezcla
                    <select
                      value={l.blend}
                      onChange={(e) =>
                        change({ blend: e.target.value as Layer["blend"] })
                      }
                    >
                      {[
                        "source-over",
                        "lighter",
                        "multiply",
                        "screen",
                        "overlay",
                      ].map((x, i) => (
                        <option key={x} value={x}>
                          {
                            [
                              "Normal",
                              "Aditiva",
                              "Multiplicar",
                              "Trama",
                              "Superponer",
                            ][i]
                          }
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              )}

              <label>
                Opacidad
                <input
                  type="range"
                  min="0"
                  max="1"
                  step=".01"
                  value={l.opacity}
                  onChange={(e) => change({ opacity: +e.target.value })}
                />
                {Math.round(l.opacity * 100)}%
              </label>
              <fieldset disabled={l.locked}>
                <Inspector l={l} change={change} />
              </fieldset>
            </>
          )}
        </div>
      </aside>
      <footer>
        <div className="row transport">
          <button className="file" onClick={audio}>
            <Music2 />
            <span>
              {s.isLive
                ? "En directo"
                : s.autonomous
                  ? "Exploración sin música"
                  : s.file?.name || "Cargar audio"}
            </span>
          </button>
          <button className="file" onClick={addToQueue} title="Añadir canciones a la cola">
            <Plus />
            <span>Cola ({queue.length})</span>
          </button>
          {icon("Retroceder", <SkipBack />, () => scrub(s.time - 5))}
          <button className="play" title="Reproducir / pausa" onClick={play}>
            {s.playing ? <Pause /> : <Play />}
          </button>
          {icon("Detener", <Square />, () => {
            s.stop();
            refresh();
          })}
          {icon("Adelantar", <SkipForward />, () => scrub(s.time + 5))}
          {icon(
            "Bucle",
            <Repeat2 />,
            () => {
              s.loop = !s.loop;
              refresh();
            },
            s.loop,
          )}
          <b ref={clock}>0:00.0</b> / {time(s.duration)}
          <span className="grow" />
          <div className="row volume">
            <Volume2 />
            <input
              aria-label="Volumen"
              type="range"
              max="1.5"
              step=".01"
              value={s.volume}
              onChange={(e) => {
                s.volume = +e.target.value;
                refresh();
              }}
            />
          </div>
          <u />
          <b>
            {s.isLive
              ? "LIVE"
              : s.autonomous
                ? "Sin audio"
                : (s.bpm || "—") + " BPM"}
          </b>
          <div ref={meter} className="meter">
            {Array.from({ length: 6 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
        <div
          className="wave"
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            scrub(((e.clientX - rect.left) * s.duration) / rect.width);
          }}
        >
          <div className="ruler">
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i}>{time((s.duration * i) / 8).split(".")[0]}</span>
            ))}
          </div>
          <svg viewBox="0 0 2048 100" preserveAspectRatio="none">
            <path
              stroke="#a48afc"
              strokeWidth="1.45"
              d={(s.autonomous ? [] : s.waveform)
                .map((a, i) => "M" + 2 * i + " " + (50 - a * 49) + "v" + a * 98)
                .join(" ")}
            />
          </svg>
          <div
            className="region"
            style={{
              left: (100 * s.start) / (s.duration || 1) + "%",
              right: 100 - (100 * s.end) / (s.duration || 1) + "%",
            }}
          />
          {p.marks.map((m, i) => (
            <button
              className="mark"
              key={i}
              title={
                (m.id
                  ? title(m.id)
                  : m.value != null
                    ? "Intensidad " + m.value
                    : "Marcador") + " · clic para quitar"
              }
              style={{ left: (m.t * 100) / s.duration + "%" }}
              onClick={() => edit({ marks: p.marks.filter((x) => x !== m) })}
            >
              ◆
            </button>
          ))}
          <div ref={cursor} className="cursor" />
        </div>
        <div className="row bottom">
          De{" "}
          <input
            aria-label="Inicio"
            type="number"
            step=".1"
            value={+s.start.toFixed(2)}
            onChange={(e) => {
              s.start = +e.target.value;
              refresh();
            }}
          />{" "}
          a{" "}
          <input
            aria-label="Fin"
            type="number"
            step=".1"
            value={+s.end.toFixed(2)}
            onChange={(e) => {
              s.end = +e.target.value;
              refresh();
            }}
          />{" "}
          s <span className="grow" />
          <label>
            <input type="checkbox" checked={snap} onChange={() => N(!snap)} />
            Ajustar a BPM
          </label>
          <button onClick={() => D("Secuencia")}>
            Secuencia · {p.marks.length}
          </button>
          {icon("Marcador", <Flag />, () => mark(0))}
          {icon("Keyframe de intensidad", <Diamond />, () => mark(2))}
          <input
            aria-label="Duración de transición"
            type="number"
            min="0.1"
            max="10"
            step="0.1"
            value={duration}
            onChange={(e) =>
              SetDuration(Math.min(10, Math.max(0.1, +e.target.value)))
            }
          />
          <select
            aria-label="Transición"
            value={transition}
            onChange={(e) => B(e.target.value as typeof transition)}
          >
            {[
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
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <button disabled={l.kind !== "FX"} onClick={() => mark(1)}>
            <Plus />
            Escena
          </button>
        </div>
      </footer>
      {live && (
        <button className="exit" onClick={() => V(false)}>
          Salir · Esc
        </button>
      )}
      {modal && (
        <div className="shade">
          {modal === "Exportar" ? (
            <Output p={p} s={s} engine={engine} close={() => D("")} />
          ) : (
            <section>
              <div className="row">
                <h2 className="grow">{modal}</h2>
                {icon("Cerrar", <X />, () => D(""))}
              </div>
              {modal === "Secuencia" ? (
                <>
                  <p>
                    Las escenas y la intensidad controlan la primera capa de
                    efectos.
                  </p>
                  {p.marks.map((m, i) => (
                    <div className="row group" key={i}>
                      <button
                        onClick={() => {
                          scrub(m.t);
                          D("");
                        }}
                      >
                        {time(m.t)}
                      </button>
                      <span className="grow">
                        {m.id
                          ? title(m.id) + " · " + m.transition
                          : m.value != null
                            ? "Intensidad " + m.value
                            : "Marcador"}
                      </span>
                      {icon("Eliminar punto", <Trash2 />, () =>
                        edit({ marks: p.marks.filter((v) => v !== m) }),
                      )}
                    </div>
                  ))}
                  {!p.marks.length && (
                    <p>
                      Añade una escena, un marcador o un punto de intensidad
                      desde la línea de tiempo.
                    </p>
                  )}
                </>
              ) : modal === "Proyectos" ? (
                <>
                  <div className="row">
                    <button onClick={() => task(() => open(initial()))}>
                      Nuevo
                    </button>
                    <button
                      onClick={() =>
                        task(async () => {
                          const title = prompt(
                            "Nombre de copia",
                            p.title + " copia",
                          );
                          if (title) {
                            const next = { ...snapshot(), title };
                            await projects.add(next);
                            set(next);
                            D("");
                          }
                        })
                      }
                    >
                      Duplicar
                    </button>
                    <button
                      onClick={() =>
                        pick(".json,.zip", (f) =>
                          task(async () => {
                            const next = await unpack(f);
                            await open(
                              f.name.endsWith(".json")
                                ? {
                                    ...next,
                                    track: p.track,
                                    mix: snapshot().mix,
                                  }
                                : next,
                            );
                          }),
                        )
                      }
                    >
                      Importar
                    </button>
                  </div>
                  <div className="row group">
                    <button
                      onClick={() =>
                        download(
                          new Blob([
                            JSON.stringify({
                              ...p,
                              track: undefined,
                              mix: undefined,
                            }),
                          ]),
                          p.title + ".json",
                        )
                      }
                    >
                      Preset JSON
                    </button>
                    <button onClick={() => pack(snapshot()).catch(error)}>
                      Proyecto ZIP
                    </button>
                  </div>
                  <h3>Guardados en este navegador</h3>
                  {list.map((k) => (
                    <div className="row" key={k}>
                      <button
                        className="grow"
                        onClick={() =>
                          task(async () => open((await projects.get(k))!))
                        }
                      >
                        {k || "Sin nombre"}
                      </button>
                      <button
                        onClick={() =>
                          task(async () => {
                            const title = prompt("Nuevo nombre", k)?.trim();
                            if (!title || title === k || title.length > 96)
                              return;
                            const item = await projects.get(k);
                            if (item) {
                              await projects.add({ ...item, title });
                              await projects.delete(k);
                              if (k === p.title) set({ ...p, title });
                              enter("Proyectos");
                            }
                          })
                        }
                      >
                        Renombrar
                      </button>
                      {icon("Eliminar proyecto", <Trash2 />, () => {
                        if (confirm("¿Eliminar " + k + "?"))
                          projects.delete(k).then(() => enter("Proyectos"));
                      })}
                    </div>
                  ))}
                </>
              ) : (
                <>
                  <label>
                    Vista previa
                    <select
                      value={quality}
                      onChange={(e) => U(+e.target.value)}
                    >
                      {["Bajo", "Equilibrado", "Alto", "Ultra"].map((v, i) => (
                        <option key={v} value={[360, 540, 720, 1080][i]}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Tamaño libre{" "}
                    {(["width", "height"] as const).map((k) => (
                      <input
                        key={k}
                        type="number"
                        min="128"
                        max="4096"
                        defaultValue={p[k]}
                        onBlur={(e) =>
                          edit({
                            [k]: Math.min(
                              4096,
                              Math.max(128, Math.round(+e.target.value)),
                            ),
                            ratio: "Libre",
                          })
                        }
                      />
                    ))}
                  </label>
                  <p>
                    V · modo VJ &nbsp; F · pantalla completa &nbsp; R ·
                    aleatorio
                  </p>
                  <p>1–9 · efectos &nbsp; Espacio · reproducir / pausa</p>
                  <p>+/− · intensidad &nbsp; [ ] · sensibilidad</p>
                  <a href="?classic" target="_blank" rel="noreferrer">
                    Abrir editor clásico Phase Viz ↗
                  </a>
                </>
              )}
            </section>
          )}
        </div>
      )}
      {msg && (
        <button className="toast" onClick={() => M("")}>
          {msg}
        </button>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Studio />);
