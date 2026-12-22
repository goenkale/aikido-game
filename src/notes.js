"use strict";
Maai.notes = (() => {
  // The instructor's comments are private to this browser. Individual
  // entries restore a camera and frame, never a gameplay or trial state.
  const cache = new Map();
  function load(storage, key, views) {
    try {
      const data = JSON.parse(storage.getItem(key));
      if (Array.isArray(data))
        return data.filter(
          (e) =>
            e &&
            typeof e.text === "string" &&
            typeof e.reference === "string" &&
            typeof e.mirror === "boolean" &&
            [
              ["frame", 0, Maai.ikkyo.last],
              ["yaw", 0, 359],
              ["pitch", 5, 90],
              ["view", -1, views.length - 1],
              ["zoom", 0, Maai.study.zooms.length - 1],
              ["guide", 0, Maai.study.guides.length - 1],
            ].every(
              ([k, lo, hi]) =>
                Number.isInteger(e[k]) && e[k] >= lo && e[k] <= hi,
            ),
        );
    } catch {}
    return [];
  }
  function open(dialog, s, storage, redraw) {
    const key = s.ai ? "maai.ikkyo.ai.notes.1" : "maai.ikkyo.notes.1";
    let entries = cache.get(key) ?? load(storage, key, s.views);
    cache.set(key, entries);
    const el = (name) => document.getElementById(name);
    const { frame, mirror, yaw, pitch, view, zoom, guide, reference } = s;
    const field = el("comment"),
      result = el("note-result");
    const list = el("note-list"),
      save = el("save-note");
    // The instructor can still edit an earlier note if the same frame
    // has acquired a new phase name or camera label.
    const matches = (e) =>
      e.reference === reference ||
      (s.ai &&
        e.frame === frame &&
        e.mirror === mirror &&
        e.yaw === yaw &&
        e.pitch === pitch &&
        e.zoom === zoom &&
        e.guide === guide);
    const index = entries.findIndex(matches);
    el("notes-title").textContent = "Ikkyo Omote · " + s.hanmi;
    el("note-frame").textContent = reference;
    result.textContent = "";
    save.textContent = index < 0 ? "Guardar nota" : "Actualizar nota";
    field.value = entries[index]?.text ?? "";
    function persist() {
      cache.set(key, entries);
      try {
        storage.setItem(key, JSON.stringify(entries));
        result.textContent = "Guardado en este navegador.";
      } catch {
        result.textContent =
          "Solo en esta sesión. Descarga las notas antes de salir.";
      }
    }
    function refresh() {
      list.replaceChildren();
      el("export-notes").disabled = !entries.length;
      for (const entry of entries) {
        const li = document.createElement("li"),
          go = document.createElement("button"),
          note = document.createElement("p");
        go.textContent = "Ver " + entry.reference;
        go.onclick = () => {
          Object.assign(s, {
            mirror: entry.mirror,
            zoom: entry.zoom,
            guide: entry.guide,
          });
          s.seek(entry.frame);
          s.restoreCamera(entry);
          dialog.close();
          redraw();
        };
        note.textContent = entry.text;
        const row = document.createElement("div"),
          remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Borrar";
        remove.onclick = () => {
          if (!window.confirm("¿Borrar la nota de " + entry.reference + "?"))
            return;
          entries = entries.filter((item) => item !== entry);
          if (matches(entry)) {
            field.value = "";
            save.textContent = "Guardar nota";
          }
          persist();
          refresh();
        };
        row.append(go, remove);
        li.append(row, note);
        list.append(li);
      }
    }
    save.onclick = () => {
      const text = field.value.trim();
      if (!text) {
        result.textContent = "Escribe tu observación antes de guardar.";
        field.focus();
        return;
      }
      const item = {
        frame,
        mirror,
        yaw,
        pitch,
        view,
        zoom,
        guide,
        reference,
        text,
      };
      const current = entries.findIndex(matches);
      if (current < 0) entries.push(item);
      else entries[current] = item;
      entries.sort((a, b) => a.frame - b.frame);
      save.textContent = "Actualizar nota";
      persist();
      refresh();
    };
    el("export-notes").onclick = () => {
      const header =
        "MAAI · Katatedori Ikkyo Omote · " + s.hanmi + " · 30 fps\n\n";
      const file = new Blob(
        [header + entries.map((e) => e.reference + "\n" + e.text).join("\n\n")],
        { type: "text/plain;charset=utf-8" },
      );
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = s.ai
        ? "MAAI-ikkyo-ai-hanmi.txt"
        : "MAAI-ikkyo-revision.txt";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    };
    el("close-notes").onclick = () => dialog.close();
    refresh();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  return { open };
})();
