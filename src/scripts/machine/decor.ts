// The clutter: consoles, games, toy cars, a plant and one very thick book. Nothing here does anything.
// Sizes are the real ones (1 unit is 10 cm); the consoles follow photos of the SCPH-1000 series and the first "fat" PS2.
import * as THREE from "three";
import { C, box, cable, drawn, faces, mat, mesh, pcbTexture, random, rect, text, tube, type Ctx } from "./kit";
import hotwheels from "./art/hotwheels.webp?url";
import tekken from "./art/tekken4.webp?url";
import spines from "./art/spines.webp?url";

const SHELF = 4.5;
type P3 = [number, number, number];
const group = (parent: THREE.Object3D, pos: P3, rot: P3 = [0, 0, 0]) => {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.set(...rot);
  parent.add(g);
  return g;
};
const circle = (c: Ctx, fill: string, x: number, y: number, r: number) => {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
};
const poly = (c: Ctx, fill: string, ...pts: [number, number][]) => {
  c.fillStyle = fill;
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.fill();
};
const centred = (c: Ctx, s: string, x: number, y: number, size: number, fill: string, weight = 700, max?: number) => {
  c.textAlign = "center";
  text(c, s, x, y, size, fill, weight, max);
  c.textAlign = "left";
};
/** The upright red P on its flat S, small enough that a few strokes will do. */
function psMark(c: Ctx, x: number, y: number, s: number, ink?: string) {
  poly(c, ink ?? "#e8b21c", [x - 7 * s, y + 5 * s], [x, y + 2 * s], [x, y + 5 * s], [x - 5 * s, y + 7 * s]);
  poly(c, ink ?? "#2f9e8f", [x + 1 * s, y + 3 * s], [x + 8 * s, y + 3 * s], [x + 3 * s, y + 6 * s], [x + 1 * s, y + 6 * s]);
  poly(c, ink ?? "#2b55b0", [x - 7 * s, y + 7 * s], [x + 6 * s, y + 6 * s], [x, y + 9 * s], [x - 5 * s, y + 9 * s]);
  rect(c, ink ?? "#d8262c", x - 2 * s, y - 8 * s, 3 * s, 15 * s);
  rect(c, ink ?? "#d8262c", x + 1 * s, y - 7 * s, 4 * s, 3 * s);
  rect(c, ink ?? "#d8262c", x + 4 * s, y - 5 * s, 2 * s, 5 * s);
}

// triangle, circle, cross, square: clockwise from the top
const SYMBOLS: [string, (c: Ctx) => void][] = [
  ["#35c79a", (c) => { c.moveTo(32, 14); c.lineTo(50, 46); c.lineTo(14, 46); c.closePath(); }],
  ["#ef6a5c", (c) => c.arc(32, 32, 18, 0, 7)],
  ["#93a8ee", (c) => { c.moveTo(16, 16); c.lineTo(48, 48); c.moveTo(48, 16); c.lineTo(16, 48); }],
  ["#e58cc4", (c) => c.rect(16, 16, 32, 32)],
];
function symbolCap(radius: number, i: number, base: string, x: number, y: number, z: number, parent: THREE.Object3D) {
  const face = drawn(64, 64, (c) => {
    rect(c, base, 0, 0, 64, 64);
    c.strokeStyle = SYMBOLS[i][0];
    c.lineWidth = 7;
    c.beginPath();
    SYMBOLS[i][1](c);
    c.stroke();
  });
  mesh(new THREE.CircleGeometry(radius, 20), face, x, y, z, parent).rotation.x = -Math.PI / 2;
}

