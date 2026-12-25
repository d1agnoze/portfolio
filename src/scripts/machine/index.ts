// "Take it apart": step back from the page and find it running on a 1990s PC. Pull the parts out to read them, feed it a
// project disk, put everything back and press power. Loaded on demand; the <canvas> and its controls live next to <body>,
// so page swaps inside the monitor leave them alone.
import * as THREE from "three";
import { navigate } from "astro:transitions/client";
import { bakeScene, buildScene, SCREEN, type Bench, type PartId, type Pose } from "./models";
import { createStage, type Stage } from "./stage";
import { playBootLog } from "../boot-log";
import { looseParts, seat, SECTIONS, type LoosePart } from "../fault";
import { click, syncSound, setSound, soundOn, tone, seek } from "../sound";

const PARTS: PartId[] = ["cpu", "ram", "hdd", "nic", "psu"];
const NAMES: Record<PartId, string> = { cpu: "processor", ram: "memory", hdd: "hard disk", nic: "network card", psu: "power supply" };
const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const clamp = THREE.MathUtils.clamp;

type Where = "in" | "loose" | "hand" | "desk";
type Mover = { obj: THREE.Object3D; queue: Pose[]; inside?: boolean }; // inside: passes through the open side of the case

let stage: Stage | undefined;
let bench: Bench;
let host: HTMLElement | undefined;
let canvas: HTMLCanvasElement;
let open = false;
let leaving = false;
let raf = 0;
let last = 0;

let where = {} as Record<PartId, Where>;
let held: PartId | undefined;
let caseOpen = false;
let opened = false; // the case has been open since the visitor stepped back
let power: "on" | "off" | "booting" = "on";
let apart = false; // something was pulled out since the last good boot
let lampOn = true;
let reading: string | undefined; // slug of the disk in the drive
let assembling = false;
let job = 0; // cancels an older auto-assembly
let picture: string | null = null; // text on the tube instead of the page
let run = 0; // cancels an older boot or disk read
let hintLoose = false; // say that something is loose once the camera has stepped back
const sparking = { next: 0, until: 0, id: undefined as PartId | undefined };

let scroll = 0;
let stick = 0;
let page = 0; // css width of the page
let blend = 0; // 0: the page fills the window, 1: standing at the bench
let from: Pose;
const orbit = { yaw: 0, pitch: 0, zoom: 1, tYaw: 0, tPitch: 0, tZoom: 1 };
const view = { target: new THREE.Vector3(), yaw: 0, pitch: 0, dist: 1 };
const spin = new THREE.Quaternion();
const movers = new Map<THREE.Object3D, Mover>();

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => host!.querySelector<T>(sel)!;
const say = (text: string) => ($("[data-m=say]").textContent = text);
/** An icon button's name, and which of its two icons shows. */
function button(what: string, label: string, state: "a" | "b") {
  const b = $(`[data-do=${what}]`);
  b.setAttribute("aria-label", label);
  b.dataset.state = state;
}
const list = (words: string[]) => words.join(", ").replace(/, ([^,]*)$/, " and $1");
const listed = (ids: PartId[]) => list(ids.map((id) => NAMES[id]));
const missing = () => PARTS.filter((id) => where[id] === "hand" || where[id] === "desk");
const loose = () => PARTS.filter((id) => where[id] === "loose");
/** Reseated, but the machine only finds them when it starts: their sections wait for a restart. */
const pushed = new Set<LoosePart>();
const pending = () => looseParts().filter((id) => pushed.has(id) && where[id] === "in");
/** Came loose and has not been reseated yet, wherever it is now. */
const faulty = (id: PartId) => looseParts().some((p) => p === id && !pushed.has(p));
const sections = (ids: LoosePart[]) => list(ids.map((id) => SECTIONS[id]));
const Name = (id: PartId) => NAMES[id][0].toUpperCase() + NAMES[id].slice(1);

/* ── the page on the monitor ───────────────────────────── */
function placePage() {
  if (!stage) return;
  const b = document.body;
  b.style.width = `${page}px`;
  b.style.height = `${(page * SCREEN.h) / SCREEN.w}px`;
  b.style.setProperty("--machine-scroll", `${-scroll}px`);
  b.style.setProperty("--machine-stick", `${stick}px`);
  b.style.transform = stage.pageMatrix(bench.monitor.screen);
}

/** The body is no longer the scroller, so the sticky sidebar needs a hand to stay where the visitor saw it. */
function measureStick() {
  const side = document.querySelector<HTMLElement>(".side");
  const layout = side?.parentElement;
  stick = side && layout ? Math.max(0, side.getBoundingClientRect().top + scrollY - layout.getBoundingClientRect().top - scrollY - parseFloat(getComputedStyle(layout).paddingTop)) : 0;
}

function dressPage() {
  root.dataset.machine = "";
  document.body.inert = true;
  placePage();
}

