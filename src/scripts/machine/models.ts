// The workbench: a beige tower, its monitor and the old parts around them. Everything is boxes and drawn textures, no model files.
// 1 unit is 10 cm. The desk top is y = 0, the camera looks towards -z.
import * as THREE from "three";
import { C, box, cable, drawn, drop, faces, mat, mesh, pcbTexture, random, rect, text, texture, tube, type Mat } from "./kit";
import { bake } from "./bake";
import { buildDecor } from "./decor";
import { diskColors } from "./colors";

export type PartId = "cpu" | "ram" | "hdd" | "nic" | "psu";
export type Pose = { pos: THREE.Vector3; quat: THREE.Quaternion };
export type Part = { obj: THREE.Group; slot: Pose; /** straight in its slot, but not all the way in */ loose: Pose; /** just outside the case, on the way in or out */ gate: Pose; desk: Pose; /** how it faces the camera in the hand */ show: THREE.Quaternion };
export type Disk = { obj: THREE.Group; desk: Pose; gate: Pose; slot: Pose };

/** The picture: 4:3, like the tubes were. */
export const SCREEN = { w: 2.92, h: 2.19 };

/* ── the parts you can pull ────────────────────────────── */
function buildCpu() {
  const g = new THREE.Group();
  const top = drawn(128, 128, (c) => {
    rect(c, "#6d5a66", 0, 0, 128, 128);
    rect(c, "#d8a93a", 30, 30, 68, 68);
    rect(c, "#f0cf70", 30, 30, 68, 4);
    drop(c, 46, 38, 3, { "#": "#7a5710", o: "#7a5710", s: "#5e420a" });
    text(c, "VDAC", 45, 88, 15, "#5e420a", 700);
    text(c, "686-33 MHz", 22, 20, 14, "#d8cdd4");
    rect(c, "#d8a93a", 6, 112, 10, 10);
  });
  box(0.72, 0.08, 0.72, faces(0x6d5a66, 2, top), 0, 0, 0, g);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if (i < 2 || i > 6 || j < 2 || j > 6) box(0.02, 0.09, 0.02, C.gold, -0.3 + i * 0.075, -0.08, -0.3 + j * 0.075, g);
  return g;
}

function buildRam() {
  const g = new THREE.Group();
  for (const z of [-0.12, 0.12]) {
    const front = drawn(256, 72, (c) => {
      rect(c, "#1f6b43", 0, 0, 256, 72);
      for (let i = 0; i < 8; i++) {
        rect(c, "#232523", 9 + i * 30.5, 12, 24, 34);
        rect(c, "#8b8f88", 12 + i * 30.5, 18, 14, 2);
        rect(c, "#8b8f88", 12 + i * 30.5, 23, 10, 2);
      }
      for (let i = 0; i < 40; i++) rect(c, "#d8a93a", 4 + i * 6.3, 60, 4, 12);
    });
    const m = [mat(C.pcb), mat(C.pcb), mat(C.pcb), mat(C.gold), front, front];
    box(1.25, 0.36, 0.04, m, 0, 0, z, g);
    const chip = drawn(44, 68, (c) => {
      rect(c, "#34373a", 0, 0, 44, 68);
      rect(c, "#aab0a8", 8, 14, 28, 4);
      rect(c, "#aab0a8", 8, 24, 20, 4);
      rect(c, "#7fa300", 8, 48, 8, 8);
    });
    for (let i = 0; i < 8; i++) box(0.11, 0.17, 0.03, faces(0x34373a, 4, chip), -0.545 + i * 0.149, 0.035, z + 0.03, g);
  }
  return g;
}

function buildHdd() {
  const g = new THREE.Group();
  const label = drawn(256, 366, (c) => {
    rect(c, "#a4a9a5", 0, 0, 256, 366);
    rect(c, "#8a8f8b", 0, 0, 256, 30);
    rect(c, "#ece7d2", 24, 60, 208, 210);
    drop(c, 38, 74, 4);
    text(c, "VDAC", 100, 100, 32, "#22261f", 700);
    text(c, "Hard disk", 100, 120, 15, "#22261f");
    rect(c, "#b5402c", 24, 138, 208, 6);
    ["540 MB", "1048 cyl  16 heads", "Do not drop", "Contents: experience"].forEach((s, i) => text(c, s, 38, 170 + i * 25, 15, "#22261f", 500, 182));
    for (const [x, y] of [[14, 44], [242, 44], [14, 352], [242, 352], [14, 200], [242, 200]]) {
      c.fillStyle = "#5c615d";
      c.beginPath();
      c.arc(x, y, 6, 0, 7);
      c.fill();
    }
  });
  box(1.0, 0.24, 1.45, faces(C.steel, 2, label), 0, 0, 0, g);
  box(0.94, 0.04, 1.36, pcbTexture(128, 180, 77), 0, -0.13, 0, g);
  box(0.5, 0.1, 0.05, C.black, -0.18, -0.06, -0.74, g);
  return g;
}

