import moduleValue, { type MilkVisualizer } from "butterchurn";

// The UMD build has an extra default wrapper in Vite's dependency cache.
const butterchurn =
  (moduleValue as { default?: typeof moduleValue }).default ?? moduleValue;

type Bands = {
  low: number;
  mid: number;
  high: number;
  beat: number;
  volume: number;
};
type Vars = Record<string, number>;
const identity = (v: Vars) => v;

// Orbit loom. Equations are local callbacks, never strings from a project.
function loom(state: { t: number; a: Bands; aspect: number }) {
  return {
    baseVals: { gammaadj: 1.35, wave_a: 0, mv_a: 0, wrap: 0, decay: 0.95 },
    init_eqs: identity,
    frame_eqs(v: Vars) {
      const { t, a } = state;
      v.zoom = 1.014 + 0.029 * a.low + 0.012 * a.beat;
      v.rot = 0.014 * Math.cos(t * 0.41) + 0.019 * a.mid;
      v.warp = 0.25 + a.high * 1.35;
      v.decay = 0.947 + 0.024 * Math.min(1, a.volume);
      return v;
    },
    pixel_eqs: "",
    warp: "",
    comp: "",
    waves: Array.from({ length: 4 }, () => ({ baseVals: { enabled: 0 } })),
    shapes: Array.from({ length: 4 }, (_, k) => ({
      baseVals: {
        enabled: 1,
        num_inst: 6,
        sides: 3 + k,
        additive: 1,
        a2: 0,
        border_a: 0.18,
      },
      init_eqs: identity,
      frame_eqs(v: Vars) {
        const { t, a } = state;
        const phase = (k * Math.PI) / 2 + t * 0.72;
        const angle =
          (v.instance * Math.PI) / 3 + 0.28 * Math.cos(phase) + 0.21 * t;
        const d = 0.21 + 0.106 * Math.sin(phase) + 0.064 * a.low;
        v.x = 0.5 + d * Math.cos(angle) * Math.min(1, 1 / state.aspect);
        v.y = 0.5 + d * Math.sin(angle) * Math.min(1, state.aspect);
        v.rad =
          0.043 + 0.039 * a.low + 0.024 * a.beat + 0.014 * Math.cos(phase * 3);
        v.ang = angle + phase + 0.35 * a.mid;
        v.r = v.border_r = 0.53 + 0.44 * Math.sin(phase);
        v.g = v.border_g = 0.48 - 0.4 * Math.sin(phase);
        v.b = v.border_b = 0.96;
        v.a = 0.28 + 0.23 * a.high;
        return v;
      },
    })),
  };
}

/** Live feedback only. The shared analyser drives the equations directly. */
export class Milk {
  private canvas = document.createElement("canvas");
  private state = {
    t: 0,
    aspect: 1,
    a: { low: 0, mid: 0, high: 0, beat: 0, volume: 0 },
  };
  private engine?: MilkVisualizer;
  // The built-in MilkDrop waveform is disabled. Null context prevents mic or
  // audio graph creation. Silence fills the library's required PCM input.
  private silence = new Uint8Array(1024).fill(128);
  private audioLevels = {
    timeByteArray: this.silence,
    timeByteArrayL: this.silence,
    timeByteArrayR: this.silence,
  };

  render(
    width: number,
    height: number,
    t: number,
    a: Bands,
  ): HTMLCanvasElement {
    const elapsedTime = Math.max(0.001, Math.min(0.1, t - this.state.t));
    this.state.a = a;
    this.state.t = t;
    this.state.aspect = width / height;
    const changed =
      width !== this.canvas.width || height !== this.canvas.height;
    if (changed) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    if (!this.engine) {
      this.engine = butterchurn.createVisualizer(null, this.canvas, {
        width,
        height,
        meshWidth: 32,
        meshHeight: 24,
        pixelRatio: 1,
        textureRatio: 1,
      });
      this.engine.loadPreset(loom(this.state), 0);
    } else if (changed) {
      this.engine.setRendererSize(width, height);
    }
    this.engine.render({ elapsedTime, audioLevels: this.audioLevels });
    return this.canvas;
  }

  dispose() {
    if (!this.engine) return;
    this.canvas
      .getContext("webgl2")
      ?.getExtension("WEBGL_lose_context")
      ?.loseContext();
    this.engine = undefined;
    this.canvas = document.createElement("canvas");
  }
}
