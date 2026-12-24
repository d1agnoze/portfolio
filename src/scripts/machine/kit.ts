// Shared by everything on the workbench: colours, boxes and tubes, and textures drawn on a canvas.
import * as THREE from "three";
import { logoArt } from "../../lib/logo";

export const C = {
  beige: 0xcfc4a4, beigeDark: 0xa89d7f, beigeLight: 0xe0d7ba, steel: 0x8f948f, steelDark: 0x555a57, black: 0x1b1c1a,
  pcb: 0x1f6b43, pcbDark: 0x154d33, gold: 0xd8a93a, wood: 0x7a4a2a, chip: 0x232523, cream: 0xe9e2c8, red: 0xb5402c, blue: 0x2f5d8c,
};

const mats = new Map<number, THREE.MeshLambertMaterial>();
export const mat = (color: number) => {
  let m = mats.get(color);
  if (!m) mats.set(color, (m = new THREE.MeshLambertMaterial({ color })));
  return m;
};
export type Mat = number | THREE.Material | THREE.Material[];
const asMat = (m: Mat) => (typeof m === "number" ? mat(m) : m);

export function mesh(geo: THREE.BufferGeometry, m: Mat, x: number, y: number, z: number, parent: THREE.Object3D) {
  const o = new THREE.Mesh(geo, asMat(m));
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
}
export const box = (w: number, h: number, d: number, m: Mat, x: number, y: number, z: number, parent: THREE.Object3D) =>
  mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
export const tube = (r: number, h: number, m: Mat, x: number, y: number, z: number, parent: THREE.Object3D, r2 = r, seg = 16) =>
  mesh(new THREE.CylinderGeometry(r2, r, h, seg), m, x, y, z, parent);
export const cable = (points: [number, number, number][], r: number, color: number, parent: THREE.Object3D) =>
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), points.length * 8, r, 6), color, 0, 0, 0, parent);

export type Ctx = CanvasRenderingContext2D;
export function texture(w: number, h: number, draw: (c: Ctx) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export const drawn = (w: number, h: number, draw: (c: Ctx) => void) => new THREE.MeshLambertMaterial({ map: texture(w, h, draw) });
export const rect = (c: Ctx, fill: string, x: number, y: number, w: number, h: number) => {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
};
export const text = (c: Ctx, s: string, x: number, y: number, size: number, fill: string, weight = 600, max?: number) => {
  c.fillStyle = fill;
  c.font = `${weight} ${size}px OpenMono, monospace`;
  c.fillText(s, x, y, max);
};
export function drop(c: Ctx, x: number, y: number, px: number, colors: Record<string, string> = { "#": "#7fa300", o: "#d9f27a", s: "#4c6500" }) {
  logoArt.forEach((row, j) => [...row].forEach((k, i) => colors[k] && rect(c, colors[k], x + i * px, y + j * px, px, px)));
}
// repeatable "random", so the bench looks the same on every visit
export function random(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

/** Box materials with one drawn face. Order: +x, -x, +y, -y, +z, -z. */
export const faces = (base: number, face: number, m: THREE.Material) => Array.from({ length: 6 }, (_, i) => (i === face ? m : mat(base)));

export function pcbTexture(w: number, h: number, seed: number, base = "#1f6b43", line = "#2f8a58") {
  return drawn(w, h, (c) => {
    const r = random(seed);
    rect(c, base, 0, 0, w, h);
    c.strokeStyle = line;
    c.lineWidth = 2;
    for (let i = 0; i < (w * h) / 1300; i++) {
      const x = Math.floor(r() * w);
      const y = Math.floor(r() * h);
      const a = 12 + r() * 50;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + a, y);
      c.lineTo(x + a + 14, y + (r() < 0.5 ? 14 : -14));
      c.lineTo(x + a + 14 + r() * 40, y + (r() < 0.5 ? 14 : -14));
      c.stroke();
      rect(c, "#c9b45a", x - 2, y - 2, 4, 4);
    }
  });
}