function buildNic() {
  const g = new THREE.Group();
  const m = pcbTexture(300, 150, 41, "#1c5a6b", "#2f8094");
  box(1.5, 0.72, 0.04, [mat(0x1c5a6b), mat(0x1c5a6b), mat(0x1c5a6b), mat(0x1c5a6b), m, m], 0, 0.06, 0, g);
  box(0.9, 0.1, 0.04, C.gold, -0.2, -0.33, 0, g);
  const chip = drawn(128, 128, (c) => {
    rect(c, "#232523", 0, 0, 128, 128);
    text(c, "VDAC", 14, 50, 32, "#b9beb4");
    text(c, "NE2000", 14, 80, 24, "#b9beb4", 500);
    rect(c, "#4a4d49", 12, 100, 12, 12);
  });
  box(0.36, 0.36, 0.06, faces(C.chip, 4, chip), -0.05, 0.1, 0.05, g);
  box(0.3, 0.13, 0.06, C.chip, -0.5, 0.2, 0.05, g);
  box(0.3, 0.13, 0.06, C.chip, -0.5, -0.02, 0.05, g);
  for (let i = 0; i < 4; i++) tube(0.035, 0.12, [mat(C.gold), mat(C.steel), mat(C.steel)], 0.28 + (i % 2) * 0.12, 0.25 - Math.floor(i / 2) * 0.2, 0.06, g).rotation.x = Math.PI / 2;
  box(0.24, 0.24, 0.2, C.steel, 0.63, 0.0, 0.12, g);
  box(0.03, 0.95, 0.24, C.steel, 0.77, 0.08, 0.09, g);
  box(0.01, 0.14, 0.14, C.black, 0.79, 0.0, 0.12, g);
  tube(0.045, 0.02, C.gold, 0.79, 0.3, 0.12, g).rotation.z = Math.PI / 2;
  return g;
}

// where the power lead goes into the motherboard, and where the supply sits (tower coordinates)
const PLUG = { x: 0.7, y: 2.45, z: -0.59 };
const PSU_AT: [number, number, number] = [0.08, 3.62, -1.25];

function buildPsu() {
  const g = new THREE.Group();
  const label = drawn(280, 180, (c) => {
    rect(c, "#969b97", 0, 0, 280, 180);
    rect(c, "#ece7d2", 60, 24, 196, 132);
    text(c, "200 W", 74, 66, 38, "#22261f", 700);
    text(c, "Switching power supply", 74, 90, 13, "#22261f", 500, 170);
    rect(c, "#d8a93a", 60, 104, 196, 26);
    text(c, "No user parts inside", 74, 122, 14, "#22261f", 600, 170);
    for (let i = 0; i < 9; i++) rect(c, "#3d423e", 14, 26 + i * 15, 32, 6);
  });
  box(1.5, 0.95, 1.45, faces(C.steel, 1, label), 0, 0, 0, g);
  const fan = drawn(128, 128, (c) => {
    rect(c, "#8f948f", 0, 0, 128, 128);
    c.fillStyle = "#1b1c1a";
    c.beginPath();
    c.arc(64, 64, 54, 0, 7);
    c.fill();
    c.strokeStyle = "#8f948f";
    c.lineWidth = 5;
    for (const r of [14, 28, 42]) c.beginPath(), c.arc(64, 64, r, 0, 7), c.stroke();
    rect(c, "#8f948f", 61, 8, 6, 112);
    rect(c, "#8f948f", 8, 61, 112, 6);
  });
  mesh(new THREE.PlaneGeometry(0.85, 0.85), fan, 0.1, 0, -0.728, g).rotation.y = Math.PI;
  // two leads: one plugged into the board, one hanging loose for when the supply is out
  const plugged = new THREE.Group();
  const loose = new THREE.Group();
  const [px, py, pz] = [PLUG.x - PSU_AT[0], PLUG.y - PSU_AT[1], PLUG.z - PSU_AT[2]];
  [C.red, C.gold, C.black, C.blue].forEach((color, i) => {
    const o = i * 0.09;
    const from: [number, number, number] = [0.1 + o, -0.3, 0.7];
    cable([from, [0.08 + o, -0.38, 0.92], [0.05 + o * 0.6, -0.72, 0.95], [0.1 + o * 0.3, py + 0.25 - o, pz + 0.12], [px - 0.1, py + 0.16 - i * 0.107, pz]], 0.032, color, plugged);
    cable([from, [0.1 + o, -0.38, 0.92], [0.11 + o * 0.8, -0.3, 1.1], [0.13 + o * 0.7, -0.38, 1.28]], 0.032, color, loose);
  });
  box(0.16, 0.5, 0.14, C.cream, px, py, pz, plugged);
  box(0.36, 0.14, 0.16, C.cream, 0.23, -0.4, 1.34, loose);
  box(0.42, 0.16, 0.05, C.black, 0.235, -0.3, 0.735, g); // where the leads leave the supply
  loose.visible = false;
  g.add(plugged, loose);
  g.userData.leads = { plugged, loose };
  return g;
}

