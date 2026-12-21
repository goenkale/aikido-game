const test = require("node:test");
const assert = require("node:assert/strict");
globalThis.Maai ??= {};
require("../src/sound.js");

test("Audio unavailable or refused does not interrupt the game", () => {
  const synth = Maai.instrument();
  synth.start(true);
  synth.play("bell");
  synth.music({ sound: true }, true);
  globalThis.AudioContext = class {
    constructor() {
      throw new Error("disallowed");
    }
  };
  try {
    synth.start(true);
    synth.play("lit", 1);
  } finally {
    delete globalThis.AudioContext;
  }
});

test("The synth schedules positive frequencies, bounded envelopes and stops its sources", () => {
  const sources = [],
    targets = [];
  let audio;
  const param = () => ({
    setValueAtTime(value, t) {
      assert(value > 0 && Number.isFinite(t));
    },
    linearRampToValueAtTime(value, t) {
      assert(value > 0 && value <= 1 && Number.isFinite(t));
    },
    exponentialRampToValueAtTime(value, t) {
      assert(value > 0 && value <= 1 && Number.isFinite(t));
    },
    setTargetAtTime(value) {
      targets.push(value);
    },
  });
  const node = () => ({ connect() {}, gain: param(), frequency: {}, Q: {} });
  const source = () => {
    const value = {
      ...node(),
      start(t) {
        this.t = t;
      },
      stop(t) {
        this.end = t;
      },
    };
    sources.push(value);
    return value;
  };
  globalThis.AudioContext = class {
    constructor() {
      audio = this;
      this.sampleRate = 44100;
      this.state = "running";
      this.currentTime = 1;
    }
    createGain() {
      return node();
    }
    createBuffer(n, size) {
      return { getChannelData: () => new Float32Array(size) };
    }
    createOscillator() {
      return source();
    }
    createBufferSource() {
      return source();
    }
    createBiquadFilter() {
      return node();
    }
  };
  try {
    const synth = Maai.instrument();
    synth.start(false);
    assert(!audio);
    synth.start(true);
    for (const event of [
      "move",
      "select",
      "bell",
      "turn",
      "miss",
      "near",
      "align",
      "roll",
      "land",
      "pivot",
      "carry",
      "bloom",
      "undo",
      "brake",
      "surge",
      "final",
      "mute",
      "unmute",
    ])
      synth.play(event);
    for (let i = 1; i <= 6; i++) {
      synth.play("lit", i);
      synth.play("crane", i);
    }
    const count = sources.length;
    synth.music({ sound: false }, true);
    assert.equal(count, sources.length);
    for (let i = 0; i < 32; i++) {
      synth.music({ sound: true }, i % 2 === 0);
      audio.currentTime += 1.1;
    }
    assert(sources.length > count);
    assert.deepEqual(targets, [0, 0.62]);
    for (const s of sources) {
      if (!s.buffer)
        assert(Number.isFinite(s.frequency.value) && s.frequency.value > 0);
      assert(s.end > s.t && s.end - s.t <= 5);
    }
  } finally {
    delete globalThis.AudioContext;
  }
});
