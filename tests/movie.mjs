// Run with node tests/movie.mjs. Requires Chrome and ffprobe on PATH.
import { createServer } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, writeFile, unlink, rmdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = await mkdtemp(join(tmpdir(), "vrs-"));
const server = await createServer({
  configFile: false,
  server: { port: 5210, strictPort: true, host: "127.0.0.1" },
  cacheDir: "node_modules/.vite-movie",
  optimizeDeps: {
    include: [
      "mp4-muxer",
      "webm-muxer",
      "three",
      "three/addons/loaders/GLTFLoader.js",
    ],
    noDiscovery: true,
  },
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({
    channel: "chrome",
    args: [
      "--enable-unsafe-swiftshader",
      "--autoplay-policy=no-user-gesture-required",
    ],
  });
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(e));
  await page.route("http://127.0.0.1:5210/test.html", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>Export</title>",
    }),
  );
  await page.goto("http://127.0.0.1:5210/test.html");
  const results = await page.evaluate(async () => {
    const { Sound } = await import("/src/sound/index.ts");
    const { movie, supported } = await import("/src/movie.ts");
    const { Media } = await import("/src/media.ts");
    const media = new Media();
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><script>throw 1</script><rect width="50" height="50" fill="red"/></svg>';
    await media.load("image", new File([svg], "logo.svg"), "Imagen");
    if (media.render("image", 0).naturalWidth !== 50) throw Error("SVG");
    const triangle = new Float32Array([0, 1, 0, -1, -1, 0, 1, -1, 0]);
    const uri =
      "data:application/octet-stream;base64," +
      btoa(String.fromCharCode(...new Uint8Array(triangle.buffer)));
    const model = {
      asset: { version: "2.0" },
      scene: 0,
      scenes: [{ nodes: [0] }],
      nodes: [{ mesh: 0 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
      buffers: [{ uri, byteLength: 36 }],
      bufferViews: [{ buffer: 0, byteLength: 36 }],
      accessors: [
        {
          componentType: 5126,
          count: 3,
          type: "VEC3",
          bufferView: 0,
          min: [-1, -1, 0],
          max: [1, 1, 0],
        },
      ],
    };
    await media.load(
      "model",
      new File([JSON.stringify(model)], "test.gltf"),
      "Modelo",
    );
    if (!media.render("model", 0)?.width) throw Error("GLTF");
    model.buffers[0].uri = "external.bin";
    const rejected = await media
      .load("x", new File([JSON.stringify(model)], "test.gltf"), "Modelo")
      .then(
        () => false,
        () => true,
      );
    if (!rejected) throw Error("External buffer");
    media.prune([]);
    if (media.render("image", 0)) throw Error("prune");
    const s = new Sound();
    await s.demo();
    if (s.bpm !== 120 || s.duration !== 32)
      throw Error("Unexpected demo metadata: " + s.bpm + " " + s.duration);
    s.volume = 0;
    s.seek(2);
    s.play();
    await new Promise((resolve) => setTimeout(resolve, 350));
    s.pause();
    if (!(s.time > 2 && s.time < 3)) throw Error("Playback clock");
    s.stop();
    if (s.time !== 0 || s.playing) throw Error("Stop");
    const results = [];
    for (const format of ["webm", "mp4"])
      for (const audio of [true, false]) {
        const o = {
          format,
          audio,
          start: 1,
          end: 2,
          width: 640,
          height: 360,
          fps: 30,
          bitrate: 2500000,
        };
        if (!(await supported(o, s.buffer))) continue;
        let count = 0,
          p = 0;
        const draw = (canvas, t) => {
          if (Math.abs(t - 1 - count / 30) > 1e-6)
            throw Error("Wrong frame time");
          count++;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "black";
          ctx.fillRect(0, 0, 640, 360);
          ctx.fillStyle = "cyan";
          ctx.fillRect(0, 0, s.frame(t).volume * 640, 360);
        };
        const blob = await movie(
          o,
          s.buffer,
          draw,
          (x) => {
            p = x;
          },
          new AbortController().signal,
        );
        await media.load(
          "video",
          new File([blob], "test." + format, { type: blob.type }),
          "Vídeo",
        );
        if (media.render("video", 0.1).videoWidth !== 640) throw Error("Video");
        if (count !== 30 || p !== 1) throw Error("Incomplete movie");
        const data = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
        results.push({ format, audio, data: data.split(",")[1] });
        const controller = new AbortController();
        try {
          await movie(
            o,
            s.buffer,
            () => controller.abort(),
            () => {},
            controller.signal,
          );
          throw Error("Abort failed");
        } catch (e) {
          if (e.name !== "AbortError") throw e;
        }
      }
    s.dispose();
    media.dispose();
    return results;
  });
  assert(
    results.some((r) => r.audio),
    "No supported audio+video format",
  );
  for (const { format, audio, data } of results) {
    const file = join(dir, "test." + format);
    await writeFile(file, Buffer.from(data, "base64"));
    try {
      const info = JSON.parse(
        execFileSync("ffprobe", [
          "-v",
          "error",
          "-show_streams",
          "-show_format",
          "-count_frames",
          "-of",
          "json",
          file,
        ]),
      );
      const v = info.streams.find((s) => s.codec_type === "video");
      const a = info.streams.find((s) => s.codec_type === "audio");
      console.log(
        format,
        v.codec_name,
        v.width,
        v.height,
        v.r_frame_rate,
        v.nb_read_frames,
        info.format.duration,
        v.start_time,
        a?.codec_name,
        a?.start_time,
      );
      assert.equal(v.width, 640);
      assert.equal(v.height, 360);
      assert.equal(Number(v.nb_read_frames), 30);
      assert.equal(v.r_frame_rate, "30/1");
      assert(Math.abs(+info.format.duration - 1) < 0.05);
      assert.equal(!!a, audio);
      if (a) assert(Math.abs(+a.start_time - v.start_time) < 1 / 30);
    } finally {
      await unlink(file);
    }
  }
} finally {
  await browser?.close();
  await server.close();
  await rmdir(dir);
}
