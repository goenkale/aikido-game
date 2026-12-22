"use strict";
Maai.game = (() => {
  const { Tide, chapters, duet } = Maai.tide;
  const SAVE = "maai.sea.1";
  const pages = [
    {
      head: "Ma-ai",
      sub: "La distancia cambia",
      body: [
        "Llevas la chaqueta blanca y el lazo rojo.",
        "Camina hasta el aro de luz y mira a tu pareja.",
        "Acércate y el encuentro llegará antes.",
        "Retrocede y tendrás algo más de tiempo.",
      ],
      tip: "Usa ← y → o las teclas A y D para caminar.",
    },
    {
      head: "Irimi",
      sub: "Tomar la iniciativa",
      body: [
        "Entra hacia el lugar donde vais a coincidir.",
        "Si aún estás lejos, las manos no se encuentran.",
        "Si esperas de más, falta sitio para girar.",
        "Hay varias formas de entrar en Aikido.",
      ],
      tip: "Cerca de tu pareja, mantén pulsado Espacio.",
    },
    {
      head: "Tenkan",
      sub: "Girar con la pareja",
      body: [
        "Mientras mantienes la entrada, observa el giro.",
        "Suelta cuando ambos miréis al mismo lado.",
        "Si tu pareja acelera, el giro será más breve.",
        "El juego representa una variante del pivote.",
      ],
      tip: "Mira los hombros y la dirección de las manos.",
    },
    {
      head: "Zanshin",
      sub: "Seguir presente",
      body: [
        "Un farol se enciende por cada encuentro.",
        "Al separaros, prepara el siguiente desde el",
        "otro extremo del muelle. Tu pareja puede",
        "cambiar de ritmo o detenerse un instante.",
      ],
      tip: "Una grulla premia un encuentro muy preciso.",
    },
    {
      head: "Uke y tori",
      sub: "La práctica compartida",
      body: [
        "Uke inicia el acercamiento. Tú respondes como",
        "tori en los tres capítulos de la bahía.",
        "En El eco los papeles se invierten.",
        "En el dojo practicamos desde ambos lados.",
      ],
      tip: "El juego no sustituye la práctica supervisada.",
    },
    {
      head: "El eco",
      sub: "Práctica de uke",
      body: [
        "Tú inicias el encuentro. Mantén la luz entre",
        "las manos dando pasos cortos con tu pareja.",
        "Si te acercas demasiado, cede espacio.",
        "Si se aleja, acompaña su desplazamiento.",
      ],
      tip: "Cinco tramos. Usa solo las flechas para moverte.",
    },
    {
      head: "Ukemi",
      sub: "Recibir y volver a estar presente",
      body: [
        "En La ola juegas como uke. Sigue la luz.",
        "Si queda alta, basta con dar un paso.",
        "Si baja, mantén la flecha y Espacio.",
        "Suelta Espacio al volver a apoyar los pies.",
      ],
      tip: "La luz es una pista del juego. Practica en el dojo.",
    },
    {
      head: "Mae y ushiro",
      sub: "La dirección depende de tu postura",
      body: [
        "Mae va hacia delante. Tras la rodada",
        "vuelves a mirar a tu pareja desde el otro lado.",
        "Ushiro va hacia atrás. Te incorporas",
        "en el mismo lado del tatami.",
      ],
      tip: "Estas escenas no son una guía para aprender a caer.",
    },
    {
      head: "La estela",
      sub: "El tiempo avanza con tus pasos",
      body: [
        "Toca el suelo o usa las cuatro flechas.",
        "La línea azul indica por dónde viene uke.",
        "Avanza en diagonal hacia uno de sus costados.",
        "Al encontrarte con tu pareja giras sobre un pie.",
      ],
      tip: "Z deshace unos pasos. Espacio reinicia el recorrido.",
    },
    {
      head: "Un arco común",
      sub: "Una luz entre dos personas",
      body: [
        "Tras el giro diriges la luz entre los dos.",
        "Acércala a la flor dorada. La flecha indica",
        "el rumbo. Para cambiarlo, toma una curva.",
        "Prueba el otro costado para acortar el camino.",
      ],
      tip: "Los aros son pistas del juego. En el dojo hay más entradas.",
    },
  ];
  function progress() {
    return {
      cleared: 0,
      cranes: [0, 0, 0],
      chains: [0, 0, 0],
      echo: 0,
      duet: null,
      school: null,
      free: null,
      trail: null,
      opposite: null,
      mirror: false,
      sound: true,
      guide: true,
      slow: false,
      calm: false,
    };
  }
  function load(storage) {
    let data = progress();
    try {
      const raw = JSON.parse(storage.getItem(SAVE));
      if (!raw) return data;
      if (
        Number.isInteger(raw.echo) &&
        raw.echo >= 0 &&
        raw.echo <= Maai.echo.paths.length
      )
        data.echo = raw.echo;
      if (
        Number.isInteger(raw.duet) &&
        raw.duet >= 0 &&
        raw.duet <= duet.steps.length
      )
        data.duet = raw.duet;
      for (const [k, limit] of [
        ["school", 6],
        ["free", 8],
        ["trail", Maai.trail?.paths.length ?? 5],
        ["opposite", Maai.trail?.paths.length ?? 5],
      ])
        if (Number.isInteger(raw[k]) && raw[k] >= 0 && raw[k] <= limit)
          data[k] = raw[k];
      for (let k of ["sound", "guide", "slow", "calm", "mirror"])
        if (typeof raw[k] === "boolean") data[k] = raw[k];
      if (
        Number.isInteger(raw.cleared) &&
        raw.cleared >= 0 &&
        raw.cleared <= chapters.length
      )
        data.cleared = raw.cleared;
      for (let k of ["cranes", "chains"])
        for (let i = 0; i < chapters.length; i++) {
          let v = raw[k]?.[i];
          if (Number.isInteger(v) && v >= 0 && v <= chapters[i].steps.length)
            data[k][i] = v;
        }
    } catch {}
    return data;
  }
  class Game {
    constructor(storage, audio = () => {}) {
      this.storage = storage;
      this.play = audio;
      this.data = load(storage);
      this.screen = "home";
      this.previous = "home";
      this.selected = 0;
      this.clock = 0;
      this.wind = 0;
      this.level = null;
      this.recording = new Maai.replay.Recorder();
      this.page = 0;
      this.controls = new Map();
      this.hover = "";
      this.writable = !!storage;
    }
    save() {
      try {
        this.storage.setItem(SAVE, JSON.stringify(this.data));
        this.writable = true;
      } catch {
        this.writable = false;
      }
    }
    sound(event) {
      if (this.data.sound) this.play(event, this.level?.done || 0);
    }
    get items() {
      const d = this.data;
      switch (this.screen) {
        case "home":
          return [
            [
              "start",
              d.cleared === 0
                ? "Comenzar"
                : d.cleared === chapters.length
                  ? "Jugar de nuevo"
                  : "Continuar",
              "play",
            ],
            ["chapters", "Capítulos", "gate"],
            ["echo", "El eco · Uke", "crane"],
            ["wave", "La ola · Ukemi", "wave"],
            ["trail", "La estela", "lotus"],
            ["book", "Cuaderno", "book"],
            ["options", "Ajustes", "gear"],
            ["ai-hanmi", "Laboratorio de Ikkyo · Ai hanmi", "lotus"],
            ["ikkyo", "Laboratorio de Ikkyo · Gyaku hanmi", "lotus"],
          ];
        case "wave":
          return [
            ["school", "Aprender", "play"],
            [
              "free",
              "Ola libre",
              d.school === null ? "lock" : "wave",
              d.school === null,
            ],
            ["back", "Volver", "back"],
          ];
        case "chapters":
          return [
            ...chapters.map((c, i) => [
              "chapter" + i,
              c.name,
              i > d.cleared ? "lock" : "play",
              i > d.cleared,
            ]),
            ...(d.cleared === chapters.length
              ? [["duet", duet.name, "crane"]]
              : []),
            ["back", "Volver", "back"],
          ];
        case "duet":
          return [
            ["pair", "Empezar", "play"],
            ["back", "Capítulos", "back"],
          ];
        case "paused":
          return [
            ["resume", "Seguir", "play"],
            ...(this.canReview ? [["watch", "Ver jugada", "play"]] : []),
            [
              "retry",
              this.level.isUke || this.level.duet || this.level.trail
                ? "Reiniciar práctica"
                : "Reiniciar capítulo",
            ],
            ["book", "Cuaderno", "book"],
            ["options", "Ajustes", "gear"],
            ["home", "Portada", "back"],
          ];
        case "options":
          return [
            ["sound", "Sonido", d.sound ? "Sí" : "No"],
            ["guide", "Ayuda visual", d.guide ? "Sí" : "No"],
            ["slow", "Ritmo", d.slow ? "Lento" : "Normal"],
            ["calm", "Movimiento", d.calm ? "Reducido" : "Normal"],
            ["back", "Volver", "back"],
          ];
        case "book":
          return [
            ["prev", "Anterior", "left"],
            ["next", "Siguiente", "right"],
            ["back", "Volver", "back"],
          ];
        case "farewell":
          return [["summary", "Ver resultado"]];
        case "result":
          if (this.level.trail)
            return [
              ...(this.level.previous
                ? [["compare", "Comparar curvas", "lotus"]]
                : []),
              [
                "other",
                this.level.previous ? "Cruzar de nuevo" : "Otra orilla",
                this.level.previous ? "play" : "lotus",
              ],
              ["retry", "Repetir", "play"],
              ["home", "Portada", "back"],
            ];
          if (this.level.wave)
            return [
              ["free", this.level.free ? "Otra ronda" : "Ola libre", "wave"],
              ["other", "Cambiar de lado", "play"],
              ["home", "Portada", "back"],
            ];
          if (this.level.duet)
            return [
              ["retry", "Repetir", "play"],
              ["chapters", "Capítulos", "gate"],
              ["home", "Portada", "back"],
            ];
          if (this.level.isUke)
            return [
              ["echo", "Cambiar de lado", "play"],
              ["retry", "Repetir"],
              ["home", "Portada", "back"],
            ];
          return [
            [
              this.level.index < chapters.length - 1 ? "continue" : "home",
              this.level.index < chapters.length - 1
                ? "Siguiente capítulo"
                : "Portada",
              "play",
            ],
            ...(this.level.index === chapters.length - 1
              ? [
                  [
                    "duet",
                    d.duet === null ? "Nuevo · Dos aguas" : duet.name,
                    "crane",
                  ],
                  ["retry", "Repetir"],
                ]
              : [
                  ["retry", "Repetir"],
                  ["chapters", "Capítulos", "gate"],
                ]),
          ];
        case "curves":
        case "review":
          return [
            ["toggle", "Pausa o reproducción"],
            ["back", "Volver"],
          ];
        default:
          return [];
      }
    }
    go(screen, selected = 0) {
      if (this.screen === "play" && this.level?.wave) this.level.pending = 0;
      if (this.screen === "play" && this.level?.trail)
        this.level.destination = null;
      if (screen === "home") this.level = null;
      this.controls.clear();
      this.hover = "";
      this.screen = screen;
      this.selected = selected;
    }
    start(index) {
      if (index === "duet") {
        if (this.data.cleared !== chapters.length) return;
      } else if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= chapters.length ||
        index > this.data.cleared
      )
        return;
      this.level = new Tide(index, this.data);
      this.newRecording();
      this.go("play");
      this.sound("bell");
    }
    echo(side = this.data.mirror ? -1 : 1) {
      this.level = new Maai.echo.Echo(this.data, side);
      this.newRecording();
      this.go("play");
      this.sound("bell");
    }
    trail(mirror = false, previous = null) {
      this.level = new Maai.trail.Trail(this.data, mirror, previous);
      this.newRecording();
      this.go("play");
      this.sound("bell");
    }
    wave(free = false, side = 1, steps = null) {
      if (free && this.data.school === null) return;
      this.level = new Maai.wave.Wave(this.data, free, side);
      if (steps) {
        this.level.steps = steps;
        this.level.begin();
      }
      this.demo = null;
      this.newRecording();
      this.go("play");
      this.sound("bell");
    }
    resetDemo() {
      this.demo = new Maai.wave.Wave({ guide: true });
      this.demo.steps = Maai.wave.SCHOOL.slice(0, 3);
    }
    demonstrate(dt) {
      const g = this.demo;
      while (dt > 1e-9) {
        const step = Math.min(1 / 120, dt);
        if (g.ready && g.lower && g.lead >= 0.68) g.press(g.flow);
        if (g.phase === "roll" && g.roll >= 0.9) g.release();
        g.tick(step, g.ready ? g.flow : 0);
        dt -= step;
      }
      g.events.length = 0;
      if (g.finished) this.resetDemo();
    }
    newRecording() {
      this.recording = new Maai.replay.Recorder();
      this.recording.record(this.level, 0);
    }
    get canReview() {
      return !!this.recording.last;
    }
    get reviewing() {
      return this.screen === "review" || this.screen === "curves";
    }
    choose(step) {
      const rows = this.items;
      if (!rows.length) return;
      do {
        this.selected = (this.selected + step + rows.length) % rows.length;
      } while (rows[this.selected][3]);
      this.sound("move");
    }
    get axis() {
      const keys = [...this.controls.values()];
      return Number(keys.includes("right")) - Number(keys.includes("left"));
    }
    get vertical() {
      const keys = [...this.controls.values()];
      return Number(keys.includes("down")) - Number(keys.includes("up"));
    }
    get holding() {
      return [...this.controls.values()].includes("action");
    }
    down(key, id) {
      if (this.screen !== "play" || this.controls.has(key)) return;
      if (this.level.trail && id === "action")
        return this.activate("resetWalk");
      const held = this.holding;
      const combined = id === "roll-left" ? -1 : id === "roll-right" ? 1 : 0;
      if (combined) id = "action";
      this.controls.set(key, id);
      if (id === "action" && !held) {
        this.level.press(combined || this.axis);
        this.recording.record(this.level, 0);
      }
    }
    up(key) {
      const action = this.controls.get(key) === "action";
      this.controls.delete(key);
      if (this.screen === "play" && action && !this.holding) {
        this.level.release();
        this.recording.record(this.level, 0);
      }
    }
    pause() {
      if (this.screen === "lab") this.study.running = false;
      if (this.screen === "play") {
        this.go("paused");
        this.sound("move");
      }
    }
    activate(id) {
      const d = this.data,
        g = this.level;
      if (!id) return;
      if ((id === "ai-hanmi" || id === "ikkyo") && this.screen === "home") {
        this.study = new Maai.study.Study(d.slow, id === "ai-hanmi", d.calm);
        this.go("lab");
        this.sound("select");
        return;
      }
      if (this.screen === "lab" && id !== "sound") {
        if (id === "back" && !this.study.help) {
          if (this.study.trial) this.study.activate("trial");
          else {
            const lab = this.study.id;
            this.study = null;
            this.go("home");
            this.selected = this.items.findIndex(([key]) => key === lab);
          }
        } else this.study.activate(id);
        return;
      }
      if (this.screen === "farewell" && (id === "summary" || id === "back")) {
        this.go("result");
        return;
      }
      if (id === "pause") return this.pause();
      if (
        this.screen === "play" &&
        g.trail &&
        (id === "undo" || id === "resetWalk")
      ) {
        this.controls.clear();
        if (id === "undo") g.undo();
        else g.press();
        return;
      }
      if (
        id === "compare" &&
        this.screen === "result" &&
        g?.trail &&
        g.previous &&
        g.finished
      ) {
        this.review = new Maai.trail.Comparison(g, d.calm);
        this.origin = [this.screen, this.selected];
        this.go("curves");
        this.sound("select");
        return;
      }
      if (
        id === "watch" &&
        this.canReview &&
        ["play", "paused", "result"].includes(this.screen)
      ) {
        this.review = new Maai.replay.Replay(this.recording.last);
        this.origin = [this.screen, this.selected];
        this.go("review");
        this.sound("select");
        return;
      }
      if (this.reviewing) {
        if (id === "back" || id === "watch") {
          this.go(...this.origin);
          this.review = null;
        } else if (id === "toggle") this.review.toggle();
        else if (id === "focus") this.review.jump();
        else if (id === "left" || id === "right")
          this.review.step(id === "left" ? -1 : 1);
        else if (id === "sound") {
          d.sound = !d.sound;
          this.save();
          this.play(d.sound ? "unmute" : "mute");
        }
        return;
      }
      if (id === "back") {
        if (this.screen === "play") return this.pause();
        if (this.screen === "paused") return this.activate("resume");
        if (this.screen === "home") return;
        if (this.screen === "wave") {
          this.demo = null;
          this.go("home", 3);
          return;
        }
        if (this.screen === "duet") return this.activate("chapters");
        if (["book", "options"].includes(this.screen))
          this.go(this.previous, this.lastSelection);
        else this.go("home");
      } else if (["slow", "calm", "sound", "guide"].includes(id)) {
        d[id] = !d[id];
        this.save();
        if (g) {
          g.slow = d.slow;
          g.guide = d.guide;
          if (!g.guide) g.waitForFeet = false;
        }
        if (id === "sound") this.play(d.sound ? "unmute" : "mute");
      } else if (id === "trail") return this.trail();
      else if (id === "other" && g?.trail && g.finished)
        return this.trail(!g.mirror, g.traces);
      else if (id === "echo") return this.echo();
      else if (id === "wave") {
        this.resetDemo();
        this.go("wave");
      } else if (id === "school") return this.wave();
      else if (id === "free")
        return this.wave(true, g?.wave ? -g.startSide : 1);
      else if (id === "other" && g?.wave)
        return this.wave(g.free, -g.startSide, g.steps);
      else if (id === "duet" && d.cleared === chapters.length) this.go("duet");
      else if (id === "pair" && this.screen === "duet")
        return this.start("duet");
      else if (id === "start") return this.start(d.cleared % chapters.length);
      else if (id === "chapters") this.go("chapters", d.cleared);
      else if (id.startsWith("chapter")) return this.start(Number(id.slice(7)));
      else if (id === "home") {
        this.level = null;
        this.go("home");
      } else if (id === "retry") {
        if (g.trail) return this.trail(g.mirror, g.previous);
        if (g.wave) return this.wave(g.free, g.startSide, g.steps);
        return g.isUke ? this.echo(g.dir) : this.start(g.index);
      } else if (id === "continue") return this.start(g.index + 1);
      else if (id === "resume") {
        // A paused held entry waits for a new press, never a phantom release.
        this.go("play");
      } else if (id === "book" || id === "options") {
        this.previous = this.screen;
        this.lastSelection = this.selected;
        this.page =
          id === "book" && this.screen === "paused"
            ? g?.trail
              ? 8
              : g?.wave
                ? 6
                : g?.isUke
                  ? 5
                  : 0
            : 0;
        this.go(id, id === "book" ? 1 : 0);
      } else if (id === "prev" || id === "next")
        this.page =
          (this.page + (id === "prev" ? -1 : 1) + pages.length) % pages.length;
      this.sound("select");
    }
    tick(dt) {
      this.clock += dt;
      if (this.screen === "lab") return this.study.tick(dt);
      if (this.reviewing) {
        this.review.tick(dt);
        return;
      }
      if (
        this.screen !== "paused" &&
        !(
          this.previous === "paused" &&
          ["options", "book"].includes(this.screen)
        )
      )
        this.wind += dt * (this.data.calm ? 0.1 : 1);
      if (this.screen === "farewell") {
        this.finale += dt;
        if (this.finale >= 7.5) this.go("result");
        return;
      }
      if (this.screen === "wave") {
        this.demonstrate(dt * (this.data.calm ? 0.57 : 0.93));
        return;
      }
      if (this.screen !== "play") return;
      const g = this.level;
      if ((g.phase === "turn" || g.phase === "roll") && !this.holding) return;
      const ready = g.ready,
        aligned = g.aligned;
      while (dt > 1e-9) {
        const step = Math.min(1 / 120, dt);
        if (g.trail) {
          const phase = g.phase,
            flower = g.flower;
          g.tick(step, this.axis, this.vertical);
          if (phase !== g.phase || flower !== g.flower) this.controls.clear();
        } else g.tick(step, this.axis);
        this.recording.record(g, step);
        dt -= step;
      }
      if (g.brighter) {
        if (!ready && g.ready && g.phase === "approach") this.sound("near");
        if (!aligned && g.aligned && g.phase === "turn") this.sound("align");
      }
      for (const event of g.events.splice(0)) {
        if (g.trail && ["pivot", "carry", "bloom", "undo"].includes(event))
          this.sound(event);
        if (event === "lit") this.sound(g.perfect ? "crane" : "lit");
        if (event === "turn" || event === "miss")
          this.sound(event === "miss" && g.repeated ? "select" : event);
        if (event === "brake" || event === "surge") this.sound(event);
        if (event === "follow") this.sound("near");
        if (
          event === "roll" ||
          event === "land" ||
          (event === "cue" && g.hints)
        )
          this.sound(event === "cue" ? (g.lower ? "surge" : "near") : event);
      }
      if (g.finished) {
        const i = g.index,
          d = this.data;
        if (g.trail) {
          const record = g.previous ? "opposite" : "trail";
          d[record] = Math.max(d[record] ?? 0, g.cranes);
        } else if (g.wave) {
          const record = g.free ? "free" : "school";
          d[record] = Math.max(d[record] ?? 0, g.cranes);
        } else if (g.isUke) {
          d.echo = Math.max(d.echo, g.cranes);
          d.mirror = g.dir > 0;
        } else if (g.duet) {
          d.duet = Math.max(d.duet ?? 0, g.cranes);
        } else {
          d.cleared = Math.max(d.cleared, i + 1);
          d.cranes[i] = Math.max(d.cranes[i], g.cranes);
          d.chains[i] = Math.max(d.chains[i], g.longest);
        }
        this.save();
        this.finale = 0;
        this.go(!g.isUke && i === chapters.length - 1 ? "farewell" : "result");
        this.sound("final");
      }
    }
  }
  return { Game, pages, SAVE };
})();
