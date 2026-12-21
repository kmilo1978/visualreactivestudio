import { createServer } from "vite";
import { chromium } from "playwright";
const v = await createServer({ server: { port: 5299, host: "127.0.0.1" } });
await v.listen();
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage();
  const errors = [];
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(v.resolvedUrls.local[0]);
  const result = await p.evaluate(async () => {
    const { Gallery } = await import("/src/gallery/index.ts");
    const { transitions } = await import("/src/gallery/mixer.ts");
    const g = new Gallery();
    await g.ready;
    const p = {
      speed: 1,
      intensity: 1,
      scale: 1,
      rotation: 0,
      complexity: 1,
      brightness: 1,
      color: "#9f55ff",
      color2: "#30eaff",
      background: "#050518",
    };
    const a = { low: 0.5, mid: 0.4, high: 0.3, volume: 0.4, beat: 0 };
    let results = [];
    for (const mode of transitions.slice(1)) {
      const c = g.render("viaje-1", 320, 180, 2, p, a, {
        id: "viaje-6",
        params: p,
        mode,
        amount: 0.5,
      });
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.canvas.width = 320;
      ctx.canvas.height = 180;
      ctx.drawImage(c, 0, 0);
      let x = ctx.getImageData(0, 0, 320, 180).data;
      let n = 0;
      for (let i = 0; i < x.length; i += 4) n += x[i] + x[i + 1] + x[i + 2];
      results.push([mode, n]);
    }
    g.dispose();
    return results;
  });
  console.log(result);
  if (errors.length) throw Error(errors.join("\n"));
  if (result.some((x) => x[0] !== "Negro" && x[1] < 10000))
    throw Error("Black transition");
} finally {
  await b.close();
  await v.close();
}