/* ── floppy disks ──────────────────────────────────────── */
function buildDisk(name: string, years: string, color: string) {
  const g = new THREE.Group();
  const top = drawn(180, 188, (c) => {
    rect(c, "#2b2e33", 0, 0, 180, 188);
    rect(c, "#b9beb9", 46, 0, 88, 56);
    rect(c, "#2b2e33", 98, 8, 22, 40);
    rect(c, "#ece7d2", 18, 74, 144, 114);
    rect(c, color, 18, 74, 144, 22);
    text(c, name, 28, 134, 34, "#22261f", 700, 126);
    text(c, years, 28, 160, 15, "#4b5046", 500, 126);
    rect(c, "#15171a", 4, 172, 9, 9);
  });
  box(0.9, 0.045, 0.94, faces(0x2b2e33, 2, top), 0, 0, 0, g);
  return g;
}

/* ── monitor ───────────────────────────────────────────── */
function rounded(shape: THREE.Shape | THREE.Path, w: number, h: number, r: number) {
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y).lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r).lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h).lineTo(x + r, y + h).quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function buildMonitor() {
  const g = new THREE.Group();
  const frame = new THREE.Shape();
  rounded(frame, 3.64, 3.16, 0.12);
  const opening = rounded(new THREE.Path(), SCREEN.w, SCREEN.h, 0.09) as THREE.Path;
  // the picture sits a little above the middle; the chin holds the buttons
  frame.holes.push(new THREE.Path(opening.getPoints(6).map((p) => new THREE.Vector2(p.x, p.y + 0.14))));
  const bezel = new THREE.ExtrudeGeometry(frame, { depth: 0.32, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 4 });
  mesh(bezel, C.beige, 0, 0, 0, g);
  box(3.5, 3.02, 0.9, C.beige, 0, 0, -0.45, g);
  const back = mesh(new THREE.CylinderGeometry(1.25, 2.38, 1.5, 4, 1), C.beigeDark, 0, -0.05, -1.6, g);
  back.rotation.set(-Math.PI / 2, Math.PI / 4, 0, "XYZ");
  for (let i = 0; i < 9; i++) box(2.4, 0.03, 0.02, C.beigeDark, 0, 1.52, -0.2 - i * 0.075, g);
  // chin: badge, knobs, power light
  const badge = drawn(160, 40, (c) => {
    rect(c, "#cfc4a4", 0, 0, 160, 40);
    drop(c, 6, 3, 3);
    text(c, "vdac 14s", 50, 28, 23, "#4a4534", 700);
  });
  mesh(new THREE.PlaneGeometry(0.72, 0.18), badge, -1.25, -1.33, 0.372, g).castShadow = false;
  for (let i = 0; i < 3; i++) tube(0.07, 0.08, C.beigeDark, 0.55 + i * 0.24, -1.33, 0.38, g).rotation.x = Math.PI / 2;
  const led = new THREE.MeshBasicMaterial({ color: 0x00ff41 });
  box(0.09, 0.05, 0.03, led, 1.6, -1.33, 0.37, g);
  // the page shows through here: this mesh erases the canvas down to transparent, but still writes depth
  const hole = new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0, transparent: true, blending: THREE.NoBlending });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), hole);
  screen.position.set(0, 0.14, 0.26);
  screen.renderOrder = -1;
  g.add(screen);
  const glare = texture(128, 96, (c) => {
    const grad = c.createLinearGradient(0, 0, 90, 96);
    grad.addColorStop(0, "rgba(255,240,210,.20)");
    grad.addColorStop(0.32, "rgba(255,240,210,.05)");
    grad.addColorStop(0.33, "rgba(255,240,210,0)");
    c.fillStyle = grad;
    c.fillRect(0, 0, 128, 96);
  });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), new THREE.MeshBasicMaterial({ map: glare, transparent: true, depthWrite: false }));
  glass.position.set(0, 0.14, 0.27);
  glass.userData.hit = "screen";
  g.add(glass);
  // foot
  tube(0.95, 0.12, C.beigeDark, 0, -1.92, -0.7, g, 0.85, 24);
  tube(0.55, 0.3, C.beige, 0, -1.72, -0.7, g, 0.7, 20);
  g.position.set(-1.75, 1.98, 0.1);
  g.rotation.y = 0.07;
  return { group: g, screen, led };
}

