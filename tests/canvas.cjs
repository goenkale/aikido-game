/* Optional integration test. Install @napi-rs/canvas separately and run node tests/canvas.cjs. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { createCanvas } = require("@napi-rs/canvas");
const events = {},
  store = new Map(),
  status = {};
const on = (name, cb) => (events[name] = cb);
let frame,
  time = 0;
const canvas = Object.assign(createCanvas(512, 288), {
  style: {},
  parentElement: {},
  focus() {},
  setPointerCapture() {},
  getBoundingClientRect: () => ({
    left: 34,
    top: 72,
    width: 1024,
    height: 576,
  }),
  addEventListener: on,
});
// Same free-round score and image sequence in both builds. A different
// MAAI_SEED exercises a different sequence without altering the shipped game.
let seed = Number(process.env.MAAI_SEED ?? 1604) >>> 0;
const math = Object.create(Math);
math.random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
const runtime = vm.createContext({
  Math: math,
  window: {
    addEventListener: on,
    localStorage: {
      getItem: (k) => store.get(k),
      setItem: (k, v) => store.set(k, v),
    },
  },
  document: {
    getElementById: (id) => (id === "bay" ? canvas : status),
    createElement: (type) => {
      assert.equal(type, "canvas");
      return createCanvas(1, 1);
    },
    addEventListener: on,
  },
  requestAnimationFrame: (cb) => (frame = cb),
});
const filename = process.argv.includes("--standalone")
  ? "MAAI.html"
  : "index.html";
const source = fs.readFileSync(filename, "utf8");
for (const [, file, inline] of source.matchAll(
  /<script(?: src="([^"?]+)(?:\?v=[a-z0-9]+)?")?>([\s\S]*?)<\/script>/g,
))
  vm.runInContext(file ? fs.readFileSync(file, "utf8") : inline, runtime, {
    filename: file || filename,
  });
const tick = (n = 1, delta = 50) => {
  for (let i = 0; i < n; i++) frame((time += delta));
};
const down = (code) => events.keydown({ code, preventDefault() {} });
const up = (code) => events.keyup({ code });
const key = (code) => {
  down(code);
  up(code);
  tick();
};
const touch = (x, y) =>
  events.pointerdown({
    button: 0,
    clientX: x * 2 + 34,
    clientY: y * 2 + 72,
    pointerId: 1,
    preventDefault() {},
  });
const lift = () => events.pointerup({ pointerId: 1 });
const label = (pattern) => assert.match(status.textContent, pattern);
const until = (pattern, n = 100) => {
  for (let i = 0; i < n && !pattern.test(status.textContent); i++) tick();
  label(pattern);
};
function shot(name) {
  if (process.env.MAAI_FRAMES)
    fs.writeFileSync(
      process.env.MAAI_FRAMES + "/" + name + ".png",
      canvas.toBuffer("image/png"),
    );
}
tick();
label(/Comenzar/);
shot("home");
if (process.argv.includes("--trail")) {
  garden();
  console.log(filename, "· La estela OK");
  return;
}
function aiLaboratory() {
  touch(282, 260);
  lift();
  label(/Ai hanmi.*Kamae/);
  shot("ai-hanmi");
  key("ArrowDown");
  label(/Ai hanmi.*Fotograma 37\..*agarre cruzado/);
  shot("ai-grip");
  key("ArrowDown");
  label(/Fotograma 58\..*elevar la mano/);
  shot("ai-entry");
  key("KeyG");
  key("KeyG");
  key("KeyV");
  key("KeyZ");
  label(/Perfil.*Manos.*Contacto/);
  shot("ai-detail");
  key("KeyG");
  key("ArrowDown");
  label(/Rastro.*Fotograma 75\./);
  shot("ai-track");
  key("KeyG");
  key("KeyZ");
  key("KeyZ");
  key("KeyV");
  key("KeyV");
  key("KeyV");
  key("KeyV");
  label(/Oblicua.*Fotograma 75\./);
  shot("ai-kuzushi");
  key("ArrowDown");
  label(/Fotograma 99\./);
  shot("ai-turn");
  key("ArrowDown");
  label(/Irimi II.*Fotograma 114\./);
  shot("ai-irimi");
  key("ArrowDown");
  label(/Control.*Fotograma 134\./);
  shot("ai-control");
  key("KeyV");
  key("KeyV");
  label(/Lateral.*Fotograma 134\./);
  shot("ai-lateral");
  key("KeyG");
  label(/Lateral.*Apoyos.*Fotograma 134\./);
  shot("ai-support");
  key("KeyL");
  shot("ai-support-left");
  key("KeyG");
  shot("ai-contact");
  key("KeyG");
  key("KeyG");
  key("ArrowDown");
  label(/Descenso.*Fotograma 151\./);
  shot("ai-descent");
  key("KeyV");
  key("KeyV");
  key("KeyG");
  touch(40, 197);
  lift();
  label(/izquierda.*Cenital.*Apoyos.*Fotograma 173\./);
  shot("ai-osae");
  key("KeyE");
  key("Enter");
  until(/Pulsa ↑/);
  shot("ai-trial");
  key("Escape");
  label(/Fotograma 173\./);
  key("Escape");
  label(/Laboratorio de Ikkyo · Ai hanmi/);
}
function laboratory() {
  touch(390, 260);
  lift();
  label(/Laboratorio de Katatedori.*Gyaku hanmi/);
  key("ArrowDown");
  label(/Fotograma 37\./);
  shot("ikkyo-grip");
  key("ArrowDown");
  key("ArrowDown");
  label(/Fotograma 75\./);
  shot("ikkyo");
  key("KeyZ");
  key("KeyG");
  key("KeyG");
  label(/Manos\. Contacto/);
  shot("ikkyo-detail");
  key("KeyG");
  shot("ikkyo-track");
  key("KeyG");
  key("KeyZ");
  key("KeyZ");
  key("KeyV");
  key("KeyV");
  key("KeyV");
  key("KeyG");
  key("KeyL");
  touch(40, 190);
  lift();
  label(/izquierda.*Cenital.*Apoyos.*Fotograma 173\./);
  shot("ikkyo-osae");
  key("KeyH");
  label(/Reproducir/);
  shot("ikkyo-help");
  key("Escape");
  key("KeyE");
  key("Space");
  until(/Pulsa ↑/);
  shot("ikkyo-trial");
  key("Escape");
  label(/Fotograma 173\./);
  key("Escape");
  label(/Laboratorio de Ikkyo/);
}
aiLaboratory();
laboratory();
if (process.argv.includes("--lab")) {
  console.log(filename, "· Ikkyo Omote OK");
  return;
}
touch(117, 221);
lift();
label(/chaqueta/);
key("ArrowRight");
label(/coincidir/);
key("Escape");
key("ArrowDown");
key("Enter");
label(/Sonido/);
shot("options");
key("Escape");
key("ArrowUp");
key("ArrowUp");
key("ArrowUp");
key("ArrowUp");
key("ArrowUp");
key("Enter");
label(/orilla/);
shot("chapters");
key("Enter");
label(/blanco/);
shot("start");
key("Space");
label(/lejos/);
shot("early");
touch(110, 269);
lift();
label(/Repetición/);
key("KeyR");
label(/lejos/);
key("Space");
until(/Mantén Espacio/);
tick(8);
shot("entry");
touch(390, 267);
tick(10);
shot("turn");
events.blur();
label(/Seguir/);
lift();
key("Enter");
label(/Vuelve/);
touch(390, 267);
until(/Suelta/);
tick(4);
shot("align");
lift();
tick(5);
label(/grulla/);
shot("lit");
key("KeyR");
label(/Repetición/);
key("KeyC");
label(/Puedes soltar/);
shot("focus");
touch(481, 269);
lift();
tick();
label(/Puedes soltar/);
key("ArrowLeft");
shot("review");
key("Space");
key("Escape");
label(/grulla/);
until(/Camina/);
touch(57, 266);
tick(15);
lift();
until(/Mantén pulsado Entrar/);
tick(8);
down("Space");
until(/Suelta/);
tick(4);
up("Space");
tick();
label(/grulla/);
until(/Camina/);
down("ArrowRight");
tick(7);
up("ArrowRight");
until(/Mantén Espacio/);
down("Space");
until(/Suelta/);
tick(3);
up("Space");
tick();
label(/grulla|encendido/);
until(/Camina/);
down("ArrowLeft");
tick(18);
up("ArrowLeft");
until(/Mantén Espacio/);
down("Space");
until(/Suelta/);
tick(3);
up("Space");
tick();
until(/Siguiente capítulo/);
shot("result");
assert(store.size);
key("Enter");
label(/Camina/);
shot("wind");
// For the last two chapters, determine when to enter and release from each
// figure's rendered hakama. No access to simulation state or guide timings.
function positions() {
  const rgba = canvas.getContext("2d").getImageData(0, 164, 512, 77).data;
  const sums = [0, 0],
    counts = [0, 0];
  for (let i = 0; i < rgba.length; i += 4) {
    const color = (rgba[i] << 16) + (rgba[i + 1] << 8) + rgba[i + 2];
    let who;
    if (color === 0x30304a || color === 0x504661) who = 0;
    else if (color === 0x20384b || color === 0x375464) who = 1;
    else continue;
    sums[who] += (i / 4) % 512;
    counts[who]++;
  }
  assert(counts[0] && counts[1], "Both figures must remain visible");
  return sums.map((x, i) => x / counts[i]);
}
function cross(direction, rhythm = "", endCue = /encendido|grulla/) {
  const keyName = direction === 1 ? "ArrowRight" : "ArrowLeft";
  if (rhythm === "surge") {
    until(/Tu pareja acelera/);
    shot("surge");
  }
  down(keyName);
  for (
    let i = 0;
    i < 35 &&
    /Camina|avanzar al aro|Pisa el aro|Ve al aro/.test(status.textContent);
    i++
  )
    tick();
  tick(3);
  up(keyName);
  if (rhythm === "brake") {
    until(/Tu pareja frena/);
    shot("brake");
  }
  for (let i = 0; i < 120; i++) {
    const [white, teal] = positions();
    if (Math.abs(teal - white) < 95) break;
    tick();
  }
  down("Space");
  tick(6);
  for (let i = 0; i < 30; i++) {
    const [white, teal] = positions();
    if ((white - teal) * direction > 59) break;
    tick();
  }
  up("Space");
  tick();
  label(endCue);
}
for (const n of [5, 6]) {
  for (let i = 0; i < n; i++) {
    until(/Camina/);
    if (n === 6 && i === 0) shot("moon");
    cross(i % 2 ? -1 : 1);
  }
  until(n === 5 ? /Siguiente capítulo/ : /Ver resultado/);
  if (n === 6) {
    tick(40, 100);
    shot("farewell");
  }
  key("Enter");
}
label(/Portada/);
shot("ending");
assert.equal(JSON.parse([...store.values()][0]).cleared, 3);
key("ArrowDown");
key("Enter");
label(/Dos aguas/);
shot("pair-intro");
key("Escape");
label(/Dos aguas/);
shot("pair-chapters");
key("Enter");
key("Enter");
label(/cuándo avanzar/);
shot("pair");
cross(1, "brake", /Pausa/);
key("KeyR");
touch(291, 17);
lift();
tick(4);
label(/Uke frena/);
shot("pair-review");
key("Escape");
until(/Espera fuera/);
// Deliberately step early once more. A repeated pause teaches how to vary it.
down("ArrowLeft");
tick(9);
up("ArrowLeft");
until(/Tu pareja frena/);
until(/momento de entrar/);
cross(-1, "", /Pausa repetida/);
shot("pair-repeat");
key("Space");
label(/Espera fuera/);
cross(-1, "surge", /Impulso/);
until(/cuándo avanzar/);
cross(1, "surge", /Impulso/);
until(/Pisa el aro/);
cross(-1, "brake", /Pausa/);
until(/Repetir/);
shot("pair-result");
const saved = JSON.parse([...store.values()][0]);
assert.equal(saved.cleared, 3);
assert(Number.isInteger(saved.duet));
key("ArrowUp");
label(/Portada/);
key("Enter");
touch(116, 158);
lift();
label(/Eres uke/);
shot("echo");
touch(430, 265);
tick(19);
lift();
label(/Contacto/);
shot("connect");
until(/rompió/);
shot("lost");
key("KeyR");
label(/Repetición/);
key("KeyC");
label(/Se abre la distancia/);
shot("echo-focus");
touch(482, 269);
lift();
tick();
label(/Se abre la distancia/);
key("Escape");
key("Space");
label(/Eres uke/);
down("ArrowRight");
tick(30);
up("ArrowRight");
label(/Falta espacio/);
key("Space");
touch(433, 265);
tick(19);
lift();
// React only to the same words and arrows available to the player.
for (let i = 0; i < 1000 && !/Cambiar de lado/.test(status.textContent); i++) {
  const text = status.textContent;
  assert.doesNotMatch(text, /Falta espacio|rompió/);
  if (text.includes("→")) {
    down("ArrowRight");
    tick(2);
    up("ArrowRight");
  } else if (text.includes("←")) {
    down("ArrowLeft");
    tick(2);
    up("ArrowLeft");
  } else tick(1, 80);
}
label(/Cambiar de lado/);
shot("echo-result");
key("Enter");
label(/←/);
key("Escape");
key("ArrowUp");
key("Enter");
touch(110, 180);
lift();
label(/La ola.*mantén Paso.*mantén Ukemi.*Aprender/);
tick(50);
shot("wave-demo");
key("Enter");
label(/Observa/);
shot("dojo");
key("Space");
label(/Antes del gesto/);
key("Space");
until(/La luz baja/);
tick(7);
shot("wave-cue");
touch(425, 265);
tick(12);
shot("wave-roll");
events.blur();
lift();
label(/Seguir/);
key("Enter");
label(/Mantén Espacio para seguir/);
touch(425, 265);
until(/Apoyo/);
label(/Suelta el botón/);
tick(3);
lift();
tick();
until(/Mae ukemi/);
key("KeyR");
key("KeyC");
label(/Vuelve el apoyo/);
shot("wave-review");
key("Escape");
until(/La luz baja. Mantén Ukemi.*→/);
tick(6);
down("ArrowRight");
down("Space");
tick(13);
shot("wave-back");
until(/Apoyo/);
tick(3);
up("Space");
up("ArrowRight");
until(/Ushiro ukemi/);
until(/Luz alta/);
key("Space");
label(/Bastaba un paso/);
key("Space");
until(/Luz alta/);
touch(202, 265);
until(/Paso corto/);
lift();
key("KeyR");
touch(481, 269);
lift();
tick();
label(/Un paso basta.*←/);
shot("wave-step-review");
key("Escape");
until(/Luz alta. Mantén Paso.*→/);
down("KeyD");
until(/Paso corto/);
up("KeyD");
for (const arrow of ["KeyD", "KeyA"]) {
  until(/La luz baja/);
  tick(4);
  down(arrow);
  down("Space");
  until(/Apoyo/);
  tick(3);
  up("Space");
  up(arrow);
  until(/Ushiro ukemi|Mae ukemi/);
}
until(/Ola libre/);
shot("wave-result");
assert.equal(JSON.parse([...store.values()][0]).school, 6);
key("Enter");
label(/Observa/);
shot("wave-free");
// Read the hand's gold chevron and the spark at the feet in the actual
// rendered frames. The free round is shuffled and gives no named hints.
function mark(color, x, y, w, h) {
  const rgba = canvas.getContext("2d").getImageData(x, y, w, h).data;
  for (let i = 0; i < rgba.length; i += 4) {
    if ((rgba[i] << 16) + (rgba[i + 1] << 8) + rgba[i + 2] === color)
      return [x + ((i / 4) % w), y + Math.floor(i / 4 / w)];
  }
}
function waitMark(...args) {
  for (let i = 0; i < 60; i++) {
    const m = mark(...args);
    if (m) return m;
    tick();
  }
  assert.fail("Missing visual cue: " + status.textContent);
}
for (let i = 0; i < 8; i++) {
  until(/Sigue el movimiento/);
  const [x, y] = waitMark(0xffec9f, 205, 158, 102, 40);
  if (y > 174) {
    tick(4);
    touch(x < 256 ? 80 : 425, 265);
    tick();
    label(/Mantén hasta recuperar/);
    waitMark(0xfffdbe, 40, 216, 432, 13);
    tick(3);
    lift();
    until(/Ushiro ukemi|Mae ukemi/);
  } else {
    touch(x < 256 ? 202 : 310, 265);
    until(/Paso corto/);
    lift();
  }
}
until(/Otra ronda/);
shot("wave-final");
const records = JSON.parse([...store.values()][0]);
assert.equal(records.free, 8);
assert.equal(records.cleared, 3);
assert.equal(records.duet, saved.duet);
assert.equal(records.school, 6);
key("Escape");
garden();
const after = JSON.parse([...store.values()][0]);
assert.deepEqual({ ...after, trail: null, opposite: null }, records);
const pixels = canvas.getContext("2d").getImageData(0, 0, 512, 288).data;
assert(new Set(new Uint32Array(pixels.buffer)).size > 500);
console.log(
  filename,
  "· Canvas, campaña, Dos aguas, El eco, La ola, Ola libre, La estela y Otra orilla OK",
);

function garden() {
  const tap = (x, y) => {
    touch(x, y);
    lift();
    tick();
  };
  tap(132, 200);
  label(/dos aros verdes/);
  shot("garden");
  // Use the keyboard to encounter uke head on and undo the last stretch.
  down("ArrowRight");
  until(/De frente/);
  up("ArrowRight");
  shot("garden-clash");
  tap(453, 265);
  key("KeyC");
  label(/Repetición.*costado/);
  key("Escape");
  key("KeyZ");
  label(/Avanza hacia/);
  key("Space");
  label(/dos aros verdes/);
  // A cancelled drag must pause and clear any autonomous walk.
  touch(250, 124);
  tick(3);
  events.pointercancel({ pointerId: 1 });
  tick();
  label(/Seguir/);
  key("Enter");
  tick(34);
  label(/Avanza hacia/);
  tap(455, 267);
  label(/dos aros verdes/);
  down("KeyD");
  down("ArrowUp");
  tick(15);
  up("ArrowUp");
  until(/Tenkan/);
  up("KeyD");
  tick(5);
  shot("garden-turn");
  until(/Lleva la luz/);
  down("ArrowRight");
  tick(2);
  up("ArrowRight");
  label(/contracorriente/);
  tap(67, 259);
  label(/Lleva la luz/);
  down("KeyA");
  until(/grulla/);
  up("KeyA");
  tick(7);
  shot("garden-bloom");
  key("KeyR");
  key("KeyC");
  label(/pie queda fijo/);
  shot("garden-focus");
  key("Escape");
  until(/Avanza hacia/);
  key("Escape");
  key("ArrowDown");
  key("ArrowDown");
  key("ArrowDown");
  key("Enter");
  label(/Toca el suelo/);
  shot("garden-book");
  key("ArrowRight");
  shot("garden-book2");
  key("Escape");
  key("Escape");
  // Choose sides by the visible course. Touch the bright flower using
  // rendered pixels rather than reading a target from the game object.
  const round = (courses, opposite = false) => {
    const labelName = opposite ? "return-" : "garden-";
    for (const [i, [x, y, count]] of courses.entries()) {
      label(opposite ? /sin pétalos/ : /Avanza hacia|Entra por un costado/);
      tap(x, y);
      until(/Lleva la luz/);
      for (let n = 0; n < count; n++) {
        shot(labelName + i + "-" + n);
        const flower = mark(0xfffde4, 124, 70, 270, 160);
        assert(
          flower,
          "Flower must be visible on course " + (i + 2) + ", target " + (n + 1),
        );
        tap(flower[0], flower[1] + 2);
        // Petals are visited in order. Wait for the next burst of gold.
        if (n + 1 === count) until(/grulla/);
        else {
          until(/Sigue la curva/);
          for (let j = 0; j < 52; j++) {
            const current = mark(0xfffde4, 124, 70, 270, 160);
            if (
              current &&
              Math.hypot(current[0] - flower[0], current[1] - flower[1]) > 20
            )
              break;
            tick();
          }
        }
      }
      tick(10);
      shot(labelName + "lit" + i);
      if (opposite) label(/La luz recorrió/);
      until(
        i === courses.length - 1
          ? opposite
            ? /Comparar curvas/
            : /Otra orilla/
          : opposite
            ? /sin pétalos/
            : /Entra por un costado/,
      );
    }
  };
  round([
    [260, 124, 1],
    [300, 141, 2],
    [289, 169, 2],
    [294, 166, 3],
  ]);
  shot("garden-result");
  assert.equal(JSON.parse([...store.values()][0]).trail, 5);
  key("Enter");
  label(/sin pétalos/);
  shot("garden-opposite");
  tap(262, 178);
  until(/Mismo costado/);
  shot("return-same");
  key("KeyZ");
  round(
    [
      [262, 124, 1],
      [252, 124, 1],
      [300, 161, 2],
      [285, 171, 2],
      [280, 174, 3],
    ],
    true,
  );
  shot("return-result");
  assert.equal(JSON.parse([...store.values()][0]).opposite, 5);
  key("Enter");
  label(/Recorrido 1 .*La luz recorrió/);
  tick(12);
  shot("compare1");
  tap(431, 192);
  label(/Recorrido 2/);
  key("ArrowRight");
  label(/Recorrido 3/);
  key("KeyC");
  shot("compare3");
  tap(81, 192);
  label(/Recorrido 2/);
  for (let i = 0; i < 3; i++) key("ArrowRight");
  label(/Recorrido 5/);
  tap(330, 269);
  shot("compare5");
  tap(426, 19);
  shot("compare5-focus");
  tap(34, 267);
  tick(10);
  key("ArrowRight");
  label(/Recorrido 1/);
  tap(28, 19);
  label(/Comparar curvas/);
  key("ArrowDown");
  label(/Cruzar de nuevo/);
  key("Enter");
  label(/sin pétalos/);
}
