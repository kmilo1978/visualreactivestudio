import { createServer } from "vite";
import { chromium } from "playwright";
const server = await createServer({
  server: { host: "127.0.0.1", port: 5298 },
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
  const result = await page.evaluate(async () => {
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
      color: "#643fe5",
      color2: "#21dfc7",
      background: "#060518",
      cameraDistance: 2.7,
      cameraYaw: 0,
      cameraPitch: 0,
      fogDensity: 1,
      lightPower: 1,
    };
    const a = { low: 0.3, mid: 0.2, high: 0.2, beat: 0, volume: 0.2 };
    function draw(id, t, param = {}, audio = a) {
      const c = g.render(id, 240, 135, t, { ...p, ...param }, audio);
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.canvas.width = 240;
      ctx.canvas.height = 135;
      ctx.drawImage(c, 0, 0);
      return ctx.getImageData(0, 0, 240, 135).data;
    }
    const diff = (x, y) => {
      let sum = 0;
      for (let i = 0; i < x.length; i += 4)
        sum +=
          Math.abs(x[i] - y[i]) +
          Math.abs(x[i + 1] - y[i + 1]) +
          Math.abs(x[i + 2] - y[i + 2]);
      return sum / (x.length * 0.75);
    };
    const out = [];
    for (const id of ["viaje-19"]) {
      let start = performance.now();
      const first = draw(id, 1);
      const next = draw(id, 1.033);
      const later = draw(id, 3);
      const angle = draw(id, 1, { cameraYaw: 1 });
      const fog = draw(id, 1, { fogDensity: 4 });
      const light = draw(id, 1, { lightPower: 0 });
      let ms = (performance.now() - start) / 6;
      out.push({
        id,
        adjacent: diff(first, next),
        later: diff(first, later),
        camera: diff(first, angle),
        fog: diff(first, fog),
        light: diff(first, light),
        ms,
      });
    }
    g.dispose();
    return out;
  });
  console.log(JSON.stringify(result));
  if (
    errors.length ||
    result.some(
      (x) => x.later < 0.1 || x.camera < 0.1 || x.fog < 0.1 || x.light < 0.1,
    )
  )
    throw Error(JSON.stringify(errors));
} finally {
  await browser.close();
  await server.close();
}