function undressPage() {
  delete root.dataset.machine;
  delete root.dataset.spark;
  const b = document.body;
  b.inert = false;
  b.removeAttribute("style");
  b.querySelector(".machine-screen")?.remove();
}

/** What the tube shows instead of the page. null: the page again. */
function display(text: string | null) {
  picture = text;
  document.body.querySelector(".boot")?.remove(); // stops the log, if it is running
  let el = document.body.querySelector<HTMLElement>(".machine-screen");
  if (text === null) return el?.remove();
  if (!el) {
    el = document.createElement("div");
    el.className = "machine-screen";
    el.append(document.createElement("pre"));
    document.body.append(el);
  }
  el.firstElementChild!.textContent = text;
}

/** The same boot sequence the home page opens with. */
async function displayBootLog() {
  display("");
  const boot = document.createElement("div");
  boot.className = "boot";
  const log = document.createElement("pre");
  log.className = "boot__log";
  boot.append(log);
  document.body.append(boot);
  await playBootLog(log).catch(() => {}); // no log, no show: the page comes up anyway
}

/* ── moving things ─────────────────────────────────────── */
function send(obj: THREE.Object3D, ...queue: Pose[]) {
  if (still.matches) queue = queue.slice(-1);
  movers.set(obj, { obj, queue });
}

/**
 * The side panel runs along one curve, from the case (0) to the wall (1). It speeds up and slows down once for the whole
 * way, and turning back halfway is only a change of goal.
 */
const panel = { at: 0, speed: 0 };
const goal = () => (caseOpen ? 1 : 0);
const panelMoving = () => panel.at !== goal();
/** It is still between the parts and the outside. */
const blocked = () => panel.at < 0.32;

function movePanel(dt: number) {
  if (!panelMoving()) return;
  // a critically damped spring, solved exactly, so the frame rate does not show
  const w = 4.6;
  const off = panel.at - goal();
  const k = panel.speed + w * off;
  const fade = Math.exp(-w * dt);
  panel.at = goal() + (off + k * dt) * fade;
  panel.speed = (panel.speed - w * k * dt) * fade;
  if (still.matches || (Math.abs(panel.at - goal()) < 0.0004 && Math.abs(panel.speed) < 0.004)) Object.assign(panel, { at: goal(), speed: 0 });
  placePanel();
}

function placePanel() {
  const { obj, path, closed, aside } = bench.panel;
  path.getPointAt(clamp(panel.at, 0, 1), obj.position);
  obj.quaternion.slerpQuaternions(closed.quat, aside.quat, THREE.MathUtils.smootherstep(panel.at, 0.25, 0.8)); // turns while it is out in front
}
function through(obj: THREE.Object3D, ...queue: Pose[]) {
  send(obj, ...queue);
  movers.get(obj)!.inside = true;
}

function moveAll(dt: number) {
  const k = still.matches ? 1 : 1 - Math.exp(-dt * 9);
  for (const m of movers.values()) {
    if (m.inside && blocked()) continue;
    const to = m.queue[0];
    m.obj.position.lerp(to.pos, k);
    m.obj.quaternion.slerp(to.quat, k);
    const left = m.obj.position.distanceTo(to.pos);
    if (m.queue.length > 1 && left < 0.3) m.queue.shift();
    else if (m.queue.length === 1 && left < 0.002 && m.obj.quaternion.angleTo(to.quat) < 0.004) {
      m.obj.position.copy(to.pos);
      m.obj.quaternion.copy(to.quat);
      movers.delete(m.obj);
    }
  }
}

/** In the hand: in front of the camera, left of the text (above it on a phone). */
function handPose(id: PartId): Pose {
  const cam = stage!.camera;
  const tall = stage!.size.w < 900;
  const dist = id === "psu" ? 5.2 : 4.1;
  const h = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * dist;
  const pos = new THREE.Vector3(tall ? 0 : -h * cam.aspect * 0.3, tall ? h * 0.48 : h * 0.1, -dist * (tall ? 1.35 : 1));
  return { pos: cam.localToWorld(pos), quat: cam.quaternion.clone().multiply(spin).multiply(bench.parts[id].show) };
}

/* ── parts ─────────────────────────────────────────────── */
function take(id: PartId) {
  if (held === id) return;
  if (held) setAside();
  const fromCase = where[id] === "in" || where[id] === "loose";
  if (fromCase && !caseOpen) openCase();
  job++; // pulling something out stops an auto-assembly
  assembling = false;
  held = id;
  where[id] = "hand";
  apart = true;
  spin.identity();
  const p = bench.parts[id];
  if (fromCase) through(p.obj, p.gate, handPose(id));
  else send(p.obj, handPose(id));
  click("enter");
  if (fromCase && power !== "off") {
    cutPower();
    say(`You pulled the ${NAMES[id]} while it was running. The machine is off.`);
  } else say(`${Name(id)}. Drag to turn it over.`);
  const card = $("[data-m=card]");
  $("[data-m=text]").replaceChildren(host!.querySelector<HTMLTemplateElement>(`template[data-part=${id}]`)!.content.cloneNode(true));
  card.hidden = false;
  card.scrollTop = 0;
  sync();
}

