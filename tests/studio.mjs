import { chromium } from "playwright";
import { createServer, preview } from "vite";
import assert from "node:assert/strict";
const dev = process.argv.includes("--dev");
const server = dev
  ? await createServer({ server: { host: "127.0.0.1", port: 5251 } })
  : await preview({ preview: { host: "127.0.0.1", port: 5251 } });
if (dev) await server.listen();
const b = await chromium.launch({
  channel: process.env.CHANNEL || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1440, height: 920 } });
const errors = [];
p.on("response", (r) => {
  if (r.status() >= 400) console.log(r.status(), r.url());
});
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e);
});
p.on("console", (m) => {
  if (m.type() === "error") {
    errors.push(m.text());
    console.log(m.text());
  }
});
p.setDefaultTimeout(45000);
const click = (name) => p.getByRole("button", { name, exact: true }).click();
try {
  await p.goto(server.resolvedUrls.local[0]);
  await p.locator(".primary:enabled").waitFor();
  await p.waitForTimeout(1200);
  await p.screenshot({ path: "studio-preview.png" });
  console.log("loaded");
  await p.getByRole("button", { name: /^Exploración fractal 3D/ }).click();
  await click("Viaje Mandelbox 3D");
  await p.getByLabel("Perspectiva", { exact: true }).fill("3");
  await p.getByLabel("Giro", { exact: true }).fill("0.3");
  await p.getByText("Reacción a la música", { exact: true }).click();
  await p.getByLabel("Fuente de modulación").selectOption("audio");
  await p.getByLabel("Parámetro modulado").selectOption("color");
  await p.getByLabel("Banda de modulación").selectOption("2");
  await p.getByLabel("Ataque (s)").fill("0.2");
  await p.getByLabel("Liberación (s)").fill("0.8");
  await p.getByLabel("Fuente de modulación").selectOption("lfo");
  await p.getByLabel("Frecuencia LFO (Hz)").fill("0.2");
  await p.getByText("Postprocesamiento", { exact: true }).click();
  await p.getByLabel("Caleidoscopio").fill("0.4");
  await p.getByLabel("Eco espacial").fill("0.2");
  await p.getByLabel("Fuente de modulación").selectOption("off");
  await click("Sin música");
  await p.getByText("Exploración sin música").waitFor();
  await click("Reproducir / pausa");
  await p.waitForFunction(
    () => document.querySelector(".transport b")?.textContent !== "0:00.0",
  );
  await click("Exportar");
  const silentOption = p.getByLabel(/Incluir audio/);
  assert.equal(await silentOption.isDisabled(), true);
  assert.equal(await silentOption.isChecked(), false);
  await click("Cerrar");
  await click("Sin música");
  await p.getByRole("button", { name: /^Viajes inmersivos/ }).click();
  await click("Umbral de luz");
  await p.getByRole("heading", { name: "Umbral de luz" }).waitFor();
  await click("Santuario infinito");
  await p.getByRole("heading", { name: "Santuario infinito" }).waitFor();
  await p.getByRole("button", { name: /^Motor fractal 3D/ }).click();
  await click("Mandelbulbo profundo");
  await p.getByLabel("Distancia", { exact: true }).fill("2");
  await p.getByLabel("Niebla", { exact: true }).fill("1.2");
  await p.getByRole("button", { name: /^Arte psicodélico/ }).click();
  assert.equal(await p.locator("article").count(), 2);
  await click("Ojo solar");
  await click("Bosque astral");
  await p.getByRole("heading", { name: "Bosque astral" }).waitFor();
  await p.getByRole("button", { name: /^Todos/ }).click();
  await p.getByPlaceholder("Buscar efectos…").fill("hongos");
  assert.equal(await p.locator("article").count(), 1);
  await p.getByPlaceholder("Buscar efectos…").fill("");
  console.log("Art filters OK");
  await click("Prism Cathedral");
  await p.getByLabel("Graves", { exact: true }).fill("1.6");
  await click("Glass Torus");
  await p.getByLabel("Velocidad").fill("1.5");
  await click("Escena");
  assert.equal(await p.locator(".mark").count(), 1);
  await click("Mandelbrot");
  await p.getByRole("heading", { name: "Mandelbrot", exact: true }).waitFor();
  await p.waitForTimeout(300);
  const visualA = await p
    .locator(".screen canvas")
    .evaluate((c) => c.toDataURL());
  await click("Julia Set");
  await p.waitForTimeout(300);
  const visualB = await p
    .locator(".screen canvas")
    .evaluate((c) => c.toDataURL());
  assert.notEqual(
    visualA,
    visualB,
    "manual selection must change render even with timeline markers",
  );
  await click("Capas");
  const logo = p.waitForEvent("filechooser");
  await click("Imagen, vídeo o modelo");
  await (
    await logo
  ).setFiles({
    name: "logo.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><circle cx="50" cy="50" r="30" fill="#ff8000"/></svg>',
    ),
  });
  await p.getByRole("button", { name: "logo.svg" }).waitFor();
  await click("Añadir texto");
  await p.getByLabel("Texto", { exact: true }).fill("SPECTRUM");
  await click("Guardar");
  await p.getByText("Proyecto guardado en este navegador").waitFor();
  await p.waitForTimeout(550);
  await p.reload();
  await p.locator(".primary:enabled").waitFor();
  await click("Capas");
  await click("SPECTRUM");
  await click("Modo VJ");
  await p.keyboard.press("Escape");
  await click("Pantalla completa");
  await p.waitForFunction(() => !!document.fullscreenElement);
  await p.evaluate(() => document.exitFullscreen());
  console.log("layers + reload + VJ OK");
  await p.getByLabel("Fin", { exact: true }).fill("0.25");
  await click("Exportar");
  const download = p.waitForEvent("download");
  await click("Generar WEBM");
  const file = await download;
  assert.equal(await file.failure(), null);
  console.log(file.suggestedFilename());
  await click("Cerrar");
  await click("Proyectos");
  for (const name of ["Preset JSON", "Proyecto ZIP"]) {
    console.log(name);
    const [item] = await Promise.all([p.waitForEvent("download"), click(name)]);
    console.log(item.suggestedFilename());
    const chooser = p.waitForEvent("filechooser");
    await click("Importar");
    const fs = await import("node:fs/promises");
    await (
      await chooser
    ).setFiles({
      name: item.suggestedFilename(),
      mimeType: "application/octet-stream",
      buffer: await fs.readFile(await item.path()),
    });
    await p.locator(".shade").waitFor({ state: "hidden" });
    await click("Proyectos");
  }
  await click("Cerrar");
  await click("Reproducir / pausa");
  await p.waitForTimeout(700);
  await click("Detener");
  const audio = p.waitForEvent("filechooser");
  await click("Subir música");
  await (await audio).setFiles("Night Relay.wav");
  await p.waitForFunction(() => !document.querySelector(".toast"));
  await click("Detener");
  await p.evaluate(async () => {
    const dt = new DataTransfer();
    const wav = new Uint8Array(44144),
      view = new DataView(wav.buffer);
    for (const [offset, label] of [
      [0, "RIFF"],
      [8, "WAVEfmt "],
      [36, "data"],
    ])
      wav.set(new TextEncoder().encode(label), offset);
    for (const [offset, n] of [
      [4, 44136],
      [16, 16],
      [24, 22050],
      [28, 44100],
      [40, 44100],
    ])
      view.setUint32(offset, n, true);
    for (const [offset, n] of [
      [20, 1],
      [22, 1],
      [32, 2],
      [34, 16],
    ])
      view.setUint16(offset, n, true);
    for (let j = 0; j < 22050; j++)
      view.setInt16(
        44 + j * 2,
        16000 * Math.sin((2 * Math.PI * 220 * j) / 22050),
        true,
      );
    dt.items.add(new File([wav], "Drop Test.wav", { type: "audio/wav" }));
    document.querySelector(".screen").dispatchEvent(
      new DragEvent("drop", {
        bubbles: true,
        cancelable: true,
        dataTransfer: dt,
      }),
    );
  });
  await p.getByText("Drop Test.wav").waitFor();
  console.log("WAV selector + drop OK");
  await p.setViewportSize({ width: 390, height: 854 });
  await p.waitForTimeout(200);
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.goto(server.resolvedUrls.local[0] + "?classic");
  await p.getByText("Drop audio file").first().waitFor();
  assert.deepEqual(errors, []);
  console.log("OK");
} catch (e) {
  console.log((await p.innerText("body")).slice(-500));
  throw e;
} finally {
  await b.close();
  await server.close();
}
