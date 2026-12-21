import { progress, type Transition } from "./gallery/mixer";
import { Gallery, effects, type Blend } from "./gallery";
import type { Sound, Features } from "./sound";
import { Media } from "./media";
import type { Layer, Project } from "./project";
import type { Milk } from "./milk";
import { applyModulation, Modulation } from "./modulation";
export class Composer {
  private modulation = new Modulation();
  gallery = new Gallery();
  media = new Media();
  milk?: Milk;

  async initMilk() {
    if (!this.milk) this.milk = new (await import("./milk")).Milk();
  }
  dispose() {
    this.gallery.dispose();
    this.media.dispose();
    this.milk?.dispose();
  }
  draw(canvas: HTMLCanvasElement, t: number, p: Project, s: Sound) {
    const a = s.frame(t);
    const w = canvas.width,
      h = canvas.height,
      c = canvas.getContext("2d")!;
    c.fillStyle = "#000";
    c.fillRect(0, 0, w, h);
    const first = p.layers.findIndex((l) => l.kind === "FX");
    const cues = p.marks.filter((m) => m.id && m.t <= t);
    const cue = cues.at(-1);
    const keys = p.marks.filter((m) => m.value != null);
    const left = keys.filter((m) => m.t <= t).at(-1),
      right = keys.find((m) => m.t > t);
    p.layers.forEach((original, i) => {
      const l = original.kind === "FX" && original.id !== "milk" && original.modSource !== "off"
        ? applyModulation(original, this.modulation.value(s, original, t, a, i))
        : original;
      if (l.hidden) return;
      if (i !== first) {
        this.layer(c, l, t, a);
        return;
      }
      const v =
        left && right
          ? left.value! +
            ((right.value! - left.value!) * (t - left.t)) / (right.t - left.t)
          : (left?.value ?? right?.value ?? l.intensity);
      const period = 480 / (s.bpm || 120);
      const auto = Math.floor(t / period);
      const id = p.auto
        ? effects[
            (auto * 7 +
              (auto ? Math.floor(s.energyAt(auto * period) * 5) : 0) +
              Math.max(
                0,
                effects.findIndex((e) => e.id === l.id),
              )) %
              effects.length
          ].id
        : cue?.id || l.id;
      const previous = p.auto
        ? effects[
            ((auto - 1) * 7 +
              (auto > 1 ? Math.floor(s.energyAt((auto - 1) * period) * 5) : 0) +
              Math.max(
                0,
                effects.findIndex((e) => e.id === l.id),
              )) %
              effects.length
          ]?.id
        : cues.at(-2)?.id || l.id;
      const mode: Transition = p.auto ? "Fundido" : cue?.transition || "Corte";
      const elapsed = p.auto ? t % period : t - (cue?.t ?? t);
      const amount =
        p.auto && auto === 0
          ? 1
          : progress(elapsed, p.auto ? 1.5 : (cue?.duration ?? 0.625), mode);
      const incoming = { ...l, id, intensity: v };
      if (amount < 1 && previous && previous !== "milk" && id !== "milk") {
        this.layer(c, incoming, t, a, {
          id: previous,
          params: { ...l, intensity: v },
          mode,
          amount,
        });
      } else {
        if (amount < 1 && previous)
          this.layer(c, { ...l, id: previous, intensity: v }, t, a);
        this.layer(
          c,
          { ...incoming, opacity: l.opacity * (amount < 1 ? amount : 1) },
          t,
          a,
        );
      }
    });
    return a;
  }
  layer(
    c: CanvasRenderingContext2D,
    l: Layer,
    t: number,
    a: Features,
    blend?: Blend,
  ) {
    const { width: w, height: h } = c.canvas;
    const amp =
      l.band === 6 ? a.beat : l.band < 0 ? a.volume : a.bands[l.band] || 0;
    const source =
      l.band < 0
        ? a
        : { low: amp, mid: amp, high: amp, beat: amp, volume: amp };
    const f = {
      ...source,
      low: source.low * l.bassGain,
      beat: source.beat * l.bassGain,
      mid: source.mid * l.midGain,
      high: source.high * l.trebleGain,
      volume: source.volume * l.trebleGain,
    };
    c.save();
    c.globalAlpha = l.opacity;
    c.globalCompositeOperation = l.blend;
    c.translate(w * l.x, h * l.y);
    if (l.glow) {
      c.shadowBlur = l.glow * h * 0.03;
      c.shadowColor = l.color;
    }
    if (l.saturation !== 1 || l.contrast !== 1 || l.exposure !== 1 || l.blur || l.chroma)
      c.filter = `saturate(${l.saturation * (1 + (l.chroma || 0) * .35)}) contrast(${l.contrast}) brightness(${l.exposure})${l.blur ? ` blur(${l.blur * 5}px)` : ""}`;
    if (l.kind === "FX") {
      const r = 1 + l.pixel * 12;
      const src =
        l.id === "milk"
          ? this.milk?.render(w, h, t, f)
          : this.gallery.render(
              l.id,
              Math.ceil(w / r),
              Math.ceil(h / r),
              t,
              l,
              f,
              blend,
            );
      if (src) {
        c.imageSmoothingEnabled = !l.pixel;
        c.drawImage(src, -w / 2, -h / 2, w, h);
        if (l.chroma) {
          c.globalCompositeOperation = "screen";
          c.globalAlpha *= l.chroma * .22;
          c.filter = `hue-rotate(${l.chroma * 45}deg)`;
          c.drawImage(src, -w / 2 + l.chroma * w * .012, -h / 2);
        }
        if (l.bloom) {
          c.globalCompositeOperation = "screen";
          c.globalAlpha *= l.bloom * .18;
          c.filter = `blur(${l.bloom * 12}px)`;
          c.drawImage(src, -w / 2, -h / 2, w, h);
        }
        if (l.scanlines) {
          c.globalCompositeOperation = "multiply";
          c.globalAlpha = l.scanlines * .18;
          c.fillStyle = "rgba(10,8,30,.8)";
          for (let y = -h / 2; y < h / 2; y += 4) c.fillRect(-w / 2, y, w, 1);
        }
        if (l.shift) {
          c.globalCompositeOperation = "screen";
          c.globalAlpha *= 0.5;
          c.filter = "hue-rotate(135deg)";
          c.drawImage(src, -w / 2 + l.shift * w * 0.03, -h / 2, w, h);
        }
      }
    } else {
      c.rotate(l.rotation);
      const scale = l.scale * (1 + amp * l.intensity * 0.32);
      c.scale(scale, scale);
      if (l.kind === "Texto") {
        c.font = "bold " + h * 0.09 + "px " + l.font;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillStyle = l.color;
        if (l.outline) {
          c.strokeStyle = l.color2;
          c.lineWidth = h * 0.006 * l.outline;
          c.strokeText(l.name, 0, 0, w * 0.95);
        }
        c.fillText(l.name, 0, 0, w * 0.95);
      } else {
        const src = this.media.render(l.asset!, t) as
          HTMLCanvasElement | HTMLVideoElement | HTMLImageElement | undefined;
        if (src) {
          if (l.kind === "Imagen") {
            const warp = l.imageWarp * (0.5 + amp * l.intensity);
            const trigger = l.trigger === "always" ? 1 : l.trigger === "kick" ? a.beat : l.trigger === "bass" ? a.low : l.trigger === "snare" ? a.mid : a.high;
            const pulse = Math.max(0, Math.min(1, trigger));
            const glitch = l.glitchAmount * (l.trigger === "always" ? 1 : pulse);
            c.filter = `hue-rotate(${l.imageHue + amp * 45}deg) saturate(${1 + warp * 1.5}) contrast(${1 + warp * .35})${glitch && l.glitchType === "ghost" ? ` blur(${glitch * 3}px)` : ""}`;
            if (warp > 0) c.translate(Math.sin(t * 1.7) * warp * w * .025, Math.cos(t * 1.3) * warp * h * .02);
            const m = l.motionAmount * pulse, phase = t * (0.7 + l.glitchSpeed * .2);
            if (l.motionPreset === "sway") c.rotate(Math.sin(phase) * m * .12);
            if (l.motionPreset === "push") c.scale(1 + m * .18, 1 + m * .18);
            if (l.motionPreset === "pull") c.scale(1 - m * .14, 1 - m * .14);
            if (l.motionPreset === "breathe") c.scale(1 + Math.sin(phase) * m * .12, 1 + Math.sin(phase) * m * .12);
            if (l.motionPreset === "orbit") c.translate(Math.cos(phase) * m * w * .04, Math.sin(phase) * m * h * .04);
            if (l.motionPreset === "pan") c.translate(Math.sin(phase) * m * w * .08, 0);
            if (l.motionPreset === "tilt") c.rotate(Math.sin(phase) * m * .2);
            if (l.motionPreset === "spiral") { c.rotate(phase * m * .12); c.scale(1 + m * .12, 1 + m * .12); }
            if (l.motionPreset === "shake") c.translate(Math.sin(phase * 9) * m * w * .012, Math.cos(phase * 11) * m * h * .012);
          }
          const x = "videoWidth" in src ? src.videoWidth : src.width,
            y = "videoHeight" in src ? src.videoHeight : src.height;
          const r = Math.min(w / x, h / y);
          if (Number.isFinite(r)) {
            const segments = Math.max(1, Math.min(12, Math.round(l.imageKaleido || 1)));
            if (l.kind === "Imagen" && segments > 1) {
              const wedge = (Math.PI * 2) / segments;
              c.save();
              c.globalCompositeOperation = "screen";
              c.globalAlpha *= 0.82;
              for (let i = 0; i < segments; i++) {
                c.save();
                c.rotate(i * wedge + t * l.rotation * 0.08);
                c.scale(i % 2 ? -1 : 1, 1);
                c.drawImage(src, (-x * r) / 2, (-y * r) / 2, x * r, y * r);
                c.restore();
              }
              c.restore();
            } else c.drawImage(src, (-x * r) / 2, (-y * r) / 2, x * r, y * r);
            if (l.kind === "Imagen" && l.glitchAmount > 0 && l.glitchType !== "none" && l.glitchType !== "ghost") {
              const g = l.glitchAmount, dx = Math.sin(t * l.glitchSpeed * 17) * g * w * .025;
              c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha *= g * .45;
              if (["rgb", "drift", "shards"].includes(l.glitchType)) { c.filter = "hue-rotate(120deg)"; c.drawImage(src, (-x * r) / 2 + dx, (-y * r) / 2, x * r, y * r); }
              else { c.translate(dx, Math.sin(t * 13) * g * h * .02); c.drawImage(src, (-x * r) / 2, (-y * r) / 2, x * r, y * r); }
              c.restore();
            }
          }
          if (l.kind === "Imagen" && l.imageEcho > 0) {
            c.globalAlpha *= l.imageEcho * .35;
            c.globalCompositeOperation = "screen";
            c.drawImage(src, (-x * r) / 2 + Math.sin(t) * w * .012, (-y * r) / 2, x * r, y * r);
          }
        }
      }
    }
    c.restore();
    if (l.vignette) {
      const g = c.createRadialGradient(
        w / 2,
        h / 2,
        0,
        w / 2,
        h / 2,
        Math.hypot(w, h) * 0.5,
      );
      g.addColorStop(0, "transparent");
      g.addColorStop(1, "rgba(0,0,0," + l.vignette + ")");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
    if (l.grain) {
      c.fillStyle = "rgba(255,255,255,.17)";
      for (let i = 0; i < 3000 * l.grain; i++)
        c.fillRect(
          Math.abs(Math.sin(i * 341 + t)) * w,
          Math.abs(Math.cos(i * 67 + t)) * h,
          1,
          1,
        );
    }
  }
}