function release() {
  held = undefined;
  $("[data-m=card]").hidden = true;
}

function setAside() {
  if (!held) return;
  const id = held;
  where[id] = "desk";
  send(bench.parts[id].obj, bench.parts[id].desk);
  release();
  say(`The ${NAMES[id]} is on the mat. ${advice()}`);
  sync();
}

function putBack(id: PartId) {
  const p = bench.parts[id];
  if (!caseOpen) openCase();
  const wasLoose = where[id] === "loose";
  where[id] = "in";
  if (wasLoose) through(p.obj, p.slot);
  else through(p.obj, p.gate, p.slot);
  if (held === id) release();
  setTimeout(() => click("enter"), 320);
  const back = (looseParts() as PartId[]).includes(id) ? (id as LoosePart) : undefined;
  if (back) pushed.add(back);
  if (back && !assembling) {
    const rest = missing().length || loose().length ? ` ${advice()}` : "";
    say(`${Name(id)} seated. ${power === "off" ? "Press power" : "Restart"} to load ${sections(pending())}.${rest}`);
  } else say(advice());
  sync();
}

function advice(): string {
  if (assembling) return "Putting it back together.";
  const out = missing();
  if (out.length) return `Still out: ${listed(out)}.`;
  if (loose().length) return `Still loose: ${listed(loose())}.`;
  if (power === "off") return "Everything is back in. Press power.";
  return pending().length ? `Restart to load ${sections(pending())}.` : "";
}

function openCase() {
  if (caseOpen) return;
  caseOpen = opened = true;
  click("enter");
  say(loose().length ? `Loose: ${listed(loose())}. Take ${loose().length > 1 ? "each one" : "it"} out and put it back.` : "Pull a part out to see what it does.");
  sync();
}

function closeCase() {
  if (!caseOpen) return;
  if (held) setAside();
  caseOpen = false;
  click("enter");
  say(advice() || "Closed up. Feed it a disk, or open it again.");
  sync();
}

const whole = () => !caseOpen && power !== "off" && !assembling && !missing().length && !pending().length;

/**
 * Everything back in its place, case closed, power on. With an address, that page is what the machine starts up with,
 * and the camera goes in to it. Pulling a part out meanwhile calls the whole thing off.
 */
async function assemble(href?: string) {
  if (assembling) return;
  assembling = true;
  const me = ++job;
  const pause = async (ms: number) => {
    await sleep(still.matches ? 0 : ms);
    return me === job;
  };
  sync();
  /** false when something else took over in the meantime */
  const until = async (done: () => boolean) => {
    while (!done()) if (!(await pause(50))) return false;
    return me === job;
  };
  const out = [...missing(), ...loose()];
  if (out.length && !caseOpen) openCase();
  if (!(await until(() => !blocked()))) return;
  for (const id of out) {
    putBack(id);
    if (!(await pause(260))) return;
  }
  if (caseOpen) {
    if (!(await until(() => PARTS.every((id) => bench.parts[id].obj.position.distanceTo(bench.parts[id].slot.pos) < 0.05)))) return;
    if (!(await pause(200))) return;
    closeCase();
    if (!(await until(() => panel.at < 0.02))) return;
    if (!(await pause(300))) return;
  }
  if (href) {
    await navigate(href);
    if (me !== job) return;
  }
  if (power === "on" && pending().length) {
    cutPower();
    say("Restarting.");
    sync();
    if (!(await pause(700))) return;
  }
  assembling = false;
  if (power === "off") await pressPower();
  sync();
  if (!href || me !== job || power !== "on") return;
  reveal(new URL(href, location.href).hash);
  if ((await pause(500)) && power === "on") close();
}

/* ── power ─────────────────────────────────────────────── */
function cutPower() {
  run++;
  power = "off";
  if (reading) eject();
  display("");
  tone(90, 0.12);
}

