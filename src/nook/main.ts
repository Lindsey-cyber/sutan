// 雨夜 · 阅读角：可以自由转动的 3D 版本。
// 房间的光照在 Blender/Cycles 里烘焙进贴图（render/jobs/bake_web.py），这里不打光直接显示；
// 需要会动或会折射的东西在这里实时做：窗外城市、玻璃上的雨、灯罩的光晕、威士忌杯。
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const GLB_URL = (import.meta.env.VITE_NOOK_GLB as string | undefined) ?? '/nook/nook.glb';
const BAKE_SCALE = 2.0; // the bake stores lighting * 0.5 so bright spots do not clip

// ------------------------------------------------------------------ renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.55;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.03, 3000);

// ------------------------------------------------------------------ the city outside (its own scene, drawn behind the room)
const city = new THREE.Scene();
city.fog = new THREE.FogExp2(0x06080c, 0.0026);
const rand = mulberry32(11);

function windowsTexture(): THREE.CanvasTexture {
  const cols = 48, rows = 96, cw = 8, ch = 8;
  const c = document.createElement('canvas');
  c.width = cols * cw; c.height = rows * ch;
  const g = c.getContext('2d')!;
  g.fillStyle = '#050507'; g.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      if (rand() > 0.2) continue;
      const warm = rand() < 0.75;
      const b = 0.35 + rand() * 0.65;
      const [r, gg, bb] = warm ? [255, 196, 130] : [205, 225, 255];
      g.fillStyle = `rgba(${r},${gg},${bb},${b})`;
      g.fillRect(x * cw + 1, y * ch + 2, cw - 3, ch - 4);
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter;
  t.anisotropy = 4;
  return t;
}
const winTex = windowsTexture();
const FLOOR_H = 26; // we are ~9 floors up
for (let i = 0; i < 300; i++) {
  const d = 110 + Math.pow(rand(), 1.3) * 900;
  const x = (rand() * 2.4 - 1.2) * (d * 0.9 + 40);
  const w = 16 + rand() * 29, dp = 16 + rand() * 29;
  const h = rand() < 0.75 ? 10 + rand() * 30 : 45 + rand() * 145;
  const tex = winTex.clone();
  tex.repeat.set(w / (1.7 * 48), h / (3.2 * 96));
  tex.offset.set(rand(), rand());
  const lum = 0.12 + rand() * 0.75;
  const m = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(lum, lum, lum) });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, dp), m);
  b.position.set(x, -FLOOR_H + h / 2, -d);
  b.rotation.y = (rand() - 0.5) * 0.7;
  city.add(b);
}
// street lights and cars: glowing points
{
  const pos: number[] = [], col: number[] = [];
  for (const roadZ of [45, 80, 140, 230, 380, 600])
    for (let i = 0; i < 90; i++) {
      const x = -330 + i * 7.5 + (rand() - 0.5) * 2;
      for (const side of [-6, 6]) {
        pos.push(x, -FLOOR_H + 8.5, -(roadZ + side));
        const warm = roadZ < 150 || rand() < 0.6;
        col.push(...(warm ? [1.0, 0.62, 0.3] : [0.8, 0.9, 1.0]));
      }
      if (rand() < 0.3) {
        pos.push(x, -FLOOR_H + 0.8, -(roadZ + (rand() - 0.5) * 6));
        col.push(...(rand() < 0.5 ? [1.0, 0.1, 0.05] : [1.0, 0.95, 0.85]));
      }
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 64;
  const dg = dot.getContext('2d')!;
  const gr = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  dg.fillStyle = gr; dg.fillRect(0, 0, 64, 64);
  const pm = new THREE.PointsMaterial({ size: 2.6, map: new THREE.CanvasTexture(dot), vertexColors: true, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  city.add(new THREE.Points(geo, pm));
}
// rainy night sky: dark at the top, glowing a little at the horizon
{
  const sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 vP;
      void main(){ float t = pow(clamp((vP.y + 0.05) / 0.5, 0., 1.), 0.6);
        vec3 c = mix(vec3(0.035,0.034,0.042), vec3(0.003,0.004,0.008), t);
        gl_FragColor = vec4(c, 1.); }`,
  }));
  city.add(sky);
}
const cityRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace });
scene.background = cityRT.texture; // screen-aligned: the city shows only where the room is open (the window)

// ------------------------------------------------------------------ rain on the glass
const rainUniforms = {
  tCity: { value: cityRT.texture },
  uRes: { value: new THREE.Vector2(1, 1) },
  uTime: { value: 0 },
  uSize: { value: new THREE.Vector2(3.7, 2.62) },
};
const rainMaterial = new THREE.ShaderMaterial({
  uniforms: rainUniforms, transparent: true, depthWrite: false,
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tCity; uniform vec2 uRes; uniform float uTime; uniform vec2 uSize;
    varying vec2 vUv;
    float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
    vec2 h22(vec2 p){ float n = h21(p); return vec2(n, h21(p+n)); }
    // returns (offset.xy, mask) for one layer of beads
    vec3 beads(vec2 p, float cell, float rmax){
      vec2 id = floor(p/cell), f = fract(p/cell) - .5;
      vec2 o = h22(id) - .5; float r = (0.12 + 0.3*h21(id+3.1)) * rmax;
      if (h21(id+7.7) > 0.3) return vec3(0.);
      vec2 d = (f - o*0.6); float l = length(d*vec2(1.,0.85));
      float m = smoothstep(r, r*0.75, l);
      return vec3(d/r*m, m);
    }
    // a few drops that run down and leave a broken trail
    vec3 runs(vec2 p){
      float colW = 0.07; vec2 id = vec2(floor(p.x/colW), 0.);
      float seed = h21(id);
      if (seed > 0.35) return vec3(0.);
      float speed = 0.04 + 0.1*h21(id+1.3);
      float y = uSize.y * (1. - fract(uTime*speed + seed*7.)) ;           // head height
      float x = (id.x + .5)*colW + sin(p.y*18. + seed*6.)*0.006;
      vec2 d = vec2(p.x - x, p.y - y);
      float r = 0.0045 + 0.0025*seed;
      float head = smoothstep(r, r*0.7, length(d*vec2(1., 0.75)));
      // trail above the head: tiny beads spaced irregularly
      float t = p.y - y;
      float trail = 0.;
      if (t > 0. && t < 0.25) {
        float k = floor(t/0.012); float cy = (k+.5)*0.012;
        float rr = r*0.35*(1. - t/0.25)*step(0.25, h21(id+k));
        trail = smoothstep(rr, rr*0.6, length(vec2(p.x - x, (t - cy)*0.8)));
      }
      float m = max(head, trail);
      return vec3(d/r*head + vec2(0.), m);
    }
    void main(){
      vec2 p = vUv * uSize;                     // metres across the pane
      vec3 a = beads(p, 0.010, 0.5);
      vec3 b = beads(p + 3.7, 0.022, 0.5);
      vec3 c = runs(p);
      vec2 off = a.xy*0.35 + b.xy*0.7 + c.xy*1.2;
      float m = clamp(a.z + b.z + c.z, 0., 1.);
      vec2 suv = gl_FragCoord.xy / uRes;
      // a water bead works like a tiny lens: it shows a flipped, shrunken view of what is behind it
      vec3 seen = texture2D(tCity, suv - off * 0.02).rgb;
      vec3 glint = vec3(1.0, 0.78, 0.55) * pow(clamp(1. - length(off - vec2(-0.35, 0.45)), 0., 1.), 8.) * 0.6;
      vec3 col = seen * 0.9 + glint + vec3(0.006, 0.007, 0.009);
      float alpha = max(m * 0.85, 0.05);        // the clean glass still carries a faint reflection
      gl_FragColor = vec4(mix(vec3(0.03,0.035,0.045), col, m), alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});

// ------------------------------------------------------------------ load the baked room
const loading = document.getElementById('loading')!;
const lampPos = new THREE.Vector3(0.53, 1.0, 0.51);
const views: Record<string, { pos: THREE.Vector3; target: THREE.Vector3 }> = {};

new GLTFLoader().load(GLB_URL, (gltf) => {
  const root = gltf.scene;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    const name = mat?.name ?? '';
    if (name.startsWith('BAKE_')) {
      mesh.material = new THREE.MeshBasicMaterial({ map: mat.map, color: new THREE.Color(BAKE_SCALE, BAKE_SCALE, BAKE_SCALE) });
    } else if (o.name.startsWith('Glass')) {
      mesh.material = rainMaterial;
      mesh.renderOrder = 10;
      const bb = new THREE.Box3().setFromObject(mesh); const s = bb.getSize(new THREE.Vector3());
      rainUniforms.uSize.value.set(s.x, s.y);
    } else if (o.name.startsWith('Shade')) {
      mesh.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.3, 1.85, 1.35), side: THREE.DoubleSide });
    } else if (o.name.startsWith('Tumbler')) {
      mesh.material = new THREE.MeshPhysicalMaterial({ transmission: 1, roughness: 0.04, ior: 1.5, thickness: 0.004,
        envMap: env, envMapIntensity: 0.6, color: 0xffffff });
    } else if (o.name.startsWith('Whisky')) {
      mesh.material = new THREE.MeshPhysicalMaterial({ transmission: 0.9, roughness: 0.02, ior: 1.36, thickness: 0.02,
        attenuationColor: new THREE.Color(0.85, 0.42, 0.1), attenuationDistance: 0.02, color: 0xffd9a8, envMap: env });
    } else if (o.name.startsWith('Ice')) {
      mesh.material = new THREE.MeshPhysicalMaterial({ transmission: 1, roughness: 0.08, ior: 1.31, thickness: 0.03, envMap: env });
    }
  });
  scene.add(root);
  const get = (n: string, fb: THREE.Vector3) => root.getObjectByName(n)?.getWorldPosition(new THREE.Vector3()) ?? fb;
  lampPos.copy(get('M_Lamp', lampPos));
  const glass = get('M_Glass', new THREE.Vector3(0.48, 0.55, 0.77));
  const win = get('M_Window', new THREE.Vector3(-0.15, 1.31, -0.1));
  views.mid = { pos: get('M_CamMid', new THREE.Vector3(-1.95, 1.2, 3.85)), target: get('M_CamMidTarget', new THREE.Vector3(0.05, 0.82, 0.45)) };
  views.table = { pos: glass.clone().add(new THREE.Vector3(-0.25, 0.22, 0.75)), target: glass.clone().add(new THREE.Vector3(0, 0.05, -0.1)) };
  views.window = { pos: new THREE.Vector3(-1.55, 1.35, 1.7), target: new THREE.Vector3(-0.9, 1.15, -0.1) };
  views.chair = { pos: new THREE.Vector3(0.6, 1.05, 1.35), target: new THREE.Vector3(-0.55, 0.55, 0.95) };
  // light for the few things that are not baked (plant leaves)
  const pl = new THREE.PointLight(0xffb87a, 1.6, 0, 2); pl.position.copy(lampPos); scene.add(pl);
  scene.add(new THREE.HemisphereLight(0x6d7f9c, 0x2a1d14, 0.25));
  goTo('mid', true);
  loading.style.opacity = '0';
  setTimeout(() => loading.remove(), 900);
}, (e) => {
  if (e.total) loading.textContent = `加载中 ${Math.round((e.loaded / e.total) * 100)}%`;
}, (err) => { loading.textContent = '加载失败：' + String(err); });

// ------------------------------------------------------------------ controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 0.15;
controls.maxDistance = 4.2;
controls.screenSpacePanning = true;
controls.maxPolarAngle = Math.PI * 0.92;
const ROOM = new THREE.Box3(new THREE.Vector3(-2.45, 0.08, 0.05), new THREE.Vector3(2.25, 2.75, 4.85));
let anim: { t: number; from: [THREE.Vector3, THREE.Vector3]; to: [THREE.Vector3, THREE.Vector3] } | null = null;
function goTo(name: string, instant = false) {
  const v = views[name]; if (!v) return;
  if (instant) { camera.position.copy(v.pos); controls.target.copy(v.target); controls.update(); return; }
  anim = { t: 0, from: [camera.position.clone(), controls.target.clone()], to: [v.pos.clone(), v.target.clone()] };
}
document.querySelectorAll<HTMLButtonElement>('#ui button').forEach((b) => b.addEventListener('click', () => goTo(b.dataset.view!)));

// ------------------------------------------------------------------ post: lamp glow
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.32, 0.5, 1.6);
composer.addPass(bloom);
composer.addPass(new OutputPass());

function resize() {
  const w = window.innerWidth, h = window.innerHeight, dpr = renderer.getPixelRatio();
  renderer.setSize(w, h); composer.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  cityRT.setSize(Math.floor(w * dpr), Math.floor(h * dpr));
  rainUniforms.uRes.value.set(w * dpr, h * dpr);
}
window.addEventListener('resize', resize);
resize();

const clock = new THREE.Timer();
renderer.setAnimationLoop(() => {
  clock.update();
  const dt = Math.min(clock.getDelta(), 0.05);
  rainUniforms.uTime.value += dt;
  if (anim) {
    anim.t = Math.min(1, anim.t + dt / 1.4);
    const k = anim.t < 0.5 ? 4 * anim.t ** 3 : 1 - (-2 * anim.t + 2) ** 3 / 2;
    camera.position.lerpVectors(anim.from[0], anim.to[0], k);
    controls.target.lerpVectors(anim.from[1], anim.to[1], k);
    if (anim.t >= 1) anim = null;
  }
  controls.update();
  ROOM.clampPoint(camera.position, camera.position); // stay inside the room
  // the city is drawn with the same camera, then shown behind the room
  renderer.setRenderTarget(cityRT);
  renderer.render(city, camera);
  renderer.setRenderTarget(null);
  composer.render();
});

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