/* ── tower: front is +z, the open side is -x ───────────── */
const TOWER = { w: 1.9, h: 4.2, d: 4.1 };

function buildTower() {
  const g = new THREE.Group();
  const { w, h, d } = TOWER;
  const inside = 0x9ba09b;
  const y0 = 0.12;
  box(w, 0.06, d, inside, 0, y0, 0, g);
  box(w, 0.07, d, C.beige, 0, h + y0, 0, g);
  box(0.06, h, d, [mat(C.beige), mat(inside), mat(inside), mat(inside), mat(inside), mat(inside)], w / 2 - 0.03, h / 2 + y0, 0, g);
  box(w, h, 0.05, inside, 0, h / 2 + y0, -d / 2 + 0.025, g);
  for (const x of [-0.75, 0.75]) for (const z of [-1.7, 1.7]) tube(0.12, 0.12, C.black, x, 0.06, z, g);
  // rails the side panel screws onto
  for (const [ry, rz, rh, rd] of [[h / 2, d / 2 - 0.06, h, 0.12], [h / 2, -d / 2 + 0.06, h, 0.12], [h - 0.03, 0, 0.1, d], [0.05, 0, 0.1, d]]) box(0.04, rh, rd, C.steel, -w / 2 + 0.03, ry + y0, rz, g);

  // front bezel
  const f = d / 2 + 0.11;
  box(w + 0.08, h + 0.12, 0.22, C.beige, 0, h / 2 + y0, d / 2 + 0.11, g);
  const front = (bw: number, bh: number, bd: number, m: Mat, x: number, y: number, z = 0.11) => box(bw, bh, bd, m, x, y + y0, f + z, g);
  front(1.6, 0.44, 0.04, C.beigeLight, 0, 3.8); // CD drive
  front(1.42, 0.1, 0.05, C.beigeDark, 0, 3.86);
  front(0.12, 0.06, 0.07, C.beige, 0.62, 3.68);
  front(1.6, 0.44, 0.04, C.beigeLight, 0, 3.32); // empty bay
  front(1.16, 0.3, 0.05, C.beigeLight, 0, 2.86); // floppy drive
  front(0.98, 0.06, 0.06, C.black, 0, 2.9);
  front(0.14, 0.07, 0.09, C.beigeDark, 0.4, 2.78);
  const driveLed = new THREE.MeshBasicMaterial({ color: 0x24381d });
  front(0.07, 0.04, 0.06, driveLed, -0.45, 2.78);
  // clock speed in MHz, as 486 towers showed it
  const mhz = drawn(96, 48, (c) => {
    rect(c, "#1a0d08", 0, 0, 96, 48);
    text(c, "24", 30, 38, 38, "#ff6a2a", 700);
  });
  front(0.42, 0.22, 0.03, faces(C.black, 4, mhz), -0.45, 2.25);
  const powerLed = new THREE.MeshBasicMaterial({ color: 0x00ff41 });
  front(0.08, 0.05, 0.04, powerLed, -0.1, 2.32);
  const power = new THREE.Group();
  power.position.set(0.42, 2.25 + y0, f + 0.13);
  box(0.4, 0.4, 0.06, C.beigeDark, 0, 0, -0.02, power);
  const button = box(0.3, 0.3, 0.12, C.beigeLight, 0, 0, 0.04, power);
  box(0.03, 0.12, 0.01, C.black, 0, 0, 0.105, power);
  g.add(power);
  for (let i = 0; i < 10; i++) front(1.4, 0.05, 0.02, C.beigeDark, 0, 0.45 + i * 0.13);

  // drive cage and the drives that stay put
  box(1.6, 0.42, 1.6, C.steel, 0.05, 3.8 + y0, 1.2, g);
  box(1.1, 0.28, 1.45, C.steelDark, 0.05, 2.86 + y0, 1.28, g);
  box(1.3, 0.04, 1.6, C.steel, 0.1, 2.05 + y0, 1.2, g);
  box(1.3, 0.04, 1.6, C.steel, 0.1, 2.6 + y0, 1.2, g);

  // motherboard on the far wall
  const board = pcbTexture(512, 560, 9);
  const bx = w / 2 - 0.12;
  box(0.05, 2.75, 2.5, faces(C.pcbDark, 1, board), bx, 1.6 + y0, -0.65, g);
  const on = (hh: number, dd: number, tall: number, m: Mat, y: number, z: number) => box(tall, hh, dd, m, bx - 0.025 - tall / 2, y + y0, z, g);
  on(0.86, 0.86, 0.07, C.cream, 2.3, -1.2); // CPU socket
  for (const z of [-0.36, -0.12]) on(1.4, 0.1, 0.09, C.cream, 2.15, z); // memory slots
  for (const [i, y] of [1.35, 1.05, 0.75, 0.45].entries()) on(0.1, 1.2, 0.12, i < 2 ? C.cream : C.black, y, -1.15);
  on(0.56, 0.17, 0.08, C.cream, PLUG.y, PLUG.z); // power socket
  on(0.34, 0.34, 0.05, C.chip, 1.3, 0.15);
  on(0.3, 0.3, 0.05, C.chip, 0.75, 0.0);
  on(0.2, 0.5, 0.05, C.chip, 0.4, 0.2);
  for (let i = 0; i < 5; i++) tube(0.055, 0.2, [mat(C.blue), mat(C.steel), mat(C.steel)], bx - 0.12, 1.75 + y0 - i * 0.03, 0.12 + i * 0.13, g).rotation.z = Math.PI / 2;
  tube(0.13, 0.05, C.steel, bx - 0.05, 0.95 + y0, 0.35, g).rotation.z = Math.PI / 2; // battery
  // ribbon cables from the drives to the board
  const ribbon = (pts: [number, number, number][], color: number) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const strip = new THREE.ExtrudeGeometry(rounded(new THREE.Shape(), 0.03, 0.55, 0.01) as THREE.Shape, { steps: 24, extrudePath: curve, bevelEnabled: false });
    mesh(strip, color, 0, 0, 0, g);
  };
  ribbon([[0.2, 2.9 + y0, 0.55], [0.3, 2.85 + y0, 0.3], [0.45, 2.5 + y0, 0.35], [0.78, 1.95 + y0, 0.42]], 0xb9b4a4);

  const YAW = 0.74; // turned so both the open side and the drives face the chair
  g.position.set(3.0, 0, -0.35);
  g.rotation.y = YAW;
  g.updateMatrixWorld(true);

  // side panel, its origin in the middle
  const panel = new THREE.Group();
  box(0.05, h - 0.02, d - 0.02, C.beige, 0, 0, 0, panel);
  for (let i = 0; i < 8; i++) box(0.01, 0.04, 1.1, C.beigeDark, -0.03, -1.4 + i * 0.12, -0.9, panel);
  for (const y of [-1.9, 1.9]) tube(0.05, 0.03, C.steel, -0.03, y, -1.9, panel).rotation.z = Math.PI / 2;

  return { group: g, panel, power, button, powerLed, driveLed, mhz, y0 };
}