async function pressPower() {
  bench.tower.button.position.z = 0.0;
  setTimeout(() => (bench.tower.button.position.z = 0.04), 140);
  click("enter");
  if (power !== "off") {
    cutPower();
    say("Off. Press power to start it again.");
    return sync();
  }
  const me = ++run;
  const out = missing();
  const stop = (text: string) => {
    if (me !== run) return;
    power = "off";
    say(text);
    sync();
  };
  if (out.includes("psu")) return stop("Nothing happens. The power supply is out.");
  power = "booting";
  sync();
  if (out.includes("cpu")) {
    say("The fan spins up…");
    await sleep(1600);
    return stop("The fan spins and nothing else does. There is no processor.");
  }
  if (out.includes("ram")) {
    say("Beep. Beep. Beep.");
    for (let i = 0; i < 3; i++) tone(880, 0.35, i * 0.6);
    await sleep(2000);
    return stop("Three long beeps: no memory.");
  }
  say("Starting up.");
  tone(1000, 0.09, 0.35);
  // the self-test only has something to say when a part is missing
  if (out.length) {
    let shown = "";
    const line = async (s: string, wait = 170) => {
      if (me !== run) return;
      display((shown += s + "\n"));
      await sleep(still.matches ? 20 : wait);
    };
    await line("VDAC BIOS v2.0", 450);
    await line("");
    await line("Processor      686 at 33 MHz");
    for (let kb = 8192; kb <= 65536 && me === run; kb += 8192) {
      display(`${shown}Memory test    ${kb}K`);
      await sleep(still.matches ? 0 : 60);
    }
    await line("Memory test    65536K OK");
    await line("Floppy drive   OK");
    if (out.includes("hdd")) {
      await line("Hard disk      not found", 500);
      await line("");
      await line("DISK BOOT FAILURE, INSERT SYSTEM DISK");
      return stop("It has nothing to boot from. The hard disk is out.");
    }
    await line("Hard disk      540 MB OK");
    seek();
    await line("Network        not found", 500);
    await line("");
    await line(`Can't reach ${location.host}`);
    return stop("It starts, but it can't load the site without the network card.");
  }
  seek();
  if (!still.matches) await displayBootLog();
  if (me !== run) return;
  power = "on";
  display(null);
  tone(660, 0.08);
  tone(990, 0.12, 0.1);
  const found = pending();
  const titles = found.map((id) => seat(id)?.querySelector("h2"));
  const title = titles.find((el) => el);
  if (title) reveal(`#${title.id}`);
  const loaded = found.length ? `${sections(found)} ${found.length > 1 ? "load" : "loads"} again. ` : "";
  if (apart) {
    apart = false;
    bench.screw.visible = true;
    say(`${loaded || "It works. "}There is one screw left over. There always is.`);
  } else say(loaded ? loaded + advice() : "Back on.");
  sync();
}

/* ── project disks ─────────────────────────────────────── */
function eject() {
  if (!reading) return;
  const d = bench.disks[reading];
  send(d.obj, d.gate, d.desk);
  reading = undefined;
}

async function insert(slug: string) {
  const d = bench.disks[slug];
  if (!d || reading === slug) return;
  if (power !== "on") {
    send(d.obj, d.desk);
    return say(power === "booting" ? "Let it start up first." : `The machine is off. ${missing().length ? advice() : "Press power first."}`);
  }
  if (held) setAside();
  eject();
  const me = ++run;
  reading = slug;
  const link = $(`[data-disk="${CSS.escape(slug)}"]`);
  const name = link.dataset.name!;
  send(d.obj, d.gate, d.slot);
  say(`Reading ${name}.`);
  sync();
  await sleep(700);
  if (me !== run) return;
  click("enter");
  let shown = `A:\\> dir\n\n Volume in drive A is ${name.toUpperCase()}\n\n`;
  display(shown);
  for (const s of [" README   TXT", " PROJECT  EXE", "", "A:\\> project.exe"]) {
    seek();
    await sleep(still.matches ? 50 : 330);
    if (me !== run) return;
    display((shown += s + "\n"));
  }
  await sleep(350);
  if (me !== run) return;
  if (looseParts().includes("nic")) {
    display(`${shown}\nTypeError: Failed to fetch\nnet::ERR_CONNECTION_RESET`);
    say(`The disk is fine. The network card ${where.nic === "loose" ? "is loose" : "needs a restart"}.`);
    await sleep(2600);
    if (me !== run) return;
    eject();
    display(null);
    return sync();
  }
  await navigate(link.dataset.href!);
  await sleep(300);
  if (me !== run || !open) return;
  display(null);
  reveal(new URL(link.dataset.href!, location.href).hash);
  await sleep(500);
  if (me === run) close();
}

