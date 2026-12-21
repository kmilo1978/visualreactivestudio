import { chromium } from "playwright";
import { createServer } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
const server = await createServer({
  cacheDir: "node_modules/.vite-gallery",
  server: { port: 5289, host: "127.0.0.1", open: false },
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") {
      errors.push(m.text());
      console.error(m.text());
    }
  });
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  await page.route("**/gallery-test.html", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<link rel="icon" href="data:,">',
    }),
  );
  await page.goto(server.resolvedUrls.local[0] + "gallery-test.html");
  const images = await page.evaluate(async () => {
    const { effects, Gallery } = await import("/src/gallery/index.ts");
    const gallery = new Gallery();
    await gallery.ready;
    const imgs = [];
    for (const effect of effects) {
      const p = {
        speed: 1,
        scale: 1,
        rotation: 0,
        complexity: 1,
        intensity: 1,
        brightness: 1,
        color: effect.color,
        color2: effect.color2,
        background: "#060518",
      };
      const features = {
        low: 0.22,
        mid: 0.26,
        high: 0.27,
        beat: 0,
        volume: 0.32,
      };
      const canvas = gallery.render(effect.id, 320, 192, 1.1, p, features);
      const data = canvas.toDataURL("image/webp", 0.88);
      const copy = document.createElement("canvas").getContext("2d");
      copy.drawImage(canvas, 0, 0, 100, 60);
      const pixels = copy.getImageData(0, 0, 100, 60).data;
      const range = new Set(pixels.filter((_, i) => i % 4 !== 3)).size;
      if (range < 15) throw Error(effect.name + " failed, range " + range);
      if (
        gallery
          .render(effect.id, 320, 192, 1.1, p, {
            ...features,
            low: 1,
            mid: 1,
            high: 1,
          })
          .toDataURL("image/webp", 0.88) === data
      )
        throw Error(effect.name + " no audio response");
      imgs.push([effect.id, data]);
    }
    gallery.dispose();
    return imgs;
  });
  if (errors.length || new Set(images.map(([, img]) => img)).size !== 77)
    throw Error("Gallery verification failed");
  await mkdir("public/thumbs", { recursive: true });
  if (process.env.CONTACT) {
    await page.setViewportSize({ width: 900, height: 1620 });
    await page.setContent(
      '<body style="margin:0;font-size:0">' +
        images.map(([, img]) => '<img width="180" src="' + img + '">').join(""),
    );
    await page.screenshot({ path: process.env.CONTACT });
  }
  for (const [id, data] of images)
    await writeFile(
      "public/thumbs/" + id + ".webp",
      Buffer.from(data.split(",")[1], "base64"),
    );
  console.log("77 distinct scenes rendered with two audio frames each");
} finally {
  await browser?.close();
  await server.close();
}