/* ── the room ──────────────────────────────────────────── */
function buildRoom(scene: THREE.Scene) {
  const g = new THREE.Group();
  scene.add(g);
  const wood = drawn(1024, 512, (c) => {
    const r = random(5);
    rect(c, "#80502f", 0, 0, 1024, 512);
    for (let i = 0; i < 260; i++) rect(c, r() < 0.5 ? "rgba(60,30,14,.16)" : "rgba(190,130,80,.10)", r() * 1024 - 200, r() * 512, 200 + r() * 600, 1 + r() * 3);
    for (const y of [128, 256, 384]) rect(c, "#4c2c17", 0, y, 1024, 3);
  });
  box(26, 0.25, 6.9, faces(C.wood, 2, wood), 0.6, -0.125, 0.85, g);
  box(26, 12, 0.2, 0x3d2414, 0.6, -6.25, 4.1, g); // front of the workbench
  // pegboard
  const peg = texture(64, 64, (c) => {
    rect(c, "#b58a58", 0, 0, 64, 64);
    rect(c, "rgba(90,55,25,.12)", 0, 20, 64, 12);
    c.fillStyle = "#53371e";
    c.beginPath();
    c.arc(32, 32, 5, 0, 7);
    c.fill();
  });
  peg.wrapS = peg.wrapT = THREE.RepeatWrapping;
  peg.repeat.set(72, 48);
  const wall = mesh(new THREE.PlaneGeometry(36, 24), new THREE.MeshLambertMaterial({ map: peg }), 0.6, 10, -2.6, g);
  wall.castShadow = false;
  const bz = -2.5;

  // hanging on the wall
  const coils = new THREE.Group(); // spare cables on a peg, clear of the shelf bracket
  coils.position.set(-4.35, 4.12, bz);
  g.add(coils);
  tube(0.035, 0.5, C.steel, 0, 0, 0.2, coils, 0.035, 8).rotation.x = Math.PI / 2;
  for (const [i, color] of [0xb9b4a4, C.red, C.blue].entries()) {
    const r = 0.4 + i * 0.04;
    const tilt = (i - 1) * 0.3;
    const ring = mesh(new THREE.TorusGeometry(r, 0.05, 6, 28), color, Math.sin(tilt) * r * 1.2, -Math.cos(tilt) * r * 1.2 + 0.08, 0.1 + i * 0.12, coils);
    ring.rotation.z = tilt;
    ring.scale.y = 1.2;
  }
  // screwdrivers on hooks
  [C.red, 0xd3a53a, C.blue].forEach((color, i) => {
    tube(0.1, 0.5, color, -6.6 + i * 0.4, 3.9, bz + 0.14, g, 0.08, 8);
    tube(0.03, 0.75, C.steel, -6.6 + i * 0.4, 3.3, bz + 0.14, g, 0.03, 6);
  });

  // on the desk: keyboard, mouse, mug, a tray of loose bits
  const kb = new THREE.Group();
  kb.position.set(-1.75, 0.08, 2.35);
  kb.rotation.set(0.05, 0.05, 0);
  g.add(kb);
  box(3.3, 0.14, 1.15, C.beige, 0, 0, 0, kb);
  const key = new THREE.InstancedMesh(new THREE.BoxGeometry(0.155, 0.1, 0.155), new THREE.MeshLambertMaterial(), 90);
  key.castShadow = key.receiveShadow = true;
  const m4 = new THREE.Matrix4();
  for (let r = 0; r < 5; r++) for (let i = 0; i < 18; i++) {
    const n = r * 18 + i;
    m4.setPosition(-1.5 + i * 0.176 + (i > 13 ? 0.04 : 0), 0.11, -0.4 + r * 0.19);
    key.setMatrixAt(n, m4);
    key.setColorAt(n, new THREE.Color(r === 0 && i === 0 ? 0x7fa300 : i === 0 || i > 12 ? C.beigeDark : C.cream));
  }
  kb.add(key);
  cable([[-1.75, 0.08, 1.75], [-1.7, 0.05, 1.3], [-1.2, 0.05, 0.9], [-0.6, 0.05, 0.2], [0.3, 0.05, -1.2], [0.8, 0.12, -2.05], [1.4, 0.6, -1.66]], 0.04, C.beigeDark, g);
  box(1.5, 0.03, 1.3, 0x35503f, 0.95, 0.015, 2.5, g).rotation.y = -0.05;
  const mouse = new THREE.Group();
  mouse.position.set(0.95, 0.12, 2.45);
  mouse.rotation.y = 0.2;
  g.add(mouse);
  box(0.42, 0.18, 0.68, C.beige, 0, 0, 0, mouse);
  for (const mx of [-0.105, 0.105]) box(0.19, 0.04, 0.26, C.beigeLight, mx, 0.1, -0.2, mouse);
  cable([[0.88, 0.12, 2.1], [0.8, 0.05, 1.7], [0.95, 0.04, 1.2], [0.7, 0.04, 0.3], [0.55, 0.04, -0.9], [0.95, 0.12, -2.0], [1.5, 0.5, -1.76]], 0.03, C.beigeDark, g);
  cable([[-1.6, 1.4, -2.0], [-1.0, 0.7, -2.4], [0.2, 0.1, -2.3], [1.0, 0.5, -2.15], [1.45, 1.1, -1.7]], 0.05, 0x2b2e33, g);
  const { modemLeds, notes } = buildDecor(g);

  // desk lamp: click it
  const lamp = new THREE.Group();
  lamp.position.set(-6.7, 0, -0.7);
  g.add(lamp);
  const green = 0x2f5b46;
  tube(0.6, 0.12, green, 0, 0.06, 0, lamp, 0.55, 24);
  const arm = (a: [number, number, number], b: [number, number, number]) => cable([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], 0.05, C.steel, lamp);
  arm([0, 0.1, 0], [-0.35, 2.0, 0]);
  arm([-0.35, 2.0, 0], [0.75, 3.7, 0.5]);
  const shade = mesh(new THREE.CylinderGeometry(0.2, 0.62, 0.75, 20, 1, true), new THREE.MeshLambertMaterial({ color: green, side: THREE.DoubleSide }), 0.95, 3.6, 0.6, lamp);
  shade.rotation.set(-0.35, 0, 0.55);
  const bulb = new THREE.MeshBasicMaterial({ color: 0xffe2a0 });
  mesh(new THREE.SphereGeometry(0.2, 12, 8), bulb, 1.05, 3.42, 0.66, lamp).castShadow = false;

  // blue mat where the parts you pull out end up
  const antistatic = drawn(512, 200, (c) => {
    rect(c, "#2c5470", 0, 0, 512, 200);
    c.strokeStyle = "#3f7090";
    for (let i = 0; i < 26; i++) c.strokeRect(i * 20, -1, 0.1, 202), i < 11 && c.strokeRect(-1, i * 20, 514, 0.1);
    c.strokeStyle = "#8fb4c6";
    c.lineWidth = 3;
    c.strokeRect(7, 7, 498, 186);
  });
  box(6.1, 0.03, 1.75, faces(0x24465e, 2, antistatic), 5.0, 0.015, 2.75, g);
  return { group: g, lamp, bulb, modemLeds, notes };
}

