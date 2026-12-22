"use strict";
// Optional smoke test with real Chromium, timing and pointer events.
// Supply MAAI_URL to test a running build, or serve only project assets
// from this Playwright context (no external requests).
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
async function exercise(browser, touch, ai) {
  const name = ai ? "Ai hanmi" : "Gyaku hanmi";
  const hash = ai ? "#ai-hanmi" : "#ikkyo";
  const other = ai ? "Gyaku hanmi" : "Ai hanmi";
  const page = await browser.newPage({
    viewport: touch
      ? { width: 844, height: 390 }
      : { width: 1280, height: 720 },
    hasTouch: touch,
    isMobile: touch,
    acceptDownloads: true,
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.setDefaultTimeout(10000);
  const local = "http://maai.test/";
  if (!process.env.MAAI_URL)
    await page.route("**/*", (route) => {
      const url = route.request().url();
      const file = url.slice(local.length).split("?")[0];
      if (
        !url.startsWith(local) ||
        !/^((index|MAAI)\.html|src\/[a-z]+\.js)$/.test(file)
      )
        return route.abort();
      return route.fulfill({ path: path.resolve(__dirname, "..", file) });
    });
  const url =
    process.env.MAAI_URL || local + (touch ? "index.html" : "MAAI.html");
  await page.goto(url + (touch ? hash : ""));
  const label = () => page.locator("#status").textContent();
  const wait = async (phrase) => {
    try {
      await page.waitForFunction(
        (phrase) =>
          document.querySelector("#status").textContent.includes(phrase),
        phrase,
      );
    } catch (e) {
      throw new Error(
        JSON.stringify({ wanted: phrase, seen: await label(), errors }),
        { cause: e },
      );
    }
  };
  const rect = await page.locator("#bay").boundingBox();
  const point = (x, y) => [
    rect.x + (x * rect.width) / 512,
    rect.y + (y * rect.height) / 288,
  ];
  const tap = (x, y) =>
    touch
      ? page.touchscreen.tap(...point(x, y))
      : page.mouse.click(...point(x, y));
  const key = (k) => page.keyboard.press(k);
  const hit = (k, x, y) => (touch ? tap(x, y) : key(k));
  const capture = async (name) => {
    if (process.env.MAAI_FRAMES)
      await page.screenshot({
        path: path.join(
          process.env.MAAI_FRAMES,
          (ai ? "ai-" : "") + (touch ? "touch-" : "desktop-") + name + ".png",
        ),
      });
  };
  if (!touch) {
    await wait("Comenzar");
    await key("ArrowUp");
    if (ai) await key("ArrowUp");
    await wait(name);
    await key("Enter");
  }
  await wait("Fotograma 0.");
  await wait(name);
  assert.equal(new URL(page.url()).hash, hash);
  await hit("?", 492, 13);
  await wait("Un fotograma");
  await hit("Escape", 415, 250);
  await wait("Fotograma 0.");
  await tap(45, 86);
  await wait("Fotograma 37.");
  await capture("grip");
  if (ai) {
    await wait("agarre cruzado");
    await tap(45, 96);
    await wait("elevar la mano");
    await wait("Fotograma 58.");
    assert.equal(new URL(page.url()).hash, "#ai-hanmi/F058");
    await page.reload();
    await wait("Fotograma 58.");
    await capture("entry");
    await tap(45, 113);
    await wait("mano libre");
    await wait("Fotograma 75.");
    await capture("kuzushi");
    await page.goto(url + "#ai-hanmi/F099");
    await wait("Fotograma 99.");
    await hit("ArrowDown", 45, 147);
    await wait("Irimi II");
    await wait("Fotograma 114.");
    await capture("irimi");
    await hit("ArrowDown", 45, 164);
    await wait("Fotograma 134.");
    await wait("erguido");
    await capture("control");
    assert.equal(new URL(page.url()).hash, "#ai-hanmi/F134");
    await hit("v", 285, 14);
    await hit("v", 285, 14);
    await wait("Lateral");
    const link = url + "#ai-hanmi/F134/lateral";
    assert.equal(page.url(), link);
    await page.reload();
    await wait("Fotograma 134.");
    await wait("Lateral");
    await capture("lateral");
    await hit("g", 440, 14);
    await wait("Apoyos");
    await capture("support");
    await hit("l", 215, 14);
    await wait("izquierda");
    await capture("support-left");
    await hit("l", 215, 14);
    await hit("g", 440, 14);
    await wait("Contacto");
    await capture("control-contact");
    await hit("g", 440, 14);
    await hit("g", 440, 14);
    await hit("ArrowDown", 45, 181);
    await wait("Fotograma 151.");
    await capture("descent");
    await page.goto(url + "#ai-hanmi/F134");
    await wait("Fotograma 134.");
    await wait("Oblicua");
    await page.goto(link);
    await wait("Lateral");
    await page.goto(url + "#ai-hanmi/F114");
    await wait("Fotograma 114.");
    await wait("Oblicua");
    await tap(45, 80);
  }
  await hit("ArrowRight", 152, 268);
  await wait("Fotograma 38.");
  await hit("ArrowLeft", 20, 268);
  await wait("Fotograma 37.");
  await tap(45, ai ? 198 : 191);
  await wait("Fotograma 173.");
  await capture("pin");
  await hit("l", 215, 14);
  await wait("izquierda");
  await hit("v", 285, 14);
  await wait("Perfil");
  await hit("g", 440, 14);
  await wait("Apoyos");
  await hit("g", 440, 14);
  await wait("Contacto");
  await hit("z", 366, 14);
  await wait("Manos");
  await capture("detail");
  if (!touch) {
    await page.mouse.move(...point(300, 120));
    await page.mouse.down();
    await page.mouse.move(...point(368, 61), { steps: 5 });
    await page.mouse.up();
    await wait("Libre");
    await wait("Fotograma 173.");
    await page.mouse.move(...point(20, 247));
    await page.mouse.down();
    await page.mouse.move(...point(127, 247));
    await page.mouse.up();
    await wait("Fotograma 75.");
  }
  const ref = await label();
  await hit("n", 365, 268);
  assert((await page.locator("#notes-title").textContent()).includes(name));
  await page
    .locator("#comment")
    .fill("Revisar el codo y el apoyo <sin formato>.");
  if (ai) {
    const original = page.url();
    await page.goto(url + "#ikkyo");
    await page.waitForURL(original);
    assert.match(
      await page.locator("#comment").inputValue(),
      /Revisar el codo/,
    );
    assert.equal(await label(), ref);
  }
  await page.locator("#save-note").click();
  assert.match(await page.locator("#note-result").textContent(), /Guardado/);
  const refText = await page.locator("#note-frame").textContent();
  await capture("note");
  if (!touch) {
    const pending = page.waitForEvent("download");
    await page.locator("#export-notes").click();
    const download = await pending;
    const exported = fs.readFileSync(await download.path(), "utf8");
    assert(exported.includes(refText) && exported.includes("<sin formato>"));
    assert(exported.includes(name) && !exported.includes(other));
    assert.equal(
      download.suggestedFilename(),
      ai ? "MAAI-ikkyo-ai-hanmi.txt" : "MAAI-ikkyo-revision.txt",
    );
  }

  // Visit the other lab without reloading. The note list, download,
  // focus and selection must all belong to the newly opened lab.
  await page.locator("#close-notes").click();
  await hit("Escape", 16, 13);
  await wait("Laboratorio de Ikkyo · " + name);
  assert.equal(new URL(page.url()).hash, "");
  await tap(ai ? 400 : 282, 261);
  await wait(other);
  await wait("Fotograma 0.");
  await hit("n", 365, 268);
  assert.equal(await page.locator("#note-list li").count(), 0);
  assert(await page.locator("#export-notes").isDisabled());
  await page.locator("#comment").fill("Nota de " + other);
  await page.locator("#save-note").click();
  await page.locator("#close-notes").click();
  await page.goto(url + hash);
  await wait(name);
  await wait("Fotograma 0.");
  await page.reload();
  await wait(name);
  await wait("Fotograma 0.");
  await hit("n", 365, 268);
  await capture("reopen");
  assert(await page.locator("#notes").isVisible());
  assert.equal(await page.locator("#note-list li").count(), 1);
  assert(!(await page.locator("#note-list").textContent()).includes(other));
  await page.locator("#note-list button").first().click();
  assert.equal(await label(), ref);
  await hit("n", 365, 268);
  assert.match(await page.locator("#comment").inputValue(), /Revisar el codo/);
  const remove = page.getByRole("button", { name: "Borrar" });
  page.once("dialog", (dialog) => dialog.dismiss());
  await remove.click();
  assert.equal(await remove.count(), 1);
  page.once("dialog", (dialog) => dialog.accept());
  await remove.click();
  await page.waitForFunction(
    () => document.querySelector("#export-notes").disabled,
  );
  assert.equal(await remove.count(), 0);
  assert.equal(await page.locator("#comment").inputValue(), "");
  await page.locator("#close-notes").click();
  await hit("e", 458, 268);
  await wait("Aprende la secuencia");
  await wait("General");
  await hit("Enter", 62, 268);
  await wait("Pulsa ↑");
  await hit("ArrowDown", 169, 268);
  await wait("Tocaba ↑");
  for (let pass = 0; pass < 2; pass++) {
    await hit("Enter", 62, 268);
    for (const [frame, k, x] of [
      [37, "ArrowUp", 42],
      [64, "ArrowRight", 111],
      [108, "ArrowDown", 180],
      [151, "Space", 249],
    ]) {
      await wait("Fotograma " + frame + ".");
      if (frame === 37) await capture("trial" + pass);
      if (ai && pass === 0 && frame === 108) await wait("Irimi II · Pulsa ↓");
      if (pass === 1) assert.match(await label(), /Qué movimiento/);
      await hit(k, x, 268);
    }
    await wait(pass === 0 ? "Secuencia completada" : "Ya puedes probar");
  }
  await hit("Enter", 62, 268);
  await hit("1", 58, 268);
  await wait("Aún no había");
  await hit("Enter", 62, 268);
  await wait("Pasó el momento de entrar");
  await hit("Enter", 62, 268);
  // Read the same progress bar the player sees, near the middle of the grip.
  await page.waitForFunction(
    () =>
      document
        .querySelector("#bay")
        .getContext("2d")
        .getImageData(64, 247, 1, 1).data[0] === 255,
  );
  await hit("1", 58, 268);
  await wait("Ikkyo ejecutado");
  assert.match(await label(), /Entrada en F0(3[3-9]|4[0-2])\./);
  await capture("complete");
  await hit("Escape", 459, 268);
  assert.equal(await label(), ref);
  await hit("Escape", 16, 13);
  await wait("Laboratorio de Ikkyo · " + name);
  await tap(ai ? 400 : 282, 261);
  await wait(other);
  await hit("n", 365, 268);
  assert.equal(
    await page.locator("#note-list p").textContent(),
    "Nota de " + other,
  );
  await page.locator("#close-notes").click();
  await hit("Escape", 16, 13);
  assert.equal(
    await page.evaluate(() => localStorage.getItem("maai.sea.1")),
    null,
  );
  if (!touch) {
    // Browsers can deny persistent storage to local files. Comments
    // should remain reviewable and exportable for the current session.
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("Storage off", "SecurityError");
        },
      });
    });
    await page.goto(url + hash);
    await page.reload();
    await wait("Fotograma 0.");
    await key("n");
    await page.locator("#save-note").click();
    assert.match(await page.locator("#note-result").textContent(), /Escribe/);
    await page.locator("#comment").fill("Nota temporal");
    await page.locator("#save-note").click();
    assert.match(
      await page.locator("#note-result").textContent(),
      /Solo en esta sesión/,
    );
    await key("Escape");
    await page.locator("#notes").waitFor({ state: "hidden" });
    await key("Escape");
    await tap(ai ? 400 : 282, 261);
    await wait(other);
    await key("n");
    assert.equal(await page.locator("#note-list li").count(), 0);
    await page.locator("#close-notes").click();
    await key("Escape");
    await tap(ai ? 282 : 400, 261);
    await wait(name);
    await key("ArrowDown");
    await wait("Fotograma 37.");
    await key("n");
    assert.equal(
      await page.locator("#note-list p").textContent(),
      "Nota temporal",
    );
    assert(await page.locator("#export-notes").isEnabled());
  }
  assert.deepEqual(errors, []);
  console.log(
    name,
    touch ? "Touch" : "Keyboard",
    "· review, note, seek, both rehearsal passes, timing and exit OK",
  );
  await page.close();
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
  });
  try {
    for (const ai of [true, false])
      await Promise.all([
        exercise(browser, false, ai),
        exercise(browser, true, ai),
      ]);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
