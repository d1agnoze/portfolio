// The home page stops after Reviews at the start of every visit: three parts of the computer it runs on are not seated properly, and
// each takes a section with it, and the page behind it (/about, /projects). Take them out and put them back at the workstation and restart it, or make the page show everything (forceSeat).
// <html data-loose> lists the loose parts; an inline script in Shell.astro sets it before first paint, CSS does the hiding.
import { coolHits, hits, seek, tone } from "./sound";

const KEY = "vdac:seated"; // parts the visitor has fixed; in sessionStorage, so a reload keeps them and a new visit starts broken
/** Loose part → the section that needs it (`data-needs`; on /about and /projects, the whole page), in the order of the home page. */
export const SECTIONS = { nic: "Projects", hdd: "Experience", ram: "Expertise" } as const;
export type LoosePart = keyof typeof SECTIONS;
const ALL = Object.keys(SECTIONS) as LoosePart[];

const root = document.documentElement;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const section = (id: LoosePart) => document.querySelector<HTMLElement>(`[data-needs=${id}]`);

const seated = () => (sessionStorage.getItem(KEY) ?? "").split(" ");
export const looseParts = (): LoosePart[] => ALL.filter((id) => !seated().includes(id));

/** Puts the attribute back after a page swap, like syncCrt. */
export function syncLoose() {
  const loose = looseParts();
  if (loose.length) root.dataset.loose = loose.join(" ");
  else delete root.dataset.loose;
}

/** The part is in properly: its section loads. Returns the section, if it is on this page. */
export function seat(id: LoosePart): HTMLElement | null {
  sessionStorage.setItem(KEY, ALL.filter((p) => p === id || seated().includes(p)).join(" "));
  syncLoose();
  if (!looseParts().length) coolHits();
  const el = section(id);
  el?.classList.add("is-loading");
  setTimeout(() => el?.classList.remove("is-loading"), 600);
  return el;
}

let forcing = false;
/** Somebody hits the monitor, then lands a counter hit: the picture tears, and the rest of the page is there. */
export async function forceSeat() {
  if (forcing) return;
  forcing = true;
  const loose = looseParts();
  // an address like /projects#pawdo still ends up where it pointed
  const linked = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  const first = loose.map(section).find((el) => el !== null);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) loose.forEach(seat);
  else {
    // the first one doesn't do it
    await hits(0.52, (counter) => {
      root.classList.remove("is-hit");
      root.classList.add(counter ? "is-countered" : "is-hit");
    });
    await sleep(480);
    const noise = document.createElement("div");
    noise.className = "glitch";
    noise.setAttribute("aria-hidden", "true");
    document.body.append(noise);
    root.classList.replace("is-countered", "is-glitching");
    seek();
    for (const id of loose) {
      await sleep(170);
      seat(id);
    }
    // the notice above has just collapsed: if that pulled the first section off the top, go back up to it
    if (linked) linked.scrollIntoView({ behavior: "instant" });
    else if (first && first.getBoundingClientRect().top < 0) first.scrollIntoView({ behavior: "instant" });
    await sleep(260);
    noise.remove();
    root.classList.remove("is-countered", "is-glitching");
    tone(660, 0.08);
    tone(990, 0.12, 0.1);
  }
  forcing = false;
  // the button that was pressed is gone; carry on from the first section that came back
  const title = first?.querySelector<HTMLElement>("h2");
  if (title?.isConnected) {
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
}
