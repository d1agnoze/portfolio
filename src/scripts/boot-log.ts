// The kernel log that scrolls past while the site starts: on the home page (Boot.astro) and on the workstation's monitor.
import { url } from "../lib/url";

const SCROLL_MS = 2000;
// Easter eggs, slipped in after these lines of the log. If you found them here: reading the source counts too.
const EGGS: Record<number, string> = {
  97: "kernel: eyes: detected 1 human reading at 300 lines/s, this should not be possible",
  214: "kernel: visitor: curiosity level exceeds maximum supported value, clamping to 'legendary'",
  341: "kernel: secret: you paused, recorded or dug through the source for this. Respect.",
  598: "systemd[1]: Started Appreciation Service for People Who Read Boot Logs.",
  590: "systemd[1]: Reached target You Found It. Thanks for looking this closely. - vdac",
};
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Plays the log in a .boot__log. Taking the element off the page stops it. `ready` holds back the first line. */
export async function playBootLog(screen: HTMLElement, ready?: () => Promise<unknown>) {
  const [text] = await Promise.all([
    fetch(url("boot_log.txt"), { signal: AbortSignal.timeout(2000) }).then((res) => (res.ok ? res.text() : Promise.reject(res.status))),
    Promise.race([document.fonts.load("32px VT323"), sleep(1000)]),
    ready?.(),
  ]);
  // the log was recorded on Feb 29; it plays with today's date, the day padded to two columns like syslog does
  const now = new Date();
  const today = `${now.toLocaleString("en-US", { month: "short" })} ${String(now.getDate()).padStart(2)}`;
  const lines = text.replace(/^Feb 29/gm, today).trimEnd().split("\n").flatMap((line, i) => {
    const egg = EGGS[i + 1];
    return egg ? [line, line.slice(0, 24) + egg] : line; // 24: "Dec 25 10:44:30 VdacHUB "
  });
  // mostly a line or a few at a time, sometimes a flood, now and then a stall while a "device" answers
  const steps: { text: string; at: number }[] = [];
  let clock = 0;
  for (let at = 0; at < lines.length; ) {
    const from = at;
    at += Math.random() < 0.12 ? 25 : 1 + Math.floor(Math.random() * 6);
    steps.push({ text: lines.slice(from, at).join("\n") + "\n", at: clock });
    clock += Math.random() < 0.06 ? 120 + Math.random() * 200 : 16 + Math.random() * 20;
  }
  // the rhythm is random, the length isn't: squeeze it into SCROLL_MS, catching up when timers run late
  const start = performance.now();
  for (const step of steps) {
    const wait = start + (step.at / clock) * SCROLL_MS - performance.now();
    if (wait > 0) await sleep(wait);
    if (!screen.isConnected) return;
    screen.append(step.text);
    screen.scrollTop = screen.scrollHeight;
  }
  await sleep(200);
}
