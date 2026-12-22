"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const file = path.join(root, "MAAI.html");

function bundle() {
  const entry = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const html = entry.replace(
    /<script src="(src\/[a-z]+\.js)(?:\?v=[a-z0-9]+)?"><\/script>/g,
    (_, name) => {
      const code = fs.readFileSync(path.join(root, name), "utf8");
      if (/<\/script/i.test(code))
        throw new Error("Etiqueta de cierre en " + name);
      return "<script>\n// " + name + "\n" + code + "</script>";
    },
  );
  if (/<script\s+src=/i.test(html) || html === entry)
    throw new Error("Hay scripts sin incluir");
  return html.replace(
    "<head>",
    "<head>\n    <!-- Generado con node scripts/pack.cjs. Edita index.html y src. -->",
  );
}
if (require.main === module) {
  const html = bundle();
  if (process.argv.includes("--check")) {
    if (fs.readFileSync(file, "utf8") !== html)
      throw new Error("Actualiza MAAI.html con node scripts/pack.cjs");
    console.log("MAAI.html coincide con las fuentes");
  } else {
    fs.writeFileSync(file, html);
    console.log("MAAI.html · " + Buffer.byteLength(html) + " bytes");
  }
}
module.exports = bundle;
