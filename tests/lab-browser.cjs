"use strict";
// Optional smoke test with real Chromium, timing and pointer events.
// Supply MAAI_URL to test a running build, or serve only project assets
// from this Playwright context (no external requests).
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
async function exercise(browser, touch) {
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
      const file = url.slice(local.length);
      if (
        !url.startsWith(local) ||
        !/^((index|MAAI)\.html|src\/[a-z]+\.js)$/.test(file)
      )
        return route.abort();
      return route.fulfill({ path: path.resolve(__dirname, "..", file) });
    });
  const url =
    process.env.MAAI_URL || local + (touch ? "index.html" : "MAAI.html");
  await page.goto(url + (touch ? "#ikkyo" : ""));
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
          (touch ? "touch-" : "desktop-") + name + ".png",
        ),
      });
  };
  if (!touch) {
    await wait("Comenzar");
    await tap(400, 261);
  }
  await wait("Fotograma 0.");
  await hit("?", 492, 13);
  await wait("Un fotograma");
  await hit("Escape", 415, 250);
  await wait("Fotograma 0.");
  await tap(45, 86);
  await wait("Fotograma 37.");
  await capture("grip");
  await hit("ArrowRight", 152, 268);
  await wait("Fotograma 38.");
  await hit("ArrowLeft", 20, 268);
  await wait("Fotograma 37.");
  await tap(45, 191);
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
  await page
    .locator("#comment")
    .fill("Revisar el codo y el apoyo <sin formato>.");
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
  }
  await page.reload();
  if (!touch) {
    await wait("Comenzar");
    await key("ArrowUp");
    await key("Enter");
  }
  await wait("Fotograma 0.");
  await hit("n", 365, 268);
  await capture("reopen");
  assert(await page.locator("#notes").isVisible());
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
  await wait("Laboratorio de Ikkyo");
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
    await page.goto(url + "#ikkyo");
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
    await Promise.all([exercise(browser, false), exercise(browser, true)]);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