/* ── the first DualShock: 15.7 cm across ───────────────── */
function dualshock(parent: THREE.Object3D, pos: P3, yaw: number) {
  const g = group(parent, pos);
  g.scale.setScalar(0.9);
  g.rotation.set(0.3, yaw, 0, "YXZ"); // rests on its grips, face towards you
  const [grey, light, dark, rubber] = [0x8b8887, 0x9c9997, 0x34363d, 0x25272b];
  const top = 0.4;
  // the bridge between the two round halves, printed
  const print = drawn(256, 168, (c) => {
    rect(c, "#8b8887", 0, 0, 256, 168);
    centred(c, "SONY", 128, 44, 40, "#3a3c44");
    psMark(c, 128, 70, 1.7);
    centred(c, "PlayStation", 128, 106, 19, "#3a3c44");
    rect(c, "#34363d", 42, 92, 32, 18);
    poly(c, "#34363d", [184, 88], [216, 101], [184, 114]);
    rect(c, "#34363d", 112, 126, 32, 14);
    rect(c, "#e0392b", 120, 148, 16, 8);
  });
  box(0.86, 0.26, 0.56, faces(grey, 2, print), 0, top - 0.15, -0.06, g);
  const arrow = new THREE.Shape(); // a pad key: square outside, pointing at the middle
  arrow.moveTo(-0.062, -0.07).lineTo(0.062, -0.07).lineTo(0.062, 0.03).lineTo(0, 0.085).lineTo(-0.062, 0.03);
  const keyGeo = new THREE.ExtrudeGeometry(arrow, { depth: 0.05, bevelEnabled: false });
  for (const s of [-1, 1]) {
    tube(0.36, 0.3, grey, s * 0.52, top - 0.15, -0.1, g, 0.34, 28);
    // the grip: starts as wide as the half above it, then tapers, sinks and splays
    const grip = group(g, [s * 0.55, top - 0.17, -0.06], [0.1, s * 0.2, 0]);
    grip.scale.y = 0.62;
    tube(0.23, 0.78, grey, 0, 0, 0.39, grip, 0.335, 24).rotation.x = -Math.PI / 2;
    mesh(new THREE.SphereGeometry(0.23, 20, 12), grey, 0, 0, 0.78, grip);
    for (const [y, z] of [[top - 0.1, -0.44], [top - 0.25, -0.42]]) box(0.36, 0.12, 0.17, light, s * 0.52, y, z, g);
    // sticks in their own turrets
    tube(0.215, 0.32, grey, s * 0.27, top - 0.15, 0.26, g, 0.205, 24);
    tube(0.155, 0.012, C.black, s * 0.27, top + 0.012, 0.26, g, 0.155, 20);
    tube(0.075, 0.12, rubber, s * 0.27, top + 0.06, 0.26, g, 0.075, 12);
    tube(0.12, 0.05, rubber, s * 0.27, top + 0.13, 0.26, g, 0.145, 20);
    mesh(new THREE.SphereGeometry(0.145, 20, 6, 0, Math.PI * 2, 0, Math.PI / 2), dark, s * 0.27, top + 0.155, 0.26, g).scale.y = 0.3;
    // the raised cross under the keys
    for (const [w, d] of [[0.5, 0.21], [0.21, 0.5]]) box(w, 0.016, d, light, s * 0.52, top + 0.004, -0.1, g);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2; // up, right, down, left
      const [x, z] = [s * 0.52 + Math.sin(a) * 0.16, -0.1 - Math.cos(a) * 0.16];
      if (s < 0) {
        const key = group(g, [x, top + 0.01, z], [0, -a, 0]);
        mesh(keyGeo, dark, 0, 0, 0, key).rotation.x = Math.PI / 2;
        key.children[0].position.y = 0.05;
        continue;
      }
      tube(0.085, 0.06, rubber, x, top + 0.03, z, g, 0.08, 18);
      symbolCap(0.078, i, "#25272b", x, top + 0.064, z, g);
    }
  }
  return g;
}

