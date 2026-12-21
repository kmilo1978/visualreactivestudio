import { createServer } from "vite";
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";
const server = await createServer({
  server: { host: "127.0.0.1", port: 5296 },
});
await server.listen();
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(server.resolvedUrls.local[0]);
  const bytes = await page.evaluate(async () => {
    const { Gallery } = await import("/src/gallery/index.ts"),
      { movie, supported } = await import("/src/movie.ts");
    const ctx = new AudioContext(),
      buffer = ctx.createBuffer(1, 48000, 48000),
      g = new Gallery();
    await g.ready;
    const o = {
      width: 320,
      height: 180,
      fps: 30,
      bitrate: 1000000,
      start: 0,
      end: 0.2,
      audio: true,
      format: "webm",
    };
    if (!(await supported(o, buffer))) throw Error("Codec unavailable");
    const params = {
      speed: 1,
      intensity: 1,
      scale: 1,
      rotation: 0,
      complexity: 1,
      brightness: 1,
      color: "#6347e7",
      color2: "#35d8c6",
      background: "#060518",
      cameraDistance: 2.7,
      cameraYaw: 0,
      cameraPitch: 0,
      fogDensity: 1,
      lightPower: 1,
    };
    const a = { low: 0.3, mid: 0.2, high: 0.2, beat: 0, volume: 0.2 };
    const blob = await movie(
      o,
      buffer,
      (canvas, t) => {
        const frame = g.render("viaje-22", 320, 180, t, params, a);
        canvas.getContext("2d").drawImage(frame, 0, 0);
      },
      () => {},
      new AbortController().signal,
    );
    const out = Array.from(new Uint8Array(await blob.arrayBuffer()));
    g.dispose();
    await ctx.close();
    return out;
  });
  if (errors.length) throw Error(errors.join("\n"));
  const file = "../../work/fractr-test.webm";
  writeFileSync(file, Buffer.from(bytes));
  try {
    const info = JSON.parse(
      execFileSync("ffprobe", [
        "-v",
        "quiet",
        "-show_streams",
        "-show_format",
        "-of",
        "json",
        file,
      ]),
    );
    console.log(
      info.streams.map((s) => [s.codec_name, s.width, s.height]),
      info.format.duration,
    );
    if (
      !info.streams.some((s) => s.codec_type === "audio") ||
      !info.streams.some((s) => s.width === 320)
    )
      throw Error("invalid");
  } finally {
    unlinkSync(file);
  }
} finally {
  await browser.close();
  await server.close();
}
