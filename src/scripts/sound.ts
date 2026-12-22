// Keyboard clicks, synthesised with Web Audio (no audio files). Off unless the visitor turns them on.
const KEY = "vdac:sound";
let ctx: AudioContext | undefined;

export const soundOn = (): boolean => localStorage.getItem(KEY) === "on";

export function setSound(on: boolean) {
  localStorage.setItem(KEY, on ? "on" : "off");
  syncSound();
  if (on) click("enter");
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