/* ── ASCIIWARE Arcade Stick: 30 × 19 cm, unplugged ─────── */
function arcadeStick(parent: THREE.Object3D, pos: P3, yaw: number) {
  const g = group(parent, pos);
  g.rotation.set(0.09, yaw, 0, "YXZ"); // a little higher at the back
  const [grey, dark, rubber] = [0x8f8f8d, 0x2b2d35, 0x1f2126];
  const top = 0.4;
  for (const x of [-1.2, 1.2]) tube(0.12, 0.2, C.black, x, 0.02, -0.7, g, 0.12, 12);
  // two plates seen from above (y is towards the back), the front edge running in one long wave
  const plate = (draw: (s: THREE.Shape) => void) => {
    const shape = new THREE.Shape();
    draw(shape);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.26, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 10 });
    mesh(geo, grey, 0, top - 0.29, 0, g).rotation.x = -Math.PI / 2;
  };
  plate((p) => p.moveTo(-1.36, 0.9).lineTo(-0.5, 0.9).lineTo(-0.44, -0.93).quadraticCurveTo(-0.95, -1.0, -1.42, -0.86).quadraticCurveTo(-1.5, -0.84, -1.49, -0.74).lineTo(-1.36, 0.9));
  plate((p) => p.moveTo(-0.34, 0.9).lineTo(1.3, 0.9).lineTo(1.47, -0.68).quadraticCurveTo(1.48, -0.8, 1.36, -0.82).bezierCurveTo(0.95, -0.92, 0.75, -0.98, 0.45, -0.9).bezierCurveTo(0.2, -0.84, 0, -0.9, -0.28, -0.95).lineTo(-0.34, 0.9));
  // the ribbed channel between them
  box(0.16, 0.2, 1.78, 0x6d6d6b, -0.39, 0.24, 0, g);
  for (let i = 0; i < 17; i++) box(0.12, 0.04, 0.05, 0xa3a3a0, -0.4, 0.35, -0.82 + i * 0.103, g);

  const print = drawn(600, 380, (c) => {
    const ink = "#33353d";
    text(c, "ASCIIWARE", 40, 34, 25, ink, 700, 150);
    c.save();
    c.translate(112, 306);
    c.scale(1, 0.9);
    psMark(c, 0, 0, 2, ink);
    c.restore();
    centred(c, "PlayStation", 112, 344, 18, ink);
    text(c, "SELECT", 262, 32, 13, ink, 700);
    text(c, "START", 494, 32, 13, ink, 700);
    text(c, "L1", 246, 118, 17, ink, 700), text(c, "L2", 242, 190, 17, ink, 700);
    text(c, "R1", 556, 110, 17, ink, 700), text(c, "R2", 560, 182, 17, ink, 700);
    // the logo: block letters over a brushed swirl
    c.fillStyle = ink;
    c.beginPath();
    c.ellipse(478, 312, 78, 32, -0.08, 0, 7);
    c.fill();
    c.strokeStyle = "#8f8f8d";
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(478, 312, 68, 24, -0.08, 0, 7);
    c.stroke();
    c.lineWidth = 7;
    c.font = "700 38px sans-serif";
    c.strokeText("ARCADE", 392, 312, 150);
    text(c, "ARCADE", 392, 312, 38, ink, 700, 150);
    c.save();
    c.translate(462, 346);
    c.rotate(-0.12);
    c.font = "italic 700 34px cursive";
    c.strokeText("Stick", 0, 0);
    c.fillStyle = ink;
    c.fillText("Stick", 0, 0);
    c.restore();
  });
  print.transparent = true;
  print.depthWrite = false;
  const decal = mesh(new THREE.PlaneGeometry(3, 1.9), print, 0, top + 0.006, 0, g);
  decal.rotation.x = -Math.PI / 2;
  decal.castShadow = false;

  // the bat top
  const bat = [[0, 0], [0.075, 0], [0.085, 0.08], [0.17, 0.36], [0.175, 0.46], [0.14, 0.55], [0.07, 0.6], [0, 0.61]].map(([x, y]) => new THREE.Vector2(x, y));
  tube(0.13, 0.03, 0x4a4a30, -0.92, top + 0.01, -0.3, g, 0.12, 20);
  tube(0.045, 0.24, C.steel, -0.92, top + 0.1, -0.3, g, 0.045, 10);
  mesh(new THREE.LatheGeometry(bat, 20), dark, -0.92, top + 0.16, -0.3, g);

  const button = (x: number, z: number, symbol = -1) => {
    tube(0.175, 0.04, 0xa3a3a0, x, top + 0.02, z, g, 0.165, 24);
    tube(0.14, 0.08, rubber, x, top + 0.05, z, g, 0.13, 22);
    if (symbol >= 0) symbolCap(0.128, symbol, "#1f2126", x, top + 0.094, z, g);
  };
  button(-0.06, -0.4), button(-0.08, -0.03);
  button(0.32, -0.45, 3), button(0.7, -0.47, 0), button(0.31, -0.08, 2), button(0.71, -0.1, 1);
  button(1.1, -0.42), button(1.13, -0.05);
  for (const x of [0.22, 0.62]) box(0.27, 0.07, 0.15, dark, x, top + 0.03, -0.78, g);
  return g;
}

/* ── PlayStation: 27 × 19 cm, 6 cm tall ────────────────── */
function ps1(parent: THREE.Object3D, pos: P3, yaw: number) {
  const g = group(parent, pos, [0, yaw, 0]);
  const grey = 0xb9b5ae;
  const shade = 0x8f8c86;
  const [w, h, d] = [2.7, 0.46, 1.88];
  box(w, h - 0.08, d, grey, 0, 0.04 + h / 2, 0, g);
  box(w - 0.12, 0.06, d - 0.1, shade, 0, 0.03, 0, g);
  // raised shoulders either side of the lid
  for (const s of [-1, 1]) {
    box(0.58, 0.07, d, grey, s * (w / 2 - 0.29), 0.04 + h - 0.01, 0, g);
    for (let i = 0; i < 12; i++) box(0.02, 0.2, 0.05, shade, s * (w / 2 + 0.002), 0.28, -0.75 + i * 0.13, g);
  }
  box(1.5, 0.05, 0.3, grey, 0, 0.04 + h - 0.02, -d / 2 + 0.15, g);
  const lid = drawn(256, 256, (c) => {
    rect(c, "#bfbbb4", 0, 0, 256, 256);
    c.strokeStyle = "#8f8c86";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(128, 128, 118, 0, 7);
    c.stroke();
    centred(c, "SONY", 128, 62, 24, "#4c4a47");
    psMark(c, 128, 172, 2.6);
    centred(c, "PlayStation", 128, 218, 17, "#4c4a47");
  });
  const disc = tube(0.76, 0.08, [mat(grey), lid, mat(grey)], 0, 0.04 + h + 0.02, -0.02, g, 0.74, 40);
  disc.rotation.y = Math.PI / 2; // cylinder caps are mapped a quarter turn off
  tube(0.17, 0.05, 0xc9c5be, -1.03, 0.04 + h + 0.04, 0.55, g, 0.16, 20); // power
  box(0.1, 0.012, 0.03, 0x3fae7a, -1.03, 0.04 + h + 0.07, 0.55, g);
  tube(0.075, 0.05, 0xc9c5be, -1.03, 0.04 + h + 0.04, 0.2, g, 0.07, 14); // reset
  tube(0.17, 0.05, 0xc9c5be, 1.03, 0.04 + h + 0.04, 0.55, g, 0.16, 20); // open
  box(0.1, 0.012, 0.03, 0x4a7fc0, 1.03, 0.04 + h + 0.07, 0.55, g);
  // two memory card slots over two controller ports
  for (const x of [-0.37, 0.37]) {
    box(0.56, 0.3, 0.03, shade, x, 0.27, d / 2, g);
    box(0.44, 0.05, 0.03, C.black, x, 0.36, d / 2 + 0.01, g);
    box(0.46, 0.11, 0.03, C.black, x, 0.22, d / 2 + 0.01, g);
  }
  box(0.46, 0.14, 0.2, 0xa5a19a, -0.37, 0.22, d / 2 + 0.1, g);
  return g;
}

