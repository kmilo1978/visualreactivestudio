const fs = require("fs"),
  p = JSON.parse(fs.readFileSync("package-lock.json", "utf8")).packages;
const read = (k) => fs.readFileSync(k, "utf8").trim();
let md =
  "# Avisos de terceros\n\nSe incluyen licencias de la base y de los paquetes de instalación sin marca dev, incluso cuando el empaquetador omite módulos. Conservar estos avisos junto a la distribución. Las licencias reproducidas se mantienen en su idioma original.\n\n## Phase Viz · 7g3n/phase-viz\n\nAdaptación de código de a9a135fa88dcb06f8a60e0163ea65d20b3b2f9b1. Consulte LICENSE_AUDIT.md para conocer las exclusiones.\n\n~~~text\n" +
  read("LICENSE") +
  "\n~~~\n\n";
let seen = new Set();
for (const [k, r] of Object.entries(p)) {
  if (
    !k ||
    r.dev ||
    /^node_modules\/(@ffmpeg\/core|@playwright\/test|playwright|playwright-core|prettier)$/.test(
      k,
    )
  )
    continue;
  const name = k.split("node_modules/").pop();
  const id = name + "@" + r.version;
  if (seen.has(id)) continue;
  seen.add(id);
  let files = fs
    .readdirSync(k)
    .filter(
      (n) =>
        /^(licen[cs]e|notice|copying)(\.|-|$)/i.test(n) &&
        fs.statSync(k + "/" + n).isFile(),
    );
  let notice = files.map((f) => read(k + "/" + f)).join("\n\n");
  if (!notice) {
    let repo = name.startsWith("@ffmpeg/")
      ? "ffmpeg.wasm"
      : name === "@react-three/fiber"
        ? "react-three-fiber"
        : name === "maath"
          ? "maath"
          : "";
    if (repo) notice = read("tests/licenses/" + repo + "-notice.txt");
    else if (r.license === "Apache-2.0")
      notice = read("node_modules/dexie/LICENSE");
    else if (r.license === "MIT")
      notice =
        "Author (npm): " +
        JSON.stringify(JSON.parse(read(k + "/package.json")).author) +
        "\n\nMIT License\n\n" +
        read("LICENSE").slice(
          read("LICENSE").indexOf("Permission is hereby granted"),
        );
    else throw Error(k);
    console.log(id, repo);
  }
  md +=
    "## " +
    id +
    " · " +
    (r.license || "MIT") +
    "\n\n~~~text\n" +
    notice +
    "\n~~~\n\n";
}
console.log(seen.size, md.length);
fs.writeFileSync("THIRD_PARTY_NOTICES.md", md);

