import { createServer } from "vite";
import { chromium } from "playwright";
const server = await createServer({
  server: { host: "127.0.0.1", port: 5297 },
});
await server.listen();
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(server.resolvedUrls.local[0]);
  const data = await page.evaluate(async () => {
    const { Gallery } = await import("/src/gallery/index.ts");
    const g = new Gallery();
    await g.ready;
    const p = {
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
    const draw = (t, params = {}, audio = a) => {
      let c = g.render("viaje-22", 240, 135, t, { ...p, ...params }, audio);
      let ctx = document.createElement("canvas").getContext("2d");
      ctx.canvas.width = 240;
      ctx.canvas.height = 135;
      ctx.drawImage(c, 0, 0);
      return ctx.getImageData(0, 0, 240, 135).data;
    };
    const diff = (x, y) => {
      let n = 0;
      for (let i = 0; i < x.length; i += 4)
        n +=
          Math.abs(x[i] - y[i]) +
          Math.abs(x[i + 1] - y[i + 1]) +
          Math.abs(x[i + 2] - y[i + 2]);
      return n / (x.length * 0.75);
    };
    let start = performance.now(),
      base = draw(1),
      next = draw(1.033),
      later = draw(6),
      yaw = draw(1, { cameraYaw: 0.35 }),
      position = draw(1, { cameraDistance: 4 }),
      beat = draw(1, {}, { ...a, low: 0.9 }),
      kaleido = draw(1, { kaleido: 1 }),
      echo = draw(1, { echo: 1 }),
      ms = (performance.now() - start) / 6;
    const out = {
      adjacent: diff(base, next),
      motion: diff(base, later),
      yaw: diff(base, yaw),
      position: diff(base, position),
      audio: diff(base, beat),
      kaleido: diff(base, kaleido),
      echo: diff(base, echo),
      ms,
    };
    g.dispose();
    return out;
  });
  console.log(data);
  if (
    errors.length ||
    data.motion < 0.1 ||
    data.yaw < 0.1 ||
    data.position < 0.1 ||
    data.audio < 0.1 ||
    data.kaleido < 0.1 ||
    data.echo < 0.1
  )
    throw Error(JSON.stringify(errors));
} finally {
  await browser.close();
  await server.close();
}