/* ── PlayStation 2, standing: 30 cm tall, 7.8 × 18.2 cm ── */
function ps2(parent: THREE.Object3D, pos: P3, yaw: number) {
  const g = group(parent, pos, [0, yaw, 0]);
  const black = 0x26272c;
  const groove = 0x101114;
  const [h, d] = [3.01, 1.82];
  const y = h / 2 + 0.12;
  // the wide face is -x: ribbed half next to it, plainer half behind, set back at the top and front
  const face = drawn(364, 602, (c) => {
    rect(c, "#26272c", 0, 0, 364, 602);
    const blue = c.createLinearGradient(80, 0, 290, 0);
    blue.addColorStop(0, "#5a55c8");
    blue.addColorStop(1, "#3fb4e0");
    c.strokeStyle = blue;
    c.lineWidth = 9;
    for (const path of [[[78, 262], [142, 262], [142, 290], [86, 290], [86, 326]], [[158, 322], [190, 322], [190, 262], [222, 262]], [[236, 262], [292, 262], [292, 292], [240, 292], [240, 322], [296, 322]]]) {
      c.beginPath();
      path.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
      c.stroke();
    }
    centred(c, "PlayStation 2", 190, 362, 19, "#75787f", 600);
  });
  box(0.05, h, d, faces(black, 1, face), -0.365, y, 0, g);
  box(0.4, h - 0.06, d - 0.08, groove, -0.15, y, 0, g);
  for (let i = 0; i < 4; i++) box(0.06, h, d, black, -0.26 + i * 0.1, y, 0, g);
  box(0.34, h - 0.3, d - 0.16, black, 0.22, y - 0.12, -0.05, g);
  for (let i = 0; i < 16; i++) box(0.02, 0.07, 1.1, groove, 0.392, 0.75 + i * 0.13, -0.05, g);
  // front: name, buttons, logo, tray, ports
  const f = d / 2;
  const name = drawn(40, 128, (c) => {
    rect(c, "#26272c", 0, 0, 40, 128);
    c.save();
    c.translate(28, 12);
    c.rotate(Math.PI / 2);
    text(c, "SONY", 0, 0, 34, "#d5d8dc", 700, 104);
    c.restore();
  });
  mesh(new THREE.PlaneGeometry(0.1, 0.32), name, -0.31, y + 1.28, f + 0.012, g).castShadow = false;
  box(0.1, 0.14, 0.03, 0x2f8f78, -0.16, y + 1.18, f + 0.01, g);
  box(0.1, 0.14, 0.03, 0x3a55b8, 0.04, y + 1.18, f + 0.01, g);
  const mark = drawn(64, 64, (c) => {
    rect(c, "#1a1b1f", 0, 0, 64, 64);
    psMark(c, 32, 30, 3);
  });
  box(0.17, 0.17, 0.03, faces(groove, 4, mark), -0.1, y + 0.42, f + 0.01, g);
  box(0.12, 1.35, 0.02, 0x1a1b1f, -0.21, y - 0.45, f + 0.008, g);
  for (const dy of [-0.35, -0.95]) {
    box(0.13, 0.46, 0.03, groove, 0.1, y + dy, f + 0.005, g);
    box(0.06, 0.4, 0.035, 0x4a4d55, 0.1, y + dy, f + 0.005, g);
  }
  // the blue stand
  box(1.15, 0.12, 1.5, 0x2746a8, 0, 0.06, 0, g);
  for (const s of [-1, 1]) box(0.1, 0.34, 1.3, 0x2f62cc, s * 0.47, 0.2, 0, g).rotation.z = s * 0.35;
  return g;
}

