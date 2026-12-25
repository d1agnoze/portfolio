// Keyboard clicks, synthesised with Web Audio (no audio files, except the two hits in public/sfx). Off unless the visitor turns them on
// (hits is the exception).
import { url } from "../lib/url";

const KEY = "vdac:sound";
let ctx: AudioContext | undefined;

export const soundOn = (): boolean => localStorage.getItem(KEY) === "on";

export function setSound(on: boolean) {
  localStorage.setItem(KEY, on ? "on" : "off");
  syncSound();
  if (on) click("enter");
  else coolHits();
}

/** Sound toggles show the current state. */
export function syncSound() {
  const on = soundOn();
  document.querySelectorAll<HTMLElement>("[data-action=sound]").forEach((b) => {
    b.textContent = `sound ${on ? "on" : "off"}`;
    b.setAttribute("aria-pressed", String(on));
  });
}

/** A short burst of filtered noise: a key switch bottoming out. */
export function click(kind: "key" | "enter" = "key") {
  if (!soundOn()) return;
  ctx ??= new AudioContext();
  const len = Math.floor(ctx.sampleRate * (kind === "enter" ? 0.045 : 0.03));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 4;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = kind === "enter" ? 1100 : 2200 + Math.random() * 900;
  band.Q.value = 1.4;
  const gain = ctx.createGain();
  gain.gain.value = kind === "enter" ? 0.55 : 0.3;
  src.connect(band).connect(gain).connect(ctx.destination);
  src.start();
}

/** A square-wave note from the PC speaker. `at` and `length` are in seconds. */
export function tone(freq: number, length: number, at = 0) {
  if (!soundOn()) return;
  ctx ??= new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + at;
  osc.type = "square";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.05, start);
  gain.gain.setValueAtTime(0, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length);
}

const samples: { hit?: AudioBuffer; counter?: AudioBuffer } = {};
/** Loads the recorded hits ahead of time, so they land with the shake. Without them, hits() makes its own. */
async function loadHits() {
  if (samples.hit || localStorage.getItem(KEY) === "off") return;
  const decoder = new OfflineAudioContext(1, 1, 44100); // unlike a live context, allowed before the first click
  await Promise.all(
    (["hit", "counter"] as const).map(async (name) => {
      const res = await fetch(url(`sfx/${name}.mp3`));
      if (res.ok) samples[name] = await decoder.decodeAudioData(await res.arrayBuffer());
    }),
  ).catch(() => {});
}

let idle: ConstantSourceNode | undefined;
const GESTURES = ["pointerdown", "pointerup", "keydown", "keyup"]; // keyup: the boot sequence swallows the keydown that skips it
const wake = () => {
  ctx?.resume().then(() => GESTURES.forEach((type) => removeEventListener(type, wake, true)), () => {});
};

/**
 * Gets the hits ready while the site boots: loads them and opens the audio output, because speakers that are still waking up
 * swallow the first one. Browsers that want a click or a key first get the output opened on the first of either, anywhere.
 */
export function warmHits() {
  if (idle || localStorage.getItem(KEY) === "off") return;
  loadHits();
  try {
    ctx ??= new AudioContext();
    // far too quiet to hear, but not zero: Chrome closes an output that has been silent for a while
    idle = ctx.createConstantSource();
    idle.offset.value = 1e-5;
    idle.connect(ctx.destination);
    idle.start();
    GESTURES.forEach((type) => addEventListener(type, wake, { capture: true, passive: true }));
    wake();
  } catch {
    // no audio device
  }
}

/** Lets go of the output that warmHits() keeps open. */
export function coolHits() {
  GESTURES.forEach((type) => removeEventListener(type, wake, true));
  idle?.stop();
  idle?.disconnect();
  idle = undefined;
}

/**
 * A fist into the side of the monitor, fighting-game style: crack, crunch and a boom, all overdriven. A counter hit is
 * the bigger one, with a metallic clang, an electric sizzle and an echo.
 */
