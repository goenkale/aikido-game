"use strict";
// Optional review print. Pipe its RGBA frames to FFmpeg, see docs/arquitectura.md.
// No game assets or third-party fonts are needed beyond the sources.
const { createCanvas } = require("@napi-rs/canvas");
const { once } = require("node:events");
global.document = { createElement: () => createCanvas(1, 1) };
for (const name of [
  "pixel",
  "tide",
  "bay",
  "pavilion",
  "rig",
  "ikkyo",
  "relief",
  "kimono",
  "tatami",
  "ui",
  "study",
])
  require("../src/" + name + ".js");

const { pose, last, fps } = Maai.ikkyo;
const ai = process.argv.includes("--ai");
const { phases, hanmi, views } = new Maai.study.Study(false, ai);
const { pens, surface } = Maai.pixel;
const { text, icon, diamond, gold, ivory, soft, ink } = Maai.ui;
const canvas = surface(400, 225);
const p = pens(canvas.getContext("2d"));
const layer = surface(),
  source = pens(layer.getContext("2d"));
const { box, grad } = p;
const { pad } = Maai.study;

// Match the viewer on both sides. The slow pass cuts to the free arm
// and supporting knee, then looks down at the pin.
function take(pass, f) {
  if (pass === 0 || pass === 2)
    return ai ? [views[0][0], ...Maai.study.aiAngle(f), 0] : [...views[0], 0];
  if (ai) {
    if (f < 20) return [...views.at(-1), 0];
    if (f < 65) return ["Agarre", 196, 25, 1];
    if (f < 91) return ["Codo", 180, 12, 1];
    if (f < 103) return ["Giro", 330, 28, 1];
    if (f < 126) return ["Paso", 314, 16, 0];
    if (f < 145) return [...views[2], 0];
    if (f < 165) return ["Bajada", 35, 26, 0];
    if (f < 225) return [...views.at(-1), 0];
    return ["Salida", 40, 23, 0];
  }
  if (f < 20) return ["Perfil", 0, 10, 0];
  if (f < 65) return ["Manos", 0, 14, 1];
  if (f < 91) return ["Corte", 330, 52, 1];
  if (f < 112) return ["Brazo", 210, 60, 1];
  if (f < 154) return ["Descenso", 203, 22, 0];
  if (f < 225) return ["Cenital", 28, 90, 0];
  return ["Salida", 137, 22, 0];
}

function picture(pass, f) {
  const [label, yaw, pitch, zoom] = take(pass, f);
  const a = pose(f, pass === 2, ai);
  Maai.tatami.scene(source, a, Maai.tatami.camera(a, yaw, pitch, zoom));
  p.ctx.drawImage(layer, -107, -13);
  const phase = phases.findLastIndex((ph) => ph.start <= f);
  const current = phases[phase];
  const hold = pass === 1 && current.mark === f;
  grad(0, 0, 400, 18, ["#302038", "#1c152b"]);
  box(0, 17, 400, 1, "#965054");
  icon(p, "lotus", 15, 9, gold);
  text(p, "IKKYO OMOTE", 31, 5, ivory, "left", 2, 1);
  text(p, "Katatedori · " + hanmi, 137, 5, gold);
  text(
    p,
    ["Borrador · 1 / 3", "Revisión · 2 / 3", "Espejo · 3 / 3"][pass],
    391,
    5,
    soft,
    "right",
  );
  box(0, 206, 400, 19, ink);
  box(0, 205, 400, 2, "#713848");
  box(0, 205, (400 * f) / last, 2, "#f35c30");
  for (const { start } of phases) box((400 * start) / last, 205, 1, 2, gold);
  diamond(p, Math.max(3, Math.min(396, (400 * f) / last)), 205, ivory, 3);
  const cap = "F" + pad(f);
  text(p, cap, 391, 213, gold, "right", 2, 1);
  if (hold) {
    icon(p, "pause", 13, 216, gold);
    text(p, current.note, 26, 213, ivory);
    const tag = phase + 1 + " · " + current.name;
    box(0, 25, Maai.ui.width(tag, 1, 1) + 21, 17, "#161023ed");
    text(p, tag, 9, 30, gold, "left", 1, 1);
  } else {
    text(p, phase + 1 + " · " + current.name, 9, 213, ivory, "left", 1, 1);
    text(
      p,
      ai
        ? pass === 2
          ? "Izquierda con izquierda"
          : "Derecha con derecha"
        : pass === 2
          ? "Muñeca izquierda de tori"
          : "Muñeca derecha de tori",
      187,
      213,
      soft,
      "center",
    );
    text(
      p,
      pass === 1 ? label + " · 0,5×" : "General · 1×",
      342,
      213,
      gold,
      "right",
    );
  }
  if (pass === 1) return hold ? 3 * fps : 2;
  return f === 0 || f === last ? fps : 1;
}

async function generate() {
  if (process.stdout.isTTY) throw new Error("Conecta la salida a FFmpeg.");
  for (let pass = 0; pass < 3; pass++) {
    for (let f = 0; f <= last; f++) {
      const count = picture(pass, f);
      const data = Buffer.from(canvas.data());
      for (let i = 0; i < count; i++) {
        if (!process.stdout.write(data)) await once(process.stdout, "drain");
      }
    }
  }
}
generate().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