/* ── toy cars: loose, and carded (10.8 × 16.5 cm) ──────── */
function car(parent: THREE.Object3D, pos: P3, rot: P3, color: number, stripe?: number) {
  const g = group(parent, pos, rot);
  const body = new THREE.Shape();
  // side view, nose to the right
  body.moveTo(-0.36, 0.06).lineTo(0.36, 0.06).lineTo(0.37, 0.13).lineTo(0.33, 0.17).lineTo(0.13, 0.2).lineTo(0.02, 0.28);
  body.lineTo(-0.18, 0.28).lineTo(-0.28, 0.21).lineTo(-0.37, 0.21).lineTo(-0.36, 0.06);
  const geo = new THREE.ExtrudeGeometry(body, { depth: 0.24, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.025, bevelSegments: 1 });
  mesh(geo, color, 0, 0, -0.12, g);
  box(0.2, 0.06, 0.3, 0x1d2730, -0.08, 0.235, 0, g);
  if (stripe) box(0.24, 0.012, 0.1, stripe, 0.22, 0.2, 0, g).rotation.z = -0.16;
  for (const x of [-0.22, 0.23]) for (const z of [-0.14, 0.14]) {
    tube(0.075, 0.05, C.black, x, 0.075, z, g, 0.075, 12).rotation.x = Math.PI / 2;
    tube(0.04, 0.055, 0xd8dbe0, x, 0.075, z, g, 0.04, 8).rotation.x = Math.PI / 2;
  }
  return g;
}

/** One picture out of a strip of `count`; small and unfiltered, so it looks like it came off a console disc. */
const loader = new THREE.TextureLoader();
function strip(url: string, count: number) {
  const map = loader.load(url);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  map.anisotropy = 4;
  const m = new THREE.MeshLambertMaterial({ map, alphaTest: 0.5 });
  /** a plane showing picture `i`, or the part of it given as fractions from the bottom left */
  return (w: number, h: number, i: number, [x0, y0, x1, y1] = [0, 0, 1, 1]) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const uv = geo.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (i + (uv.getX(k) ? x1 : x0)) / count, uv.getY(k) ? y1 : y0);
    return [geo, m] as const;
  };
}

/** Two cars still in the packet, on pegs. The blister is the same photo again, lifted off the card. */
function carded(parent: THREE.Object3D, spots: { at: P3; tilt: number; blister: [number, number, number, number] }[]) {
  const picture = strip(hotwheels, spots.length);
  const [w, h] = [1.08, 1.62];
  spots.forEach(({ at, tilt, blister }, i) => {
    const g = group(parent, at, [0, 0, tilt]);
    mesh(...picture(w, h, i), 0, 0, 0, g);
    const [x0, y0, x1, y1] = blister;
    const [bw, bh] = [(x1 - x0) * w, (y1 - y0) * h];
    const [bx, by] = [((x0 + x1) / 2 - 0.5) * w, ((y0 + y1) / 2 - 0.5) * h];
    box(bw, bh, 0.22, 0x8fa3b8, bx, by, 0.11, g);
    mesh(...picture(bw, bh, i, blister), bx, by, 0.225, g);
    tube(0.03, 0.3, C.steel, 0.02, h / 2 - 0.13, 0.05, g, 0.03, 8).rotation.x = Math.PI / 2;
  });
}

/* ── the shelf ─────────────────────────────────────────── */
// spines.webp, left to right: nine PS2 cases, then six PS1 jewel cases
const PS2_GAMES = 9;
const PS1_GAMES = 6;

