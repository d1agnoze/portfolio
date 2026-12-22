// CRT mode: aperture grille, bloom and colour fringing over the whole page. On unless the visitor turns it off.
// The attribute lives on <html>; an inline script in Shell.astro sets it before first paint.
import { click } from "./sound";

const KEY = "vdac:crt";
const root = document.documentElement;
let timer: ReturnType<typeof setTimeout> | undefined;

export const crtOn = (): boolean => localStorage.getItem(KEY) !== "off";

/** Puts the attribute back after a page swap (ClientRouter replaces <html>'s attributes) and updates the toggles. */
export function syncCrt() {
  const on = crtOn();
  if (on) root.dataset.crt = "on";
  else delete root.dataset.crt;
  document.querySelectorAll<HTMLElement>("[data-action=crt]").forEach((b) => b.setAttribute("aria-pressed", String(on)));
}

/** Switches the effect, with a power-on / power-off flash unless the visitor prefers reduced motion. */
export function setCrt(on: boolean) {
  localStorage.setItem(KEY, on ? "on" : "off");
  click("enter");
  clearTimeout(timer);
  root.classList.remove("crt-power-on", "crt-power-off");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return syncCrt();
  void root.offsetWidth; // restart the animation when toggled quickly
  root.classList.add(on ? "crt-power-on" : "crt-power-off");
  // power-on swaps the picture under the flash right away; power-off waits until the screen has gone dark
  if (on) syncCrt();
  else timer = setTimeout(syncCrt, 220);
  setTimeout(() => root.classList.remove("crt-power-on", "crt-power-off"), 700);
}

/* ── cursor: the OS pointer sits above the page, so in CRT mode a pixel-art one is drawn under the glass instead ── */
// B outline, F fill. Each grid cell is PX css pixels; hot is the click point in cells.
const PX = 1.5;
const SHAPES = {
  arrow: {
    hot: [0, 0],
    rows: [
      "B...........", "BB..........", "BFB.........", "BFFB........", "BFFFB.......", "BFFFFB......",
      "BFFFFFB.....", "BFFFFFFB....", "BFFFFFFFB...", "BFFFFFFFFB..", "BFFFFFFFFFB.", "BFFFFFFBBBBB",
      "BFFFBFFB....", "BFFBBFFB....", "BFB..BFFB...", "BB...BFFB...", "B.....BFFB..", "......BFFB..", ".......BB...",
    ],
  },
  hand: {
    hot: [5, 0],
    rows: [
      "....BB..........", "...BFFB.........", "...BFFB.........", "...BFFB.........", "...BFFB.........",
      "...BFFBBB.......", "...BFFBFFBBB....", "...BFFBFFBFFBB..", "BB.BFFBFFBFFBFB.", "BFFBFFFFFFFFBFFB",
      "BFFFFFFFFFFFFFFB", ".BFFFFFFFFFFFFFB", "..BFFFFFFFFFFFFB", "..BFFFFFFFFFFFB.", "...BFFFFFFFFFFB.",
      "...BFFFFFFFFFB..", "....BFFFFFFFFB..", "....BBBBBBBBBB..",
    ],
  },
} as const;
type Shape = keyof typeof SHAPES;

const sprites = Object.fromEntries(
  Object.entries(SHAPES).map(([name, { rows, hot }]) => {
    const paths: Record<string, string> = { B: "", F: "" };
    rows.forEach((row, y) => [...row].forEach((c, x) => c in paths && (paths[c] += `M${x} ${y}h1v1h-1z`)));
    const w = rows[0].length;
    const h = rows.length;
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">` +
      `<path fill="#000" d="${paths.B}"/><path fill="#fff" d="${paths.F}"/></svg>`;
    return [name, { image: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, w: w * PX, h: h * PX, hx: hot[0] * PX, hy: hot[1] * PX }];
  }),
) as Record<Shape, { image: string; w: number; h: number; hx: number; hy: number }>;

const POINTY = 'a[href], button:not(:disabled), [role="button"], summary, label[for], select, [data-hotkey]';
const LAG = 2; // frames between afterglow copies

let box: HTMLElement | null = null;
let shape: Shape | undefined;
let x = 0;
let y = 0;
let trail: [number, number][] = [];
let raf = 0;

const place = (el: Element, [px, py]: [number, number]) => {
  const s = sprites[shape ?? "arrow"];
  (el as HTMLElement).style.transform = `translate3d(${px - s.hx}px, ${py - s.hy}px, 0)`;
};

function setShape(next: Shape) {
  if (!box || next === shape) return;
  shape = next;
  const s = sprites[next];
  for (const part of box.children) Object.assign((part as HTMLElement).style, { backgroundImage: s.image, width: `${s.w}px`, height: `${s.h}px` });
}

// the afterglow copies follow older positions and fade; the loop stops once they have caught up
function frame() {
  if (!box) return;
  trail.unshift([x, y]);
  const ghosts = [...box.querySelectorAll("i")];
  trail.length = Math.min(trail.length, ghosts.length * LAG + 1);
  ghosts.forEach((g, i) => place(g, trail[Math.min((i + 1) * LAG, trail.length - 1)]));
  const settled = trail.every(([tx, ty]) => tx === x && ty === y);
  raf = settled ? 0 : requestAnimationFrame(frame);
}

function hide() {
  box?.classList.remove("is-live");
}

export function wireCrtCursor() {
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || root.dataset.crt !== "on") return;
    if (!box?.isConnected) {
      box = document.querySelector(".crt-cursor");
      shape = undefined;
    }
    if (!box) return;
    // over an embedded frame the page gets no more moves; let the real pointer take over there
    if (e.target instanceof HTMLIFrameElement) return hide();
    x = e.clientX;
    y = e.clientY;
    setShape(e.target instanceof Element && e.target.closest(POINTY) ? "hand" : "arrow");
    place(box.querySelector("b")!, [x, y]);
    if (!box.classList.contains("is-live")) {
      trail = [];
      box.querySelectorAll("i").forEach((g) => place(g, [x, y]));
      box.classList.add("is-live");
    }
    raf ||= requestAnimationFrame(frame);
  });
  document.addEventListener("pointerdown", (e) => e.pointerType === "mouse" && box?.classList.add("is-down"));
  document.addEventListener("pointerup", () => box?.classList.remove("is-down"));
  document.addEventListener("mouseout", (e) => !e.relatedTarget && hide());
}
