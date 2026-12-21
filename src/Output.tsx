import { useEffect, useMemo, useState } from "react";
import { movie, supported, type Options } from "./movie";
import { dims, download, type Project } from "./project";
import { Composer } from "./composer";
import type { Sound } from "./sound";
export default function Output({
  p,
  s,
  engine,
  close,
}: {
  p: Project;
  s: Sound;
  engine: Composer;
  close: () => void;
}) {
  const [h, H] = useState(720),
    [fps, F] = useState(30),
    [mb, M] = useState(8),
    [audio, A] = useState(!s.autonomous),
    [start, S] = useState(s.start),
    [end, E] = useState(s.end),
    [progress, P] = useState(0),
    [job, J] = useState<AbortController>(),
    [error, X] = useState(""),
    [caps, C] = useState<string[]>([]);
  const [width, height] = dims(p, h);
  const buffer = useMemo(
    () =>
      s.autonomous
        ? new AudioBuffer({
            numberOfChannels: 1,
            length: 900 * 8000,
            sampleRate: 8000,
          })
        : s.buffer,
    [s.autonomous, s.buffer],
  );
  const o: Options = {
    width,
    height,
    fps,
    bitrate: mb * 1e6,
    start,
    end,
    audio,
    format: "webm",
  };
  const key = JSON.stringify(o);
  useEffect(() => {
    let active = true;
    C([]);
    if (buffer)
      for (const format of ["webm", "mp4"] as const)
        supported({ ...o, format }, buffer)
          .then((ok) => {
            if (active && ok) C((x) => [...x, key + format]);
          })
          .catch(() => {});
    return () => {
      active = false;
    };
  }, [key]);
  const blocked =
    p.layers.some((l) => !l.hidden && l.id === "milk") ||
    p.marks.some((m) => m.id === "milk") ||
    s.isLive;
  async function run(format: Options["format"]) {
    const ctrl = new AbortController();
    J(ctrl);
    P(0);
    X("");
    try {
      await engine.gallery.ready;
      const blob = await movie(
        { ...o, format },
        buffer!,
        async (canvas, t) => {
          await engine.media.seek(
            p.layers
              .filter((l) => l.kind === "Vídeo" && !l.hidden)
              .map((l) => l.asset!),
            t,
            ctrl.signal,
          );
          engine.draw(canvas, t, p, s);
        },
        P,
        ctrl.signal,
      );
      download(blob, p.title + "." + format);
      X("Exportación completada");
    } catch (e) {
      X(ctrl.signal.aborted ? "Cancelado" : String(e));
    } finally {
      J(undefined);
    }
  }
  return (
    <section>
      <h2>Exportar vídeo</h2>
      <fieldset disabled={!!job}>
        <div className="row">
          {p.ratio !== "Libre" && (
            <select value={h} onChange={(e) => H(+e.target.value)}>
              {[720, 1080, 1440, 2160].map((n) => (
                <option key={n} value={n}>
                  {n}p
                </option>
              ))}
            </select>
          )}
          <select value={fps} onChange={(e) => F(+e.target.value)}>
            {[24, 30, 60].map((n) => (
              <option key={n} value={n}>
                {n} FPS
              </option>
            ))}
          </select>
          <b>
            {width} × {height}
          </b>
        </div>
        <label>
          Inicio{" "}
          <input
            type="number"
            step=".1"
            value={start}
            onChange={(e) => S(+e.target.value)}
          />{" "}
          Fin{" "}
          <input
            type="number"
            step=".1"
            value={end}
            onChange={(e) => E(+e.target.value)}
          />
        </label>
        <label>
          {mb} Mbps
          <input
            type="range"
            min="1"
            max="100"
            value={mb}
            onChange={(e) => M(+e.target.value)}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={audio}
            disabled={s.autonomous}
            onChange={() => A(!audio)}
          />
          Incluir audio · ≈{" "}
          {Math.max(
            0,
            ((end - start) * (mb + (audio ? 0.192 : 0))) / 8,
          ).toFixed(1)}{" "}
          MB
        </label>
        {blocked ? (
          <p>
            Para renderizar sin conexión oculta MilkDrop, retira sus escenas y
            detén la captura.
          </p>
        ) : start < 0 || end > s.duration || end <= start ? (
          <p>Revisa el intervalo.</p>
        ) : (
          <div className="row">
            {(["webm", "mp4"] as const).map(
              (f) =>
                caps.includes(key + f) && (
                  <button key={f} className="primary" onClick={() => run(f)}>
                    Generar {f.toUpperCase()}
                  </button>
                ),
            )}
            {!caps.length && "Sin códec confirmado para estos ajustes."}
          </div>
        )}
      </fieldset>
      {job ? (
        <label>
          <progress value={progress} max={1} />
          {Math.round(progress * 100)}%
          <button onClick={() => job.abort()}>Cancelar</button>
        </label>
      ) : (
        <button onClick={close}>Cerrar</button>
      )}
      <p>{error}</p>
    </section>
  );
}