function shelf(parent: THREE.Object3D) {
  const g = group(parent, [0, 0, 0]);
  const y = SHELF + 0.07;
  box(7.9, 0.14, 1.5, C.wood, -1.3, SHELF, -1.85, g);
  for (const x of [-5.15, 0.95]) box(0.1, 0.7, 1.1, C.steel, x, SHELF - 0.4, -2.0, g);
  const spine = strip(spines, PS2_GAMES + PS1_GAMES);
  // spines still a touch fatter than life, or nobody could read them
  const stand = (i: number, x: number, lean = 0) => {
    const ps2 = i < PS2_GAMES;
    const [w, h, d] = ps2 ? [0.22, 1.64, 1.2] : [0.175, 1.25, 1.2];
    const c = group(g, [x, y, -1.75 + ((i * 7) % 5) * 0.02], [0, 0, lean]); // turns about its bottom left corner
    box(w - 0.012, h, d, ps2 ? 0x17191f : 0x3a3d42, w / 2, h / 2, 0, c);
    mesh(...spine(w - 0.012, h, i), w / 2, h / 2, d / 2 + 0.006, c);
    return x + w;
  };
  let x = -5.12;
  for (let i = 0; i < PS2_GAMES; i++) x = stand(i, x);
  x += 0.04;
  for (let i = PS2_GAMES; i < PS2_GAMES + PS1_GAMES - 1; i++) x = stand(i, x);
  stand(PS2_GAMES + PS1_GAMES - 1, x + 0.24, 0.19); // the last one leans on the others

  // still up here: a modem that is talking to someone, and the box of spares
  const modem = group(g, [-0.3, y, -1.75], [0, -0.08, 0]);
  box(1.6, 0.36, 1.0, C.beige, 0, 0.18, 0, modem);
  box(1.44, 0.2, 0.02, C.black, 0, 0.18, 0.505, modem);
  const modemLeds = Array.from({ length: 6 }, (_, i) => {
    const m = new THREE.MeshBasicMaterial({ color: 0x3dff6a });
    box(0.07, 0.05, 0.02, m, -0.55 + i * 0.2, 0.18, 0.52, modem);
    return m;
  });
  const label = drawn(200, 128, (c) => {
    rect(c, "#c9a06a", 0, 0, 200, 128);
    rect(c, "#ece7d2", 30, 30, 140, 66);
    text(c, "spare parts", 40, 60, 18, "#22261f", 700, 120);
    text(c, "(mostly good)", 40, 82, 14, "#4b5046", 500, 120);
  });
  // an open box: four walls, four flaps, and what sticks out of it
  const [w, h, d, t] = [1.35, 0.95, 1.0, 0.04];
  const [card, inside] = [0xb8905c, 0x4a3520];
  const b = group(g, [1.94, y, -1.75]);
  box(w, h, t, faces(card, 4, label), 0, h / 2, d / 2, b);
  box(w, h, t, card, 0, h / 2, -d / 2, b);
  for (const s of [-1, 1]) box(t, h, d, card, s * (w / 2 - t / 2), h / 2, 0, b);
  box(w - 0.08, 0.02, d - 0.04, inside, 0, h * 0.62, 0, b); // the clutter below is in the dark
  const flap = (pos: P3, rot: P3, fw: number, fd: number, off: P3) => box(fw, 0.03, fd, 0xc9a06a, ...off, group(b, pos, rot));
  flap([0, h, d / 2], [0.3, 0, 0], w, 0.36, [0, 0, 0.18]);
  flap([0, h, -d / 2], [1.15, 0, 0], w, 0.36, [0, 0, -0.18]);
  flap([-w / 2, h, 0], [0, 0, -0.55], 0.34, d - 0.04, [-0.17, 0, 0]);
  flap([w / 2, h, 0], [0, 0, 0.35], 0.34, d - 0.04, [0.17, 0, 0]);
  box(0.72, 0.8, 0.04, pcbTexture(128, 128, 3), -0.16, h + 0.02, -0.12, b).rotation.set(-0.14, 0, 0.16);
  box(0.5, 0.7, 0.04, pcbTexture(96, 128, 9, "#23497a", "#3a6aa3"), 0.3, h - 0.1, 0.12, b).rotation.set(-0.2, 0.2, -0.2);
  cable([[0.1, h - 0.3, 0.3], [0.05, h + 0.12, 0.34], [-0.2, h + 0.16, 0.3], [-0.35, h - 0.3, 0.25]], 0.035, C.red, b);
  return modemLeds;
}

/* ── monstera ──────────────────────────────────────────── */
/** A heart with slits cut in from the edge, stem at the origin, tip along +y. */
function leafGeometry(size: number) {
  const right: [number, number][] = [
    [0.1, -0.1], [0.3, -0.13], [0.46, 0.02], [0.5, 0.14], [0.2, 0.2], [0.53, 0.24], [0.52, 0.4], [0.18, 0.38],
    [0.49, 0.47], [0.44, 0.62], [0.15, 0.55], [0.39, 0.7], [0.3, 0.84], [0.11, 0.72], [0.2, 0.93], [0, 1.1],
  ];
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  for (const [x, y] of right) s.lineTo(x, y);
  for (const [x, y] of right.slice(0, -1).reverse()) s.lineTo(-x, y);
  s.lineTo(0, 0);
  const geo = new THREE.ShapeGeometry(s);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y] = [p.getX(i), p.getY(i)];
    p.setZ(i, y * y * 0.3 - Math.abs(x) * 0.3); // folded along the rib, drooping at the tip (the back, -z, faces up)
  }
  geo.scale(size, size, size);
  geo.computeVertexNormals();
  return geo;
}