/** Scrolls the page on the monitor to an anchor. */
function reveal(hash: string) {
  const el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  if (!el) return;
  let y = 0;
  for (let n: HTMLElement | null = el; n && n !== document.body; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
  scrollPage(y - 32);
}

const pageHeight = () => [...document.body.querySelectorAll<HTMLElement>(":scope > :is(.site-header, .layout, .site-footer)")].reduce((h, el) => h + el.offsetHeight, 0);
function scrollPage(y: number) {
  scroll = clamp(y, 0, Math.max(0, pageHeight() - innerHeight));
  // where position: sticky would put the sidebar
  const side = document.querySelector<HTMLElement>(".side");
  const layout = side?.parentElement;
  if (!side || !layout || innerWidth <= 900) return void (stick = 0);
  const room = layout.offsetTop + layout.offsetHeight - parseFloat(getComputedStyle(layout).paddingBottom) - side.offsetTop - side.offsetHeight;
  stick = clamp(scroll + 2.5 * parseFloat(getComputedStyle(root).fontSize) - side.offsetTop, 0, Math.max(0, room));
}

/* ── controls ──────────────────────────────────────────── */
/** The buttons that fade in and out: the next step towards a page with everything on it. */
function guide(): string[] {
  if (assembling || power === "booting") return [];
  if (held) return faulty(held) ? ["[data-do=putback]"] : [];
  const bad = PARTS.filter(faulty);
  if (bad.length) return caseOpen ? bad.map((id) => `[data-take=${id}]`) : ["[data-do=case]"];
  if (pending().length && !missing().length) return ["[data-do=power]"];
  return opened ? [] : ["[data-do=case]"];
}

function sync() {
  if (!host) return;
  $("[data-do=putback]").textContent = held && faulty(held) ? "Re-assemble" : "Put it back";
  const next = guide();
  for (const b of host.querySelectorAll<HTMLElement>("button")) b.toggleAttribute("data-guide", next.some((sel) => b.matches(sel)));
  button("case", caseOpen ? "Close the case" : "Open the case", caseOpen ? "b" : "a");
  button("power", power === "off" ? "Power on" : "Power off", power === "off" ? "a" : "b");
  button("sound", soundOn() ? "Turn sound off" : "Turn sound on", soundOn() ? "b" : "a");
  button("leave", whole() ? "Back to the site" : "Auto-assemble", whole() ? "b" : "a");
  $("[data-do=leave]").setAttribute("aria-busy", String(assembling));
  $("[data-m=parts]").hidden = !caseOpen;
  $("[data-m=disks]").hidden = caseOpen;
  for (const id of PARTS) {
    const b = $(`[data-take=${id}]`);
    b.dataset.where = where[id];
    b.setAttribute("aria-pressed", String(missing().includes(id)));
    b.setAttribute("aria-label", where[id] === "loose" ? `${Name(id)} (loose)` : Name(id));
  }
  bench.tower.powerLed.color.set(power === "off" ? 0x24381d : 0x00ff41);
  bench.tower.mhz.color.set(power === "off" ? 0x2a2a2a : 0xffffff);
  bench.monitor.led.color.set(power === "off" ? 0xffa020 : 0x00ff41);
}

function act(hit: string) {
  const [kind, id] = hit.split(":");
  if (kind === "screen") {
    if (power === "on") close();
    else if (power === "off") say(`The screen is dark. ${advice()}`);
  }
  else if (kind === "case") caseOpen ? closeCase() : openCase();
  else if (kind === "power") pressPower();
  else if (kind === "part") where[id as PartId] === "desk" ? putBack(id as PartId) : take(id as PartId);
  else if (kind === "disk") insert(id);
  else if (kind === "screw") say("It isn't from anywhere. You checked.");
  else if (kind === "note") say(`${id}.`);
  else if (kind === "lamp") {
    lampOn = !lampOn;
    click("enter");
  }
}

function labelFor(hit: string): string {
  const [kind, id] = hit.split(":");
  if (kind === "part") return where[id as PartId] === "desk" ? `Put the ${NAMES[id as PartId]} back` : `Take out the ${NAMES[id as PartId]}`;
  if (kind === "disk") return `Insert ${$(`[data-disk="${CSS.escape(id)}"]`).dataset.name}`;
  if (kind === "note") return id;
  return { screen: power === "on" ? "Back to the site" : "No picture", case: caseOpen ? "Close the case" : "Open the case", power: power === "off" ? "Power on" : "Power off", lamp: "Lamp", screw: "A screw" }[kind] ?? "";
}

/* ── pointer ───────────────────────────────────────────── */
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const plane = new THREE.Plane();
const grab = new THREE.Vector3();
let hot = "";
let drag: { x: number; y: number; sx: number; sy: number; hit: string; moved: boolean; obj?: THREE.Object3D } | undefined;

function aim(e: PointerEvent) {
  const { w, h } = stage!.size;
  ndc.set((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2);
  ray.setFromCamera(ndc, stage!.camera);
}

function pick(e: PointerEvent): string {
  aim(e);
  const first = ray.intersectObjects(bench.hits, true).find((h) => h.object.visible);
  for (let o: THREE.Object3D | null = first?.object ?? null; o; o = o.parent) {
    if (!o.visible) return "";
    if (o.userData.hit) return o.userData.hit;
    if (o === bench.tower.group && !caseOpen) return "case";
  }
  return "";
}

function hover(e?: PointerEvent, hit = "") {
  const tip = $("[data-m=tip]");
  if (hit !== hot) {
    hot = hit;
    canvas.style.cursor = hit && !hit.startsWith("note:") ? "pointer" : "";
    tip.textContent = hit ? labelFor(hit) : "";
    tip.hidden = !hit;
  }
  if (e && hit) tip.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - tip.offsetWidth - 8)}px, ${e.clientY + 20}px)`;
}

function wirePointer() {
  canvas.addEventListener("pointerdown", (e) => {
    if (blend < 0.9 || leaving) return;
    canvas.setPointerCapture(e.pointerId);
    const hit = pick(e);
    const [kind, id] = hit.split(":");
    const obj = kind === "part" ? bench.parts[id as PartId].obj : kind === "disk" ? bench.disks[id].obj : undefined;
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, hit, moved: false, obj };
    if (obj && held !== id) {
      plane.setFromNormalAndCoplanarPoint(stage!.camera.getWorldDirection(new THREE.Vector3()), obj.position.clone().lerp(stage!.camera.position, 0.18));
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return e.pointerType === "mouse" && blend > 0.9 ? hover(e, pick(e)) : undefined;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
    drag.moved = true;
    hover();
    canvas.style.cursor = "grabbing";
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (held) {
      spin.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(dy * 0.01, dx * 0.01, 0)));
    } else if (drag.obj) {
      aim(e);
      if (ray.ray.intersectPlane(plane, grab)) send(drag.obj, { pos: grab.clone(), quat: drag.obj.quaternion.clone() });
    } else {
      orbit.tYaw = clamp(orbit.tYaw - dx * 0.004, -0.6, 0.6);
      orbit.tPitch = clamp(orbit.tPitch + dy * 0.003, -0.12, 0.6);
    }
  });
  const end = (e: PointerEvent) => {
    if (!drag) return;
    const d = drag;
    drag = undefined;
    hover();
    canvas.style.cursor = "";
    if (e.type === "pointercancel") d.moved = true;
    if (!d.moved) {
      if (held && d.hit !== "power") return d.hit === `part:${held}` ? undefined : setAside();
      return d.hit ? act(d.hit) : undefined;
    }
    if (!d.obj || held) return;
    const [kind, id] = d.hit.split(":");
    const pulled = Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 50 && e.type !== "pointercancel";
    const near = (p: THREE.Vector3, px: number) => {
      const s = p.clone().project(stage!.camera);
      return Math.hypot(((s.x + 1) / 2) * stage!.size.w - e.clientX, ((1 - s.y) / 2) * stage!.size.h - e.clientY) < px;
    };
    const reach = Math.max(110, stage!.size.h * 0.2);
    if (kind === "disk") near(bench.disks[id].slot.pos, reach) ? insert(id) : send(d.obj, bench.disks[id].desk);
    else {
      const part = id as PartId;
      if (where[part] === "desk") near(bench.parts[part].slot.pos, reach) ? putBack(part) : send(d.obj, bench.parts[part].desk);
      else if (pulled) take(part);
      else send(d.obj, where[part] === "loose" ? bench.parts[part].loose : bench.parts[part].slot);
    }
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("pointerleave", () => hover());
  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      if (hot === "screen" && power === "on") scrollPage(scroll + e.deltaY);
      else orbit.tZoom = clamp(orbit.tZoom * (1 + e.deltaY * 0.0006), 0.6, 1);
    },
    { passive: false },
  );
}

/* ── frame ─────────────────────────────────────────────── */
const want = { target: new THREE.Vector3(), yaw: 0, pitch: 0, dist: 1 };
function aimView() {
  const { w, h } = stage!.size;
  const aspect = w / h;
  if (caseOpen) {
    want.target.copy(bench.bench).add(new THREE.Vector3(0.6, -0.6, 0.9));
    Object.assign(want, { yaw: -0.3, pitch: 0.44, dist: 12.6 * Math.max(1, 1.1 / aspect) });
  } else {
    want.target.set(0.55, 1.85, 0.6);
    Object.assign(want, { yaw: 0.05, pitch: 0.3, dist: 16.4 * Math.max(1, 1.35 / aspect) });
  }
}

/** Loose parts make contact now and then: a spark, a twitch, and the picture jumps. Never more than twice a second. */
function crackle(now: number) {
  const { group, light } = bench.spark;
  if (sparking.id && (now > sparking.until || where[sparking.id] !== "loose" || movers.has(bench.parts[sparking.id].obj))) {
    const { obj, loose: rest } = bench.parts[sparking.id];
    if (where[sparking.id] === "loose" && !movers.has(obj)) obj.position.copy(rest.pos);
    sparking.id = undefined;
    light.intensity = 0;
    group.children.forEach((o) => o !== light && (o.visible = false));
    delete root.dataset.spark;
  }
  if (still.matches || power === "off" || leaving || !caseOpen || blocked() || now < sparking.next) return;
  const ready = loose().filter((id) => !movers.has(bench.parts[id].obj));
  if (!ready.length) return;
  const id = ready[Math.floor(Math.random() * ready.length)];
  const { obj, slot, gate, loose: rest } = bench.parts[id];
  Object.assign(sparking, { id, until: now + 90, next: now + 600 + Math.random() * 1300 });
  obj.position.lerpVectors(rest.pos, slot.pos, 0.6);
  group.position.subVectors(gate.pos, slot.pos).setLength(id === "hdd" ? 0.6 : 0.42).add(slot.pos); // on its near edge
  group.rotation.set(Math.random() * 6, Math.random() * 6, 0);
  group.children.forEach((o) => (o.visible = true));
  light.intensity = 9;
  root.dataset.spark = "";
  tone(1800 + Math.random() * 900, 0.012);
}

const pose: Pose = { pos: new THREE.Vector3(), quat: new THREE.Quaternion() };
const look = new THREE.Matrix4();
const UP = new THREE.Vector3(0, 1, 0);
function aimCamera(dt: number, snap = false) {
  aimView();
  const k = snap || still.matches ? 1 : 1 - Math.exp(-dt * 4);
  view.target.lerp(want.target, k);
  for (const key of ["yaw", "pitch", "dist"] as const) view[key] += (want[key] - view[key]) * k;
  const o = snap || still.matches ? 1 : 1 - Math.exp(-dt * 10);
  orbit.yaw += (orbit.tYaw - orbit.yaw) * o;
  orbit.pitch += (orbit.tPitch - orbit.pitch) * o;
  orbit.zoom += (orbit.tZoom - orbit.zoom) * o;
  const yaw = view.yaw + orbit.yaw;
  const pitch = clamp(view.pitch + orbit.pitch, 0.04, 1.1);
  // the further round you go, the closer you stand: the end of the desk and the floor stay out of the picture
  const dist = view.dist * Math.min(orbit.zoom, 1 - 0.12 * Math.min(1, Math.abs(orbit.yaw) / 0.6));
  pose.pos.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(dist).add(view.target);
  pose.quat.setFromRotationMatrix(look.lookAt(pose.pos, view.target, UP));
  const t = blend < 0.5 ? 4 * blend ** 3 : 1 - (-2 * blend + 2) ** 3 / 2;
  const cam = stage!.camera;
  cam.position.lerpVectors(from.pos, pose.pos, t);
  cam.quaternion.slerpQuaternions(from.quat, pose.quat, t);
  cam.updateMatrixWorld(true);
}

function frame(now: number) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  blend = clamp(blend + (still.matches ? 1 : dt / 1.9) * (leaving ? -1 : 1), 0, 1);
  if (leaving && blend === 0) return finish();
  aimCamera(dt);
  if (hintLoose && blend === 1) {
    hintLoose = false;
    if (!caseOpen && power === "on") say(loose().length ? "Something in there is loose. Open the case." : advice());
  }
  if (held && !(drag?.moved && !drag.obj)) {
    const m = movers.get(bench.parts[held].obj);
    if (m) m.queue[m.queue.length - 1] = handPose(held);
    else send(bench.parts[held].obj, handPose(held));
  }
  const moving = movers.size > 0 || panelMoving(); // shadows are only redrawn when something moves
  movePanel(dt);
  moveAll(dt);
  crackle(now);
  const psu = bench.parts.psu.obj;
  const { plugged, loose: dangling } = psu.userData.leads as Record<string, THREE.Object3D>;
  plugged.visible = where.psu === "in" && !movers.has(psu);
  dangling.visible = !plugged.visible;

  const { lights, room, tower } = bench;
  const ease = (light: { intensity: number }, to: number) => (light.intensity += (to - light.intensity) * (1 - Math.exp(-dt * 12)));
  ease(lights.lampLight, lampOn ? 22 : 0);
  ease(lights.key, lampOn ? 260 : 45);
  ease(lights.hemi, lampOn ? 0.75 : 0.4);
  ease(lights.inside, caseOpen ? 5 : 0);
  ease(lights.glow, power === "off" ? 0 : lampOn ? 3 : 9);
  room.bulb.color.set(lampOn ? 0xffe2a0 : 0x5a5347);
  if (!still.matches) {
    room.modemLeds.forEach((m, i) => m.color.set(i === 0 || Math.sin(now * 0.004 * (i + 1.3)) + Math.sin(now * 0.0071 * (i + 2)) > 0.35 ? 0x3dff6a : 0x0c3318));
  }
  const busy = reading && !still.matches ? Math.sin(now * 0.03) > -0.3 : Boolean(reading);
  tower.driveLed.color.set(busy ? 0xffb020 : 0x24381d);

  placePage();
  stage!.renderer.shadowMap.needsUpdate = moving || movers.size > 0;
  stage!.render(bench.scene);
}

/* ── in and out ────────────────────────────────────────── */
function onKey(e: KeyboardEvent) {
  // the site's shortcuts belong to the page, and the page is over there
  e.stopPropagation();
  if (e.key !== "Escape" || e.repeat) return;
  e.preventDefault();
  if (held) setAside();
  else if (caseOpen) closeCase();
  else if (power === "on") close();
  else if (power === "off") assemble();
}

function onResize() {
  page = innerWidth;
  stage!.resize(page);
  from = stage!.pagePose(bench.monitor.screen);
}

function onSwap() {
  scroll = stick = 0;
  if (picture !== null) display(picture);
  dressPage();
}

function reset() {
  for (const id of PARTS) {
    where[id] = faulty(id) ? "loose" : "in";
    const { obj, slot, loose: askew } = bench.parts[id];
    const at = where[id] === "loose" ? askew : slot;
    obj.position.copy(at.pos);
    obj.quaternion.copy(at.quat);
  }
  for (const d of Object.values(bench.disks)) {
    d.obj.position.copy(d.desk.pos);
    d.obj.quaternion.copy(d.desk.quat);
  }
  Object.assign(panel, { at: 0, speed: 0 });
  placePanel();
  movers.clear();
  held = reading = undefined;
  caseOpen = opened = apart = leaving = assembling = false;
  hintLoose = looseParts().length > 0;
  power = "on";
  blend = 0;
  Object.assign(orbit, { yaw: 0, pitch: 0, zoom: 1, tYaw: 0, tPitch: 0, tZoom: 1 });
}

function mountUi() {
  const template = document.querySelector<HTMLTemplateElement>("#machine-ui")!;
  host = document.createElement("div");
  host.className = "machine";
  host.setAttribute("role", "dialog");
  host.setAttribute("aria-modal", "true");
  host.setAttribute("aria-label", "The machine this site runs on");
  host.append(template.content.cloneNode(true));
  canvas = $<HTMLCanvasElement>("canvas");
  host.addEventListener("click", (e) => {
    const el = (e.target as Element).closest<HTMLElement>("[data-do], [data-take], [data-disk], a[href]");
    if (!el || leaving) return;
    if (el.dataset.take) {
      const id = el.dataset.take as PartId;
      return where[id] === "in" || where[id] === "loose" ? take(id) : where[id] === "hand" ? setAside() : putBack(id);
    }
    if (el.dataset.disk) return void insert(el.dataset.disk);
    if (el instanceof HTMLAnchorElement) {
      if (el.host !== location.host || el.protocol === "mailto:") return;
      e.preventDefault();
      const href = el.href;
      return void assemble(href);
    }
    const what = el.dataset.do;
    if (what === "leave") whole() ? close() : assemble();
    else if (what === "case") caseOpen ? closeCase() : openCase();
    else if (what === "power") pressPower();
    else if (what === "aside") setAside();
    else if (what === "putback" && held) putBack(held);
    else if (what === "sound") {
      setSound(!soundOn());
      sync();
    }
  });
}

export async function openMachine() {
  if (open) return;
  open = true;
  try {
    if (!stage) {
      await Promise.all([document.fonts.load("700 20px OpenMono"), document.fonts.load("600 20px OpenMono"), document.fonts.load("500 20px OpenMono"), document.fonts.load("32px VT323")]);
      mountUi();
      const next = createStage(canvas);
      bench = buildScene(JSON.parse($("[data-m=projects]").textContent!));
      bakeScene(bench);
      stage = next;
      wirePointer();
    }
  } catch (err) {
    open = false;
    host = undefined;
    throw err;
  }
  reset();
  page = root.clientWidth;
  scroll = scrollY;
  measureStick();
  stage.resize(page);
  from = stage.pagePose(bench.monitor.screen);
  aimCamera(0, true);
  root.append(host!);
  $("[data-m=card]").hidden = true;
  say("");
  stage.renderer.shadowMap.needsUpdate = true;
  sync();
  syncSound();
  dressPage();
  last = performance.now();
  raf = requestAnimationFrame(frame);
  addEventListener("keydown", onKey, true);
  addEventListener("resize", onResize);
  document.addEventListener("astro:after-swap", onSwap);
  $("[data-do=case]").focus({ preventScroll: true });
}

function close() {
  if (!open || leaving) return;
  run++;
  job++;
  leaving = true;
  hover();
  release();
  display(null);
  host!.classList.add("is-leaving");
}

function finish() {
  cancelAnimationFrame(raf);
  removeEventListener("keydown", onKey, true);
  removeEventListener("resize", onResize);
  document.removeEventListener("astro:after-swap", onSwap);
  const y = scroll;
  host!.remove();
  host!.classList.remove("is-leaving");
  undressPage();
  scrollTo({ top: y, behavior: "instant" });
  document.querySelector<HTMLElement>(".dock__button")?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  open = leaving = false;
}
