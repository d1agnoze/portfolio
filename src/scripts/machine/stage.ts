// Renderer, camera and the trick that puts the live page on the monitor: <body> gets the same projection as the
// 3D screen (a CSS matrix3d), and the canvas in front of it has a transparent hole where the picture is.
import * as THREE from "three";
import { SCREEN, type Pose } from "./models";

const FOV = 32;

// low resolution, few colours, ordered dither: the look of a 1996 CD-ROM. Alpha survives, for the hole.
const pixelPass = {
  vertexShader: `varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `
    uniform sampler2D map; varying vec2 v;
    float bayer(vec2 p) {
      vec2 a = mod(p, 2.0), b = mod(floor(p / 2.0), 2.0);
      float m1 = a.x * 2.0 + a.y * 3.0 - a.x * a.y * 4.0;
      float m2 = b.x * 2.0 + b.y * 3.0 - b.x * b.y * 4.0;
      return (m1 * 4.0 + m2 + 0.5) / 16.0;
    }
    void main() {
      vec4 c = texture2D(map, v);
      vec3 rgb = c.a > 0.0 ? c.rgb / c.a : vec3(0.0);
      rgb = rgb * (1.0 + rgb * 0.12) / (1.0 + rgb * 0.45);
      rgb = pow(clamp(rgb, 0.0, 1.0), vec3(1.0 / 2.2));
      vec2 q = v - 0.5;
      rgb *= 1.0 - dot(q, q) * 0.55;
      const float LEVELS = 22.0;
      rgb = floor(rgb * LEVELS + bayer(gl_FragCoord.xy)) / LEVELS;
      gl_FragColor = vec4(clamp(rgb, 0.0, 1.0) * c.a, c.a);
    }`,
};

export function createStage(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  renderer.setClearColor(0x120d0a, 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 60);
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const pass = new THREE.ShaderMaterial({ ...pixelPass, uniforms: { map: { value: target.texture } }, blending: THREE.NoBlending, depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pass);
  quad.frustumCulled = false;
  const flat = new THREE.Scene().add(quad);
  const flatCamera = new THREE.Camera();

  // css pixels: the canvas can overhang the window by a pixel or two, so that its own pixels stay whole
  const size = { w: 1, h: 1, page: 1 };
  function resize(page: number) {
    const px = innerWidth < 700 ? 1 : Math.max(2, Math.round(innerWidth / 900));
    const w = Math.ceil(innerWidth / px);
    const h = Math.ceil(innerHeight / px);
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    target.setSize(w, h);
    Object.assign(size, { w: w * px, h: h * px, page });
    canvas.style.width = `${size.w}px`;
    canvas.style.height = `${size.h}px`;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  /** Where the camera sees exactly the page as it was: the picture fills the window, its top edge at the top. */
  function pagePose(screen: THREE.Object3D): Pose {
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const perPx = SCREEN.w / size.page;
    const dist = (size.h * perPx) / (2 * half);
    screen.updateWorldMatrix(true, false);
    return {
      pos: screen.localToWorld(new THREE.Vector3((size.w / 2 - size.page / 2) * perPx, SCREEN.h / 2 - (size.h / 2) * perPx, dist)),
      quat: screen.getWorldQuaternion(new THREE.Quaternion()),
    };
  }

  const m = new THREE.Matrix4();
  const step = new THREE.Matrix4();
  /** matrix3d() that lays a page-wide, 4:3 element (transform-origin 0 0) over the 3D screen. */
  function pageMatrix(screen: THREE.Object3D): string {
    const s = SCREEN.w / size.page;
    m.set(size.w / 2, 0, 0, size.w / 2, 0, -size.h / 2, 0, size.h / 2, 0, 0, 0, 0, 0, 0, 0, 1); // clip space to css pixels
    m.multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse).multiply(screen.matrixWorld);
    m.multiply(step.set(s, 0, 0, -SCREEN.w / 2, 0, -s, 0, SCREEN.h / 2, 0, 0, 1, 0, 0, 0, 0, 1));
    const e = m.elements;
    const w = e[15] || 1;
    e[2] = e[6] = e[14] = 0;
    e[10] = w;
    return `matrix3d(${e.map((n) => +(n / w).toFixed(9)).join(",")})`;
  }

  function render(scene: THREE.Scene) {
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(flat, flatCamera);
  }

  return { renderer, camera, size, resize, pagePose, pageMatrix, render };
}
export type Stage = ReturnType<typeof createStage>;