function monstera(parent: THREE.Object3D, pos: P3) {
  const g = group(parent, pos);
  tube(0.42, 0.85, 0xb9603a, 0, 0.46, 0, g, 0.56, 20);
  tube(0.6, 0.16, 0xc56c44, 0, 0.9, 0, g, 0.6, 20);
  tube(0.62, 0.06, 0x9c4f2e, 0, 0.03, 0, g, 0.66, 20);
  tube(0.53, 0.02, 0x2d1a0e, 0, 0.98, 0, g, 0.53, 20);
  const greens = [0x2f7a3c, 0x3b8c45, 0x276b36, 0x4f9e4c].map((color) => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
  // direction, reach, height, leaf size
  const leaves: [number, number, number, number][] = [
    [0.1, 0.95, 1.75, 1.05], [1.15, 1.0, 1.95, 1.0], [2.2, 0.9, 2.2, 0.95], [-0.9, 1.05, 2.05, 1.05], [-2.0, 0.85, 2.35, 0.9],
    [0.55, 0.6, 2.75, 0.95], [-0.4, 0.5, 3.05, 0.85], [2.9, 0.55, 2.8, 0.8], [1.7, 1.15, 1.5, 0.75], [-1.45, 1.15, 1.55, 0.8],
  ];
  leaves.forEach(([dir, reach, top, size], i) => {
    const [sx, sz] = [Math.sin(dir), Math.cos(dir)];
    const end: P3 = [sx * reach * 0.75, top, sz * reach * 0.75];
    cable([[sx * 0.08, 0.95, sz * 0.08], [sx * reach * 0.3, 0.95 + (top - 0.95) * 0.65, sz * reach * 0.3], end], 0.028, 0x4d8a45, g);
    const leaf = mesh(leafGeometry(size), greens[i % greens.length], ...end, g);
    // turned outwards, the tip falling away from the stem
    leaf.rotation.set(2.15, 0, 0);
    leaf.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dir));
  });
}

/* ── the book: 18 × 24 cm, 1,552 pages ─────────────────── */
function tlpi(parent: THREE.Object3D, pos: P3, yaw: number) {
  const g = group(parent, pos, [0, yaw, 0]);
  const cover = drawn(368, 480, (c) => {
    rect(c, "#f7f6f1", 0, 0, 368, 480);
    text(c, "THE", 20, 62, 54, "#16181a", 700);
    text(c, "LINUX", 134, 62, 54, "#3f8a34", 700);
    text(c, "PROGRAMMING", 20, 120, 54, "#16181a", 700, 330);
    text(c, "INTERFACE", 20, 178, 54, "#16181a", 700, 330);
    // the fern: a stalk that curls in on itself, with smaller curls inside
    c.lineCap = "round";
    const curl = (x: number, y: number, r: number, turns: number, width: number, color: string, start = 0) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      for (let t = 0; t <= 1; t += 0.02) {
        const a = start + t * turns * Math.PI * 2;
        c.lineTo(x + Math.cos(a) * r * (1 - t * 0.85), y + Math.sin(a) * r * (1 - t * 0.85));
      }
      c.stroke();
    };
    c.strokeStyle = "#4f8f2a";
    c.lineWidth = 34;
    c.beginPath();
    c.moveTo(170, 500);
    c.quadraticCurveTo(96, 440, 104, 350);
    c.stroke();
    circle(c, "#3a2416", 192, 338, 78);
    curl(192, 338, 90, 0.95, 28, "#5a9e30", Math.PI);
    for (const [x, y] of [[164, 310], [214, 296], [234, 344], [204, 382], [160, 362]]) {
      circle(c, "#3a2416", x, y, 24);
      curl(x, y, 20, 1.6, 8, "#86bd4a", 1);
    }
    circle(c, "#16181a", 334, 448, 17);
  });
  const spine = drawn(480, 116, (c) => {
    rect(c, "#3f8a34", 0, 0, 480, 116);
    text(c, "THE LINUX PROGRAMMING INTERFACE", 22, 70, 27, "#ffffff", 700, 380);
    text(c, "KERRISK", 414, 68, 14, "#ffffff", 700);
  });
  const [w, h, t] = [1.84, 2.4, 0.58];
  box(w - 0.06, t - 0.1, h - 0.1, 0xece6d4, 0.02, t / 2, 0, g);
  box(w, 0.05, h, faces(0xf7f6f1, 2, cover), 0, t - 0.025, 0, g);
  box(w, 0.05, h, 0xf7f6f1, 0, 0.025, 0, g);
  box(0.05, t, h, 0x3f8a34, -w / 2, t / 2, 0, g);
  mesh(new THREE.PlaneGeometry(h, t), spine, -w / 2 - 0.027, t / 2, 0, g).rotation.y = -Math.PI / 2;
}

