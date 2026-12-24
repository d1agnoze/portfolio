// Fewer, bigger meshes. The scene is built from hundreds of small boxes, and each one is a draw call (two when shadows
// are redrawn). Whatever never moves on its own is merged; plain colours go into the vertices, so they all share one material.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const painted = new THREE.MeshLambertMaterial({ vertexColors: true });

/** Merges the opaque Lambert meshes under `root`, leaving `keep` (and everything below it) as it is. */
export function bake(root: THREE.Object3D, ...keep: THREE.Object3D[]) {
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();
  const piles = new Map<string, { material: THREE.Material; cast: boolean; receive: boolean; parts: THREE.BufferGeometry[] }>();
  const done: THREE.Mesh[] = [];

  const visit = (o: THREE.Object3D) => {
    if (keep.includes(o)) return;
    o.children.forEach(visit);
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || o.userData.hit) return;
    const materials: THREE.Material[] = Array.isArray(o.material) ? o.material : [o.material];
    if (!materials.every((m) => m instanceof THREE.MeshLambertMaterial && !m.transparent)) return;
    const whole: THREE.BufferGeometry = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(toRoot.clone().multiply(o.matrixWorld));
    const count = whole.attributes.position.count;
    const groups = Array.isArray(o.material) ? whole.groups : [{ start: 0, count, materialIndex: 0 }];
    for (const { start, count: n, materialIndex = 0 } of groups) {
      const m = materials[materialIndex] as THREE.MeshLambertMaterial;
      const plain = !m.map && m.side === THREE.FrontSide;
      const part = new THREE.BufferGeometry();
      for (const name of ["position", "normal", "uv"]) {
        const a = whole.attributes[name] as THREE.BufferAttribute;
        part.setAttribute(name, new THREE.BufferAttribute(a.array.slice(start * a.itemSize, (start + n) * a.itemSize), a.itemSize));
      }
      if (plain) part.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => m.color.toArray()[i % 3]), 3));
      const material = plain ? painted : m;
      const key = `${material.uuid}${o.castShadow}${o.receiveShadow}`;
      if (!piles.has(key)) piles.set(key, { material, cast: o.castShadow, receive: o.receiveShadow, parts: [] });
      piles.get(key)!.parts.push(part);
    }
    done.push(o);
  };
  visit(root);

  for (const o of done) {
    // a mesh can carry children that stay, so only childless ones leave the tree
    if (o.children.length) o.geometry = new THREE.BufferGeometry();
    else o.removeFromParent();
  }
  for (const { material, cast, receive, parts } of piles.values()) {
    const merged = new THREE.Mesh(mergeGeometries(parts), material);
    merged.castShadow = cast;
    merged.receiveShadow = receive;
    root.add(merged);
  }
}