/* ── all together ──────────────────────────────────────── */
export function buildScene(projects: { slug: string; name: string; years: string }[]) {
  const scene = new THREE.Scene();
  scene.background = null;
  const room = buildRoom(scene);
  const monitor = buildMonitor();
  scene.add(monitor.group);
  const tower = buildTower();
  scene.add(tower.group);

  const world = (x: number, y: number, z: number, basis = new THREE.Quaternion()): Pose => ({
    pos: tower.group.localToWorld(new THREE.Vector3(x, y + tower.y0, z)),
    quat: tower.group.quaternion.clone().multiply(basis),
  });
  const euler = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
  const at = (x: number, y: number, z: number, q: THREE.Quaternion): Pose => ({ pos: new THREE.Vector3(x, y, z), quat: q });
  const place = (o: THREE.Object3D, p: Pose) => (o.position.copy(p.pos), o.quaternion.copy(p.quat), scene.add(o));

  const flat = euler(0, 0, Math.PI / 2); // local up points out of the motherboard
  const cardBasis = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)),
  );
  const none = new THREE.Quaternion();
  const define = (id: PartId, obj: THREE.Group, slot: [number, number, number], basis: THREE.Quaternion, desk: Pose, show: THREE.Quaternion, out = 0): Part => {
    obj.userData.hit = `part:${id}`;
    const loose = world(slot[0] - out, slot[1], slot[2], basis);
    const part = { obj, slot: world(...slot, basis), loose, gate: world(-2.1, slot[1], slot[2], basis), desk, show };
    place(obj, part.slot);
    return part;
  };
  const parts: Record<PartId, Part> = {
    cpu: define("cpu", buildCpu(), [0.62, 2.3, -1.2], flat, at(2.7, 0.18, 2.5, euler(0, 0.3, 0)), euler(1.05, 0.35, 0)),
    ram: define("ram", buildRam(), [0.57, 2.15, -0.24], flat, at(4.0, 0.07, 3.08, euler(-Math.PI / 2, 0, 0.12)), euler(0.25, -0.35, 0.06), 0.07),
    hdd: define("hdd", buildHdd(), [0.05, 2.23, 1.2], none, at(5.35, 0.19, 2.75, euler(0, -0.15, 0)), euler(0.95, 0.35, 0), 0.1),
    nic: define("nic", buildNic(), [0.42, 1.05, -1.15], cardBasis, at(3.95, 0.08, 2.44, euler(-Math.PI / 2, 0, -0.08)), euler(0.1, -0.4, 0.05), 0.07),
    psu: define("psu", buildPsu(), PSU_AT, none, at(7.0, 0.52, 3.0, euler(0, 1.2, 0)), euler(0.25, 1.15, 0)),
  };

  const disks: Record<string, Disk> = {};
  projects.forEach((p, i) => {
    const obj = buildDisk(p.name, p.years, diskColors[i % diskColors.length]);
    obj.userData.hit = `disk:${p.slug}`;
    const slot = 2.9;
    const d: Disk = {
      obj,
      desk: at(-0.75 + i * 1.02, 0.03 + i * 0.002, 3.62 - i * 0.05, euler(0, [0.16, -0.08, 0.1, -0.14][i % 4], 0)),
      gate: world(0, slot, TOWER.d / 2 + 1.0),
      slot: world(0, slot, TOWER.d / 2 - 0.35),
    };
    disks[p.slug] = d;
    place(obj, d.desk);
  });

  const panelClosed = world(-TOWER.w / 2 - 0.035, TOWER.h / 2, 0);
  const panelOut = [
    world(-TOWER.w / 2 - 0.7, TOWER.h / 2 + 0.55, 0.8),
    at(1.7, 3.3, 3.9, none), at(6.4, 3.4, 3.8, none), at(10.6, 2.9, 1.6, none), // round the front of the tower
  ].map((p) => p.pos);
  const panelAside = at(10.95, 2.12, -2.16, euler(0, Math.PI / 2, 0).multiply(euler(0, 0, 0.12))); // against the wall, past the book
  tower.panel.userData.hit = "case";
  place(tower.panel, panelClosed);

  tower.power.userData.hit = "power";
  room.lamp.userData.hit = "lamp";
  monitor.screen.userData.hit = "screen";

  // the one that is always left over
  const screw = new THREE.Group();
  tube(0.08, 0.04, C.steel, 0, 0.12, 0, screw);
  tube(0.035, 0.16, C.steel, 0, 0.04, 0, screw, 0.035, 8);
  screw.position.set(3.0, 0.06, 3.05);
  screw.rotation.set(1.45, 0, 0.5);
  screw.scale.setScalar(1.5);
  screw.visible = false;
  screw.userData.hit = "screw";
  scene.add(screw);

  // a bad contact: thin bright slivers, shown for a few frames at a time
  const spark = new THREE.Group();
  const hotWhite = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
  for (let i = 0; i < 6; i++) box(0.025, 0.34 + (i % 3) * 0.12, 0.025, hotWhite, 0, 0, 0, spark).rotation.set(i * 1.1, i * 0.7, i * 1.9);
  spark.traverse((o) => (o.castShadow = o.receiveShadow = false));
  const sparkLight = new THREE.PointLight(0xfff0a0, 0, 4, 1.6);
  spark.add(sparkLight);
  spark.children.forEach((o) => o !== sparkLight && (o.visible = false));
  scene.add(spark);

  const hemi = new THREE.HemisphereLight(0xc7d4dc, 0x4a2f1c, 0.75);
  scene.add(hemi);
  const key = new THREE.SpotLight(0xffd9a0, 260, 0, 0.95, 0.7, 2);
  key.position.set(-3.6, 8.2, 6.2);
  key.target.position.set(1.8, 0.8, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.002;
  key.shadow.normalBias = 0.03;
  scene.add(key, key.target);
  const lampLight = new THREE.PointLight(0xffc46b, 22, 10, 1.8);
  lampLight.position.set(-5.4, 3.0, 0.3);
  scene.add(lampLight);
  const glow = new THREE.PointLight(0x9dffa0, 3, 5, 1.6);
  glow.position.set(-1.65, 1.9, 1.7);
  scene.add(glow);
  const fill = new THREE.DirectionalLight(0xbfd0dc, 0.7); // cool light from the room, onto the drives
  fill.position.set(8, 4, 7);
  scene.add(fill);
  const inside = new THREE.PointLight(0xfff0d0, 0, 5, 1.6);
  inside.position.copy(world(-1.5, 2.6, 0.2).pos);
  scene.add(inside);

  return {
    scene, monitor, tower, room, parts, disks, screw,
    spark: { group: spark, light: sparkLight },
    panel: { obj: tower.panel, closed: panelClosed, aside: panelAside, path: new THREE.CatmullRomCurve3([panelClosed.pos, ...panelOut, panelAside.pos]) },
    lights: { hemi, key, lampLight, glow, inside },
    hits: [tower.group, tower.panel, monitor.group, room.lamp, ...room.notes, screw, ...Object.values(parts).map((p) => p.obj), ...Object.values(disks).map((d) => d.obj)] as THREE.Object3D[],
    /** Middle of the open side: what the camera looks at with the case open. */
    bench: world(-0.4, 2.05, 0).pos,
  };
}
export type Bench = ReturnType<typeof buildScene>;

/** Merge everything that only ever moves as one piece. Separate from buildScene, which keeps the objects apart. */
export function bakeScene({ room, monitor, tower, panel, parts, disks }: Bench) {
  const { lamp, notes } = room;
  bake(room.group, lamp, ...notes);
  for (const o of [lamp, ...notes, monitor.group, panel.obj, ...Object.values(disks).map((d) => d.obj)]) bake(o);
  bake(tower.group, tower.power);
  const { plugged, loose } = parts.psu.obj.userData.leads as Record<string, THREE.Object3D>;
  for (const { obj } of Object.values(parts)) bake(obj, plugged, loose);
  bake(plugged), bake(loose);
}