/* ── where it all goes ─────────────────────────────────── */
/** Old cards, face up, in the order they were dropped. */
function cardPile(parent: THREE.Object3D, pos: P3) {
  const pile = group(parent, pos);
  const card = (at: P3, rot: P3, cw: number, ch: number, seed: number, base?: string, line?: string) => {
    const c = group(pile, at);
    c.rotation.set(rot[0] - Math.PI / 2, rot[1], rot[2], "YXZ");
    box(cw, ch, 0.05, faces(C.pcbDark, 4, pcbTexture(cw * 160, ch * 160, seed, base, line)), 0, 0, 0, c);
    box(cw * 0.6, 0.12, 0.05, C.gold, -cw * 0.1, -ch / 2 - 0.05, 0, c);
    const r = random(seed);
    for (let i = 0; i < 5; i++) box(cw * (0.09 + r() * 0.05), 0.2 + r() * 0.16, 0.07, C.chip, -cw * 0.36 + i * cw * 0.18, (r() - 0.5) * ch * 0.45, 0.05, c);
    box(0.05, ch + 0.25, 0.2, C.steel, cw / 2, 0.03, 0.06, c);
  };
  card([0, 0.06, 0], [0, 0.2, 0], 1.9, 0.9, 21);
  card([-0.08, 0.23, 0.05], [0.04, -0.4, 0.03], 2.0, 0.9, 23, "#23497a", "#3a6aa3");
  card([0.1, 0.42, -0.02], [0.08, 0.32, -0.05], 1.6, 0.85, 22, "#7a2f22", "#a1503c");
}

function poster(parent: THREE.Object3D, pos: P3, tilt: number) {
  const g = group(parent, pos, [0, 0, tilt]);
  const [w, h] = [2.95, 3.83];
  mesh(...strip(tekken, 1)(w, h, 0), 0, 0, 0, g);
  for (const x of [-1, 1]) for (const y of [-1, 1]) mesh(new THREE.SphereGeometry(0.055, 8, 6), C.red, x * (w / 2 - 0.1), y * (h / 2 - 0.1), 0.03, g);
  return g;
}

export function buildDecor(parent: THREE.Object3D) {
  const modemLeds = shelf(parent);
  ps1(parent, [-6.2, 0, 1.0], 0.3);
  dualshock(parent, [-4.75, 0.2, 3.1], 0.15);
  cable([[-6.23, 0.22, 2.05], [-6.2, 0.06, 2.4], [-5.9, 0.04, 2.75], [-5.4, 0.04, 2.5], [-4.95, 0.12, 2.35], [-4.82, 0.46, 2.76]], 0.03, 0x4a4b4f, parent);
  const stick = arcadeStick(parent, [-9.5, 0, 0.35], 0.2);
  ps2(parent, [-4.75, 0, -1.35], 0.72);
  tlpi(parent, [7.75, 0, -1.05], -0.12);
  monstera(parent, [6.05, 0, -1.4]);
  cardPile(parent, [6.6, 0, 1.1]);
  const wall = poster(parent, [4.36, 4.32, -2.56], 0.015);
  carded(parent, [
    { at: [-7.42, 5.2, -2.44], tilt: 0.03, blister: [0.14, 0.05, 0.86, 0.25] },
    { at: [-6.22, 5.14, -2.44], tilt: -0.04, blister: [0.03, 0.06, 0.92, 0.27] },
  ]);
  car(parent, [-1.1, 3.51, -0.4], [0, -0.35, 0], 0xb5261e, 0xf0f0ea);
  car(parent, [1.55, 0, 1.35], [0, 0.5, 0], 0xf0c040);

  // tea, with the bag still in it
  const mug = group(parent, [-3.85, 0, 1.0]);
  tube(0.32, 0.72, C.cream, 0, 0.36, 0, mug, 0.32, 20);
  tube(0.28, 0.02, 0xb4561a, 0, 0.715, 0, mug, 0.28, 20);
  mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 16), C.cream, -0.34, 0.38, 0, mug);
  const label = drawn(96, 104, (c) => {
    rect(c, "#f8c51c", 0, 0, 96, 104);
    c.fillStyle = "#d3202a";
    c.beginPath();
    c.ellipse(48, 54, 45, 25, 0, 0, 7);
    c.fill();
    centred(c, "Lipton", 48, 64, 28, "#ffffff", 700, 80);
  });
  const side = group(mug, [0, 0, 0], [0, 0.15, 0]); // which way round the string hangs
  cable([[0.02, 0.72, 0.1], [0, 0.76, 0.27], [0, 0.73, 0.335], [0, 0.55, 0.335]], 0.012, 0xf4f0e2, side);
  box(0.27, 0.29, 0.015, faces(0xf8c51c, 4, label), 0, 0.42, 0.345, side).rotation.z = 0.06;

  // things with a name when you point at them
  mug.userData.hit = "note:Lipton tea, gone cold";
  stick.userData.hit = "note:Arcade stick, unplugged";
  wall.userData.hit = "note:Tekken 4, 2002";
  return { modemLeds, notes: [mug, stick, wall] };
}