function hit(ac: AudioContext, t: number, counter = false) {
  const sample = samples[counter ? "counter" : "hit"];
  if (sample) {
    const src = ac.createBufferSource();
    src.buffer = sample;
    src.connect(ac.destination);
    return src.start(t);
  }

  // everything goes through the same overdrive, then a limiter so it gets dense instead of clipping
  const drive = ac.createWaveShaper();
  drive.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * (counter ? 5 : 3)));
  const limit = ac.createDynamicsCompressor();
  limit.threshold.value = -14;
  limit.ratio.value = 12;
  limit.attack.value = 0.002;
  limit.release.value = 0.12;
  const out = ac.createGain();
  out.gain.value = counter ? 1.05 : 1;
  drive.connect(limit).connect(out).connect(ac.destination);

  const fade = (peak: number, length: number, to: AudioNode = drive) => {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    g.connect(to);
    return g;
  };
  const noise = (type: BiquadFilterType, from: number, to: number, q: number, length: number, target: AudioNode) => {
    const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * length), ac.sampleRate);
    const d = buffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + length);
    src.connect(filter).connect(target);
    src.start(t);
  };
  const note = (type: OscillatorType, from: number, to: number, length: number, target: AudioNode) => {
    const osc = ac.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length * 0.5);
    osc.connect(target);
    osc.start(t);
    osc.stop(t + length);
  };

  noise("highpass", 2500, 1200, 0.7, 0.04, fade(0.9, 0.04)); // crack
  noise("bandpass", 1800, 220, 0.8, 0.2, fade(1, counter ? 0.2 : 0.13)); // crunch
  note("sine", 210, counter ? 36 : 52, counter ? 0.55 : 0.28, fade(1, counter ? 0.55 : 0.28)); // boom
  note("triangle", 420, 120, 0.12, fade(0.5, 0.12)); // punch, for speakers with no bass
  if (!counter) return;

  const echo = ac.createDelay(0.5);
  echo.delayTime.value = 0.11;
  const feedback = ac.createGain();
  feedback.gain.value = 0.38;
  echo.connect(feedback).connect(echo);
  const wet = ac.createGain();
  wet.gain.value = 0.45;
  echo.connect(wet).connect(limit);
  const tail = ac.createGain();
  tail.connect(limit);
  tail.connect(echo);
  for (const f of [587, 1181, 1733, 2689, 3541]) note("square", f, f * 0.97, 0.4, fade(0.07, 0.4, tail)); // clang
  const buzz = ac.createGain(); // sizzle: noise chopped 55 times a second
  buzz.gain.value = 0.5;
  const chop = ac.createOscillator();
  const depth = ac.createGain();
  chop.type = "square";
  chop.frequency.value = 55;
  depth.gain.value = 0.5;
  chop.connect(depth).connect(buzz.gain);
  chop.start(t);
  chop.stop(t + 0.5);
  buzz.connect(fade(0.55, 0.5, tail));
  noise("bandpass", 5200, 1400, 2.5, 0.5, buzz);
}

/**
 * Two hits, `gap` seconds apart, calling `land` as each one is heard. That is later than when it is played (a fifth of a
 * second is normal, Bluetooth takes longer), and the browser's idea of the delay keeps growing while the output starts
 * up, so it is asked again every frame.
 * It answers a button press and is half the joke, so it plays unless the visitor has switched sound off themselves.
 */
export async function hits(gap: number, land: (counter: boolean) => void) {
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  let ac: AudioContext | undefined;
  let start = 0;
  let lead = 0;
  if (localStorage.getItem(KEY) !== "off") {
    try {
      ctx ??= new AudioContext();
      await Promise.race([ctx.resume(), wait(400)]);
      if (ctx.state === "running") {
        ac = ctx;
        // one that was not warmed up in time gets half a second to wake up, or the first hit is lost
        lead = Math.max(0.02, 0.5 - ac.currentTime);
        start = ac.currentTime + lead;
        hit(ac, start);
        hit(ac, start + gap, true);
      }
    } catch {
      // no audio device: shake in silence
    }
  }
  const began = performance.now();
  for (const at of [0, gap]) {
    const latest = began + at * 1000 + (ac ? lead * 1000 + 800 : 0); // whatever the clock says, don't keep them waiting
    const due = () => {
      if (!ac) return latest;
      const { contextTime = 0, performanceTime = 0 } = ac.getOutputTimestamp();
      if (!contextTime || !performanceTime) return latest; // nothing has come out yet
      return Math.min(performanceTime + (start + at - contextTime) * 1000, latest);
    };
    while (performance.now() < due() - 8) await wait(4); // 8: half a frame, the shake shows on the next one
    land(at > 0);
  }
}

/** A drive head stepping across a disk. */
export function seek() {
  for (let i = 0; i < 6; i++) tone(70 + Math.random() * 50, 0.018, i * 0.045);
}
