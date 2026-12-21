import { RotateCcw, Shuffle } from "lucide-react";
import { fresh, type Layer } from "./project";
import { effects } from "./gallery";
import "./inspector.css";

type NumericKey = {
  [K in keyof Layer]-?: Layer[K] extends number ? K : never;
}[keyof Layer];
const bands = [
  "Todas las bandas",
  "Subgraves · 20–60",
  "Graves · 60–250",
  "Medios bajos · 250–500",
  "Medios · 500–2k",
  "Medios altos · 2–4k",
  "Agudos · 4–20k",
  "Pulso",
];
const palettes = [
  ["Órbita", "#9747ff", "#38eeff"],
  ["Marea", "#005dff", "#47ffb1"],
  ["Solar", "#ff4961", "#ffc536"],
  ["Fucsia", "#6323ff", "#ff33a4"],
  ["Hielo", "#1989ff", "#d9fcff"],
];
function randomColor() {
  return (
    "#" +
    Math.floor(Math.random() * 16777216)
      .toString(16)
      .padStart(6, "0")
  );
}
export default function Inspector({
  l,
  change,
}: {
  l: Layer;
  change: (patch: Partial<Layer>) => void;
}) {
  const fx = l.kind === "FX",
    milk = fx && l.id === "milk",
    text = l.kind === "Texto";
  const scene = fx ? effects.find((e) => e.id === l.id) : undefined;
  const defaults = fresh(l.id);
  const reset = () =>
    change({
      ...defaults,
      name: l.name,
      kind: l.kind,
      hidden: l.hidden,
      locked: l.locked,
      blend: l.blend,
      opacity: l.opacity,
      asset: l.asset,
      color: scene?.color ?? defaults.color,
      color2: scene?.color2 ?? defaults.color2,
    });
  function range(key: NumericKey, title: string, max = 2, min = 0) {
    const v = l[key] ?? 1,
      pct = ((v - min) / (max - min)) * 100;
    return (
      <label className="vrs-slider">
        <span>{title}</span>
        <input
          type="range"
          aria-label={title}
          min={min}
          max={max}
          step={0.01}
          value={v}
          style={{
            background:
              "linear-gradient(90deg,#8753ff,#aa86ff " +
              pct +
              "%,#383945 " +
              pct +
              "%)",
          }}
          onChange={(e) => change({ [key]: e.target.valueAsNumber })}
        />
        <output>
          {key === "rotation"
            ? Math.round((v * 180) / Math.PI) + "°"
            : v.toFixed(2)}
        </output>
      </label>
    );
  }
  function swatch(key: "color" | "color2" | "background", title: string) {
    return (
      <label>
        <span>{title}</span>
        <input
          aria-label={title}
          type="color"
          value={l[key]}
          onChange={(e) => change({ [key]: e.target.value })}
        />
      </label>
    );
  }
  return (
    <fieldset disabled={l.locked} className="vrs-inspector">
      <div className="row">
        <h3 className="grow">
          {scene?.name ?? (milk ? "Orbit Loom" : l.kind)}
        </h3>
        <button
          title="Restablecer ajustes"
          aria-label="Restablecer ajustes"
          onClick={reset}
        >
          <RotateCcw size={14} />
        </button>
      </div>
      {text && (
        <>
          <input
            className="vrs-caption"
            aria-label="Texto"
            maxLength={180}
            value={l.name}
            onChange={(e) => change({ name: e.target.value })}
          />
          <label>
            Tipografía
            <select
              className="grow"
              value={l.font}
              onChange={(e) =>
                change({ font: e.target.value as Layer["font"] })
              }
            >
              {["Arial", "Georgia", "monospace", "Impact"].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>
          {range("outline", "Contorno")}
        </>
      )}
      {!milk && (
        <>
          {fx && range("speed", "Velocidad", 3)}
          {range("intensity", "Intensidad", 3)}
          {range("scale", text ? "Tamaño" : "Escala", fx ? 2 : 4, 0.05)}
          {range("rotation", "Rotación", 3.14, -3.14)}
          {fx &&
            range(
              "complexity",
              scene?.category === "Partículas" ? "Densidad" : "Complejidad",
            )}
          {fx && range("brightness", "Brillo")}
          {(scene?.category === "Motor fractal 3D" ||
            scene?.category === "Exploración fractal 3D") && (
            <details open>
              <summary>Cámara y profundidad</summary>
              {scene?.category === "Exploración fractal 3D" && (
                <label>
                  Semilla de recorrido
                  <input
                    aria-label="Semilla de recorrido"
                    type="number"
                    min="1"
                    max="2147483647"
                    key={l.cameraSeed}
                    defaultValue={l.cameraSeed}
                    onBlur={(e) => {
                      const n = Number(e.target.value);
                      const seed = Number.isFinite(n)
                        ? Math.max(1, Math.min(2147483647, Math.round(n)))
                        : 1234;
                      e.target.value = String(seed);
                      change({ cameraSeed: seed, pathOffset: 0 });
                    }}
                  />
                </label>
              )}
              {range(
                "cameraDistance",
                scene?.category === "Exploración fractal 3D"
                  ? "Perspectiva"
                  : "Distancia",
                8,
                1.5,
              )}
              {range("cameraYaw", "Giro", 3.14, -3.14)}
              {range("cameraPitch", "Elevación", 1.3, -1.3)}
              {range("fogDensity", "Niebla", 4)}
              {range("lightPower", "Luz", 3)}
            </details>
          )}
          {fx && (
            <details open={scene?.category === "Inmersivas"}>
              <summary>Reacción a la música</summary>
              {range("bassGain", "Graves", 3)}
              {range("midGain", "Medios", 3)}
              {range("trebleGain", "Agudos", 3)}
              {!milk && <>
                <label>Modulación
                  <select aria-label="Fuente de modulación" value={l.modSource} onChange={(e) => change({ modSource: e.target.value as Layer["modSource"] })}>
                    <option value="off">Desactivada</option>
                    <option value="audio">Banda de audio</option>
                    <option value="lfo">Oscilación lenta (LFO)</option>
                  </select>
                </label>
                {l.modSource !== "off" && <>
                  <label>Parámetro
                    <select aria-label="Parámetro modulado" value={l.modTarget} onChange={(e) => change({ modTarget: e.target.value as Layer["modTarget"] })}>
                      <option value="zoom">Zoom / perspectiva</option>
                      <option value="light">Luz</option>
                      <option value="rotation">Giro</option>
                      <option value="color">Color</option>
                      <option value="prism">Prisma</option>
                    </select>
                  </label>
                  {l.modSource === "audio" ? <>
                    <label>Banda de modulación
                      <select aria-label="Banda de modulación" value={l.modBand} onChange={(e) => change({ modBand: Number(e.target.value) })}>
                        {bands.map((band, i) => <option key={band} value={i - 1}>{band}</option>)}
                      </select>
                    </label>
                    {range("modAttack", "Ataque (s)", 1, 0.01)}
                    {range("modRelease", "Liberación (s)", 2, 0.01)}
                  </> : range("modRate", "Frecuencia LFO (Hz)", 2, 0.01)}
                  {range("modAmount", "Cantidad de modulación", 1)}
                </>}
              </>}
            </details>
          )}
        </>
      )}
      <label>
        Banda
        <select
          className="grow"
          aria-label="Banda"
          value={l.band}
          onChange={(e) => change({ band: Number(e.target.value) })}
        >
          {bands.map((band, i) => (
            <option key={band} value={i - 1}>
              {band}
            </option>
          ))}
        </select>
      </label>
      {!milk && (text || fx) && (
        <section>
          <div className="row">
            <h3 className="grow">Color</h3>
            <button
              title="Colores aleatorios"
              aria-label="Colores aleatorios"
              onClick={() =>
                change({ color: randomColor(), color2: randomColor() })
              }
            >
              <Shuffle size={14} />
            </button>
          </div>
          <div className="vrs-colors">
            {swatch("color", "Principal")}
            {swatch("color2", text ? "Contorno" : "Secundario")}
            {fx && swatch("background", "Fondo")}
          </div>
          <div className="row">
            {palettes.map(([name, color, color2]) => (
              <button
                key={name}
                className="grow"
                title={name}
                aria-label={name}
                style={{
                  height: 19,
                  minHeight: 0,
                  background:
                    "linear-gradient(110deg," + color + "," + color2 + ")",
                }}
                onClick={() => change({ color, color2 })}
              />
            ))}
          </div>
        </section>
      )}
      {!fx && !text && (
        <div className="vrs-colors">{swatch("color", "Color del halo")}</div>
      )}
      {!fx && range("glow", "Halo")}
      {l.kind === "Imagen" && <details open>
        <summary>Recrear imagen</summary>
        <label>Glitch
          <select aria-label="Tipo de glitch" value={l.glitchType} onChange={(e) => change({ glitchType: e.target.value as Layer["glitchType"] })}>
            {[['none','Ninguno'],['rgb','RGB split'],['blocks','Bloques'],['tear','Tear'],['smear','Smear'],['slice','Slice'],['mosaic','Mosaico'],['scanlines','Scanlines'],['static','Static'],['wave','Wave'],['melt','Melt'],['ghost','Ghost'],['crush','Crush'],['drift','Drift'],['shards','Shards']].map(([v,n]) => <option key={v} value={v}>{n}</option>)}
          </select>
        </label>
        {range("glitchAmount", "Cantidad de glitch", 1)}
        {range("glitchSpeed", "Velocidad de glitch", 4)}
        <label>Movimiento
          <select aria-label="Movimiento de imagen" value={l.motionPreset} onChange={(e) => change({ motionPreset: e.target.value as Layer["motionPreset"] })}>
            {[['still','Quieto'],['sway','Balanceo'],['push','Acercar'],['pull','Alejar'],['breathe','Respirar'],['orbit','Órbita'],['pan','Paneo'],['tilt','Inclinación'],['spiral','Espiral'],['shake','Sacudida']].map(([v,n]) => <option key={v} value={v}>{n}</option>)}
          </select>
        </label>
        {range("motionAmount", "Cantidad de movimiento", 1)}
        <label>Activar con
          <select aria-label="Activador de imagen" value={l.trigger} onChange={(e) => change({ trigger: e.target.value as Layer["trigger"] })}>
            <option value="always">Siempre</option><option value="kick">Kick</option><option value="bass">Graves</option><option value="snare">Snare</option><option value="hats">Hats</option>
          </select>
        </label>
        {range("imageWarp", "Ondulación", 1)}
        {range("imageEcho", "Eco", 1)}
        <label>Simetría de imagen
          <input type="range" aria-label="Simetría de imagen" min="1" max="12" step="1" value={l.imageKaleido} onChange={(e) => change({ imageKaleido: e.target.valueAsNumber })} />
          <output>{l.imageKaleido}</output>
        </label>
        {range("imageHue", "Desfase de color", 180, -180)}
      </details>}
      <details open={!fx}>
        <summary>Posición</summary>
        {range("x", "Horizontal", 1)}
        {range("y", "Vertical", 1)}
      </details>
      <details>
        <summary>Postprocesamiento</summary>
        {range("saturation", "Saturación")}
        {range("contrast", "Contraste")}
        {range("exposure", "Exposición")}
        {fx && range("blur", "Desenfoque atmosférico", 1)}
        {fx && range("chroma", "Aberración cromática", 1)}
        {fx && range("bloom", "Bloom", 1)}
        {fx && range("scanlines", "Líneas de escaneo", 1)}
        {range("vignette", "Viñeta", 1)}
        {range("grain", "Grano", 1)}
        {fx && !milk && range("pixel", "Pixelado", 1)}
        {fx && range("shift", "Desfase RGB", 1)}
        {fx && !milk && range("kaleido", "Caleidoscopio", 1)}
        {fx && !milk && l.kaleido > 0 && <>
          <label>Simetrías
            <input type="range" aria-label="Simetrías caleidoscópicas" min="2" max="24" step="1" value={l.kaleidoSegments} onChange={(e) => change({ kaleidoSegments: e.target.valueAsNumber })} />
            <output>{l.kaleidoSegments}</output>
          </label>
          {range("kaleidoDepth", "Profundidad caleidoscópica", 1)}
          {range("kaleidoRotation", "Rotación caleidoscópica", 3.14, -3.14)}
        </>}
        {fx && !milk && range("echo", "Eco espacial", 1)}
      </details>
    </fieldset>
  );
}
