// How to choose, variant C, 3D view (Lisa 12-23). Two real Dell PowerEdge models from Lisa's Blender files
// (dell_r9815/reference_hmx): R760xs = 2U (assets/3d/r760xs.glb), R660xs = 1U (assets/3d/r660xs.glb). Exported per part group
// (bezel, chassis, lid, drv, fans, cpu, sinks, dimms, riser, psu), textures cut to 1024px webp, meshopt-compressed with gltfpack.
// The picture sits on the section background (transparent canvas, no card). focus(k, sel) moves parts and the camera for that
// question: size = 1U stacked over 2U with height rulers, gpu = lid off + riser cards lifted, drv = bezel off + drives pulled,
// cpu = lid off + heatsinks lifted. Hotspot buttons (.gx-spot[data-k]) follow their 3D anchors. Units: mm, y up, front = +z.
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/three-ex/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/three-ex/meshopt_decoder.module.js';
import { RoomEnvironment } from './vendor/three-ex/RoomEnvironment.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = (n, d) => (getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const H2 = 89, H1 = 45, GAP = 40; // model heights (2U, 1U) and the gap when stacked

function mount(host) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = 'gx3-canvas';
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  const cam = new THREE.PerspectiveCamera(28, 1, 10, 20000);
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-600, 1400, 900); scene.add(key);

  // ---- models: M[id] = { root, parts: { name: Group } } ----
  const M = {}, items = []; // items: every animated node { node, home, to, op, opNow, model }
  const item = (node, model) => { const it = { node, home: node.position.clone(), to: node.position.clone(), qhome: node.quaternion.clone(), qto: node.quaternion.clone(), op: 1, opNow: 1, model, delay: 0 }; node.userData.it = it; items.push(it); return it; };
  const mk = (id) => { const root = new THREE.Group(); scene.add(root); M[id] = { root, parts: {}, it: item(root, null), ready: false }; return M[id]; };
  const m2 = mk('2u'), m1 = mk('1u'); host.__nsl3d = M;

  // soft floor shadow under each model (drawn on the section background)
  const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(15,20,30,.38)'); r.addColorStop(1, 'rgba(15,20,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const addShadow = (m, w, d) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = -.5; s.renderOrder = -1; s.userData.base = { op: 1, tr: true }; m.root.add(s); };
  addShadow(m2, 760, 1000); addShadow(m1, 700, 960);

  // height rulers for the size shot (brand colour)
  const BRAND = new THREE.Color(css('--brand-default', '#b91f69'));
  const rmat = new THREE.MeshBasicMaterial({ color: BRAND });
  const bar = (w, h, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), rmat); o.position.set(x, y, z); return o; };
  const ruler = new THREE.Group(); scene.add(ruler); item(ruler, null);
  const rx = -275, rz = 360;
  [[0, H2], [H2 + GAP, H2 + GAP + H1]].forEach(([a, b]) => ruler.add(bar(3, b - a, 3, rx, (a + b) / 2, rz), bar(16, 3, 3, rx, a + 1.5, rz), bar(16, 3, 3, rx, b - 1.5, rz)));


  // ---- GPU (procedural, passive data-centre card like the photo in the old bento: champagne shroud, fin ends, bracket) ----
  // Lies flat in the rear riser (2U: full-height cards sit parallel to the board, Lisa 12-23). Local: length z, height x, thickness y.
  const GPU = (() => {
    const g = new THREE.Group(); g.name = 'gpu';
    const std = (c, m, r) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
    const gold = std(0xcdb892, .85, .32), goldL = std(0xe2d3b0, .8, .28), dark = std(0x1a1d22, .4, .6), fin = std(0xb9bec6, .9, .3), steel = std(0xaab0b8, .9, .35), pcb = std(0x14301f, .1, .7), pin = std(0xd4a640, 1, .25);
    const B = (w, hh, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); o.position.set(x, y, z); g.add(o); return o; };
    const L = 250, W = 104, T = 32;
    B(W, T - 6, L - 16, gold, 0, 0, 0);                       // shroud body
    B(W - 14, 4, L - 40, goldL, 4, T / 2 - 2, 0);              // raised top plate
    B(2, 1, L - 40, dark, -W / 2 + 14, T / 2 - 1.5, 0);        // seam line
    for (let i = 0; i < 6; i++) B(W - 30, .6, 2, dark, 8, T / 2 + .3, -L / 2 + 40 + i * 6); // vent grooves near the bracket end
    [-1, 1].forEach((e) => {                                     // open ends with heatsink fins
      B(W - 4, T - 8, 6, dark, 0, 0, e * (L / 2 - 6));
      for (let i = 0; i < 26; i++) B(1.2, T - 10, 7, fin, -W / 2 + 6 + i * 3.7, 0, e * (L / 2 - 6));
    });
    B(W + 6, 1.6, L, pcb, -3, -T / 2 + .5, 0);                 // board
    for (let i = 0; i < 40; i++) B(4, 1.7, 1.4, pin, -W / 2 - 4, -T / 2 + .5, -L / 2 + 30 + i * 2.2); // PCIe x16 fingers
    const br = B(W + 16, T + 4, 1.4, steel, 0, 0, -L / 2 - 1); // bracket
    for (let i = 0; i < 9; i++) B(8, T - 8, 1.6, dark, -W / 2 + 6 + i * 11, 0, -L / 2 - 1);
    B(14, 10, 22, dark, W / 2 - 14, T / 2 + 2, L / 2 - 18);    // power connector
    g.position.set(100, 60, -232);
    return g;
  })();

  // size labels next to the rulers
  const dimEls = [['88.9 mm', V3(-275, H2 / 2, 360)], ['44.5 mm', V3(-275, H2 + GAP + H1 / 2, 360)]].map(([t, at]) => { const e = document.createElement('span'); e.className = 'gx3-dim'; e.textContent = t; host.appendChild(e); return { e, at }; });

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const load = (m, url, done) => loader.load(url, (gltf) => {
    gltf.scene.children.slice().forEach((g) => { m.root.add(g); m.parts[g.name] = g; item(g, m); });
    m.root.traverse((o) => { if (o.isMesh && !o.userData.base) { o.material = o.material.clone(); o.userData.base = { op: o.material.opacity, tr: o.material.transparent }; } });
    m.ready = true; apply(true); done && done();
  });
  load(m2, 'assets/3d/r760xs.glb', () => { m2.root.add(GPU); m2.parts.gpu = GPU; item(GPU, m2); GPU.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.userData.base = { op: 1, tr: false }; } }); apply(true); host.dataset.ready = '1'; load(m1, 'assets/3d/r660xs.glb', () => load(m2, 'assets/3d/lff12.glb')); });

  // ---- shots ----
  const P = (m, n) => m.parts[n] && m.parts[n].userData.it;
  const pos = (n) => (m2.parts[n] ? m2.parts[n].position : V3(0, 0, 0));
  const ANCHOR = {
    size: () => cur === 'size' ? V3(-275, H2 + GAP / 2, 360) : V3(-235, H2, 365),
    gpu: () => cur === 'gpu' ? pos('gpu').clone().add(V3(0, 22, 0)) : V3(70, 60, -240),
    drv: () => cur === 'drv' ? V3(-120, 60, 500) : V3(-120, 45, 300),
    cpu: () => cur === 'cpu' ? V3(-11, 20, -66) : V3(60, 45, -66)
  };
  // one best angle per question; drag-to-turn only when the "Вращение" option is on
  const SHOT = {
    size: { cam: V3(-860, 400, 1080), look: V3(-10, 85, 50) },
    gpu: { cam: V3(700, 600, -820), look: V3(60, 110, -200), lid: V3(0, 900, -120), fade: /^(lid|riser)$/, gpu: V3(0, 150, 0) },
    drv: { cam: V3(480, 760, 1250), look: V3(0, 40, 330), fan: true },
    cpu: { cam: V3(420, 1250, 720), look: V3(40, 40, -50), lid: V3(0, 900, -60), fade: /^(lid|sinks)$/, parts: { sinks: V3(0, 160, 0) } }
  };
  const SHOT_D = {
    size: { cam: V3(900, 430, 1120), look: V3(-50, 85, 100) },
    drv: { cam: V3(560, 820, 1400), look: V3(-20, 40, 300) },
    cpu: { cam: V3(311, 1177, 740), look: V3(-87, 30, -8) }, // CPU and GPU closer and further right (Lisa 12-23)
    gpu: { cam: V3(844, 668, -872), look: V3(110, 70, -94) }
  };
  let cur = 'size', sel = null, prev = null, started = false, dtype = null, keepBezel = false;
  const camPos = SHOT.size.cam.clone(), camLook = SHOT.size.look.clone(), look = camLook.clone();
  cam.position.copy(camPos);
  let t0 = performance.now();
  const Y = V3(0, 1, 0), X = V3(1, 0, 0), qa = new THREE.Quaternion();

  function apply(snap) {
    // variant D (scroll story, host data-view="d"): size from the right side, wider shots so the text column stays clear
    const dv = host.dataset.view === 'd', s = Object.assign({}, SHOT[cur] || SHOT.size, dv ? SHOT_D[cur] : null), size = cur === 'size';

    // 1U: stacked over the 2U for size (same look as the 2U, Lisa 12-23), lifted away otherwise
    m1.it.to.set(0, size ? H2 + GAP : 520, size ? 0 : -200); m1.it.op = size ? 1 : 0;
    m2.it.to.set(0, 0, 0); m2.it.op = 1;
    ruler.userData.it.op = size ? 1 : 0;
    // drive bays of the picked type (LFF = 12 bays from the R7625 model), ordered from the right edge
    const lffOn = dtype === 'lff', bayRx = lffOn ? /^lff_\d+$/ : /^drv_\d+$/;
    const byX = (rx) => Object.keys(m2.parts).filter((n) => rx.test(n)).sort((a, b) => (m2.parts[b].userData.it.home.x - m2.parts[a].userData.it.home.x) || (m2.parts[a].userData.it.home.y - m2.parts[b].userData.it.home.y));
    const nvOn = dtype === 'nvme', order = byX(bayRx); if (nvOn) order.reverse(); // SFF/LFF slide out from the right edge, NVMe from the left
    const drvs = byX(/^drv_\d+$/); if (drvs.length && nvOn !== nvState) { nvState = nvOn; nvme(nvOn, nvOn ? drvs.reverse() : drvs, snap); }
    const nb = Math.max(1, order.length - 1);
    [m1, m2].forEach((m) => Object.keys(m.parts).forEach((n) => {
      const it = P(m, n); if (!it) return;
      it.to.copy(it.home); it.qto.copy(it.qhome); it.op = 1; it.delay = 0; it.path = null;
      if (m !== m2) return;
      if (n === 'gpu') { it.op = cur === 'gpu' ? 1 : 0; if (s.gpu) it.to.add(s.gpu); it.delay = 200; return; }
      if (n === 'lid' && s.lid) it.to.add(s.lid);
      if (s.parts && s.parts[n]) { it.to.add(s.parts[n]); it.delay = 200; }
      if (s.fade && s.fade.test(n)) it.op = 0;
      if (/^drv_/.test(n) && lffOn) it.op = 0;
      if (/^lff_/.test(n) && !lffOn) it.op = 0;
      if (n === 'bezel' && keepBezel) { it.path = null; it.to.set(it.home.x, 102, 278); it.qto.setFromAxisAngle(X, -Math.PI / 2).multiply(it.qhome); }
      else if (n === 'bezel' && (s.fan || prev === 'drv')) { // drives shot: bezel comes off, rises, flips face up and lies on the lid over the drive cage
        const h0 = it.home, up = V3(h0.x, 200, h0.z + 170), out = V3(h0.x, h0.y, h0.z + 170), on = V3(h0.x, 102, 278);
        const flat = new THREE.Quaternion().setFromAxisAngle(X, -Math.PI / 2).multiply(it.qhome);
        it.path = s.fan ? [[out, it.qhome, 380], [up, flat, 480], [on, flat, 420]] : [[up, flat, 380], [out, it.qhome, 420], [h0, it.qhome, 380]];
        it.pathT = null; it.delay = s.fan ? 0 : 450;
        const last = it.path[it.path.length - 1]; it.to.copy(last[0]); it.qto.copy(last[1]);
      }
      const j = order.indexOf(n);
      if (s.fan && j >= 0) { // then the drives slide straight out one by one, from the right edge; the last one stays partly inside
        it.to.add(V3(0, 0, 15 + j / nb * 80)); it.delay = (keepBezel ? 100 : 1350) + j * (lffOn ? 110 : 55);
      }
    }));
    if (snap) items.forEach((it) => { it.node.position.copy(it.to); it.node.quaternion.copy(it.qto); it.opNow = it.op; it.path = null; });
    camPos.copy(s.cam); camLook.copy(s.look); t0 = performance.now(); if (!snap) yawTo = 0; wake();
  }
  // NVMe answer: the SFF bays glow blue (secondary/NVMe colour of the DS bay map)
  const NVC = new THREE.Color(0x1d6cbe);
  // one bay after another, NVMe from the left edge, SFF back from the right (Lisa 12-23)
  const nvT = []; let nvState = false;
  function tint(n, on) { m2.parts[n].traverse((o) => {
    if (!o.isMesh || !o.material || !o.material.emissive) return;
    if (!o.userData.nvm) { o.material = o.material.clone(); o.userData.nvm = o.material.emissive.clone(); o.userData.nvi = o.material.emissiveIntensity; }
    o.material.emissive.copy(on ? NVC : o.userData.nvm); o.material.emissiveIntensity = on ? .55 : o.userData.nvi; }); wake(); }
  function nvme(on, order, snap) { nvT.splice(0).forEach(clearTimeout);
    order.forEach((n, j) => { const k = j; if (snap || RM) tint(n, on); else nvT.push(setTimeout(() => tint(n, on), 120 + k * 45)); }); }
  function focus(k, v, dt) { const nk = SHOT[k] ? k : 'size'; sel = v || null; const dch = (dt || null) !== dtype; dtype = dt || null; if (nk === cur && started) { if (dch) { keepBezel = true; apply(false); keepBezel = false; } return; } started = true; prev = cur; cur = nk; apply(false); } // same part, other answer: nothing moves (1U/2U pick must not replay the bezel)

  // drag to orbit around the target (yaw), only with the rotation option on
  let yaw = 0, yawTo = 0, drag = null, canRot = false;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { if (!canRot) return; drag = { x: e.clientX, y: yawTo }; el.setPointerCapture(e.pointerId); el.classList.add('is-drag'); });
  el.addEventListener('pointermove', (e) => { if (drag) { yawTo = Math.max(-1.1, Math.min(1.1, drag.y - (e.clientX - drag.x) / 260)); wake(); } });
  el.addEventListener('pointerup', () => { drag = null; el.classList.remove('is-drag'); });
  function rotate(on) { canRot = !!on; if (!canRot) { yawTo = 0; drag = null; } wake(); }

  let aspect = 1.4;
  // the canvas runs edge to edge of the window (no crop by the column, Lisa 12-23); the camera still frames the picture box
  const box = host.parentElement; let pw = 1, ph = 1, pl = 0;
  let cw = 1, cl = 0; // canvas width and its left edge relative to the box (C bleeds to the window edges, D stays inside its column)
  const fit = () => {
    const r = box.getBoundingClientRect(), vw = document.documentElement.clientWidth, bleed = host.dataset.view !== 'd';
    pw = Math.max(1, r.width); ph = Math.max(1, r.height); pl = r.left;
    cw = bleed ? vw : pw; cl = bleed ? -pl : 0;
    host.style.left = cl + 'px'; host.style.width = cw + 'px';
    renderer.setSize(cw, ph, false); aspect = pw / ph; cam.aspect = aspect;
    if (bleed) cam.setViewOffset(pw, ph, -pl, 0, vw, ph); else cam.clearViewOffset(); cam.updateProjectionMatrix();
    const hint = host.querySelector('.gx3__hint'); if (hint) { hint.style.right = 'auto'; hint.style.left = (-cl + pw - hint.offsetWidth - 12) + 'px'; }
    wake();
  };
  const ro = new ResizeObserver(fit); ro.observe(box); addEventListener('resize', fit);
  let raf = 0, visible = true;
  const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) wake(); }); io.observe(host);
  const onScroll = () => { if (visible) wake(); }; addEventListener('scroll', onScroll, { passive: true }); // a sticky canvas that starts to move can lose its last frame in some compositors: redraw while scrolling

  // effective opacity of a mesh = model op x part op x its own base opacity
  const setOp = (o, op) => o.traverse((m) => {
    if (!m.isMesh || !m.userData.base) return;
    const b = m.userData.base, v = b.op * op, mt = m.material;
    if (Math.abs(mt.opacity - v) > .002) { mt.opacity = v; const tr = b.tr || v < .995; if (mt.transparent !== tr) { mt.transparent = tr; mt.needsUpdate = true; } mt.depthWrite = !tr; }
    m.visible = v > .02;
  });

  const tmp = V3(0, 0, 0), off = V3(0, 0, 0);
  function frame(now) {
    raf = 0; let moving = false;
    const k = RM ? 1 : .085, ko = RM ? 1 : .12;
    items.forEach((it) => {
      if (it.path && now - t0 >= it.delay) { // keyframed move: segments [pos, quat, ms], eased, from wherever the node was
        if (!it.pathT) it.pathT = { t: now, p: it.node.position.clone(), q: it.node.quaternion.clone() };
        let e = now - it.pathT.t, fp = it.pathT.p, fq = it.pathT.q, done = true;
        for (const [pp, qq, ms] of it.path) { if (RM || e >= ms) { e -= ms; fp = pp; fq = qq; continue; } const u = e / ms, k2 = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; it.node.position.lerpVectors(fp, pp, k2); it.node.quaternion.slerpQuaternions(fq, qq, k2); done = false; break; }
        if (done) { it.node.position.copy(it.to); it.node.quaternion.copy(it.qto); it.path = null; }
        moving = true;
      } else if (!it.path && now - t0 >= it.delay) { if (it.node.position.distanceToSquared(it.to) > .01) { it.node.position.lerp(it.to, k); moving = true; } if (it.node.quaternion.angleTo(it.qto) > .001) { it.node.quaternion.slerp(it.qto, k); moving = true; } }
      if (Math.abs(it.op - it.opNow) > .004) { it.opNow += (it.op - it.opNow) * ko; moving = true; } else it.opNow = it.op;
    });
    // opacities: model level x part level
    [m1, m2].forEach((m) => { if (!m.ready) { m.root.visible = false; return; } m.root.visible = m.it.opNow > .02; Object.values(m.parts).forEach((g) => setOp(g, m.it.opNow * g.userData.it.opNow)); m.root.children.forEach((c) => { if (!m.parts[c.name]) setOp(c, m.it.opNow); }); });
    ruler.visible = ruler.userData.it.opNow > .02; rmat.transparent = true; rmat.opacity = ruler.userData.it.opNow;
    yaw += (yawTo - yaw) * .15; if (Math.abs(yawTo - yaw) > .0005) moving = true;
    // narrow boxes (phones): pull the camera back so the server still fits
    const far = Math.max(1, 1.45 / aspect);
    off.copy(camPos).sub(camLook).multiplyScalar(far).applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw).add(camLook);
    if (cam.position.distanceToSquared(off) > .25) { cam.position.lerp(off, RM ? 1 : .06); moving = true; }
    if (look.distanceToSquared(camLook) > .25) { look.lerp(camLook, RM ? 1 : .06); moving = true; }
    cam.lookAt(look);
    renderer.render(scene, cam);
    host.parentElement.querySelectorAll('.gx-spot[data-k]').forEach((b) => {
      const a = ANCHOR[b.dataset.k]; if (!a) return;
      const p = tmp.copy(a()).project(cam), x = ((p.x + 1) / 2 * cw + cl) / pw * 100, y = (1 - p.y) * 50, ok = m2.ready && p.z < 1 && x > 3 && x < 97 && y > 4 && y < 96;
      b.style.left = x + '%'; b.style.top = y + '%'; b.classList.toggle('is-out', !ok); b.tabIndex = ok ? 0 : -1;
    });
    dimEls.forEach((d) => { const p = tmp.copy(d.at).project(cam); d.e.style.left = ((p.x + 1) / 2 * cw) + 'px'; d.e.style.top = (1 - p.y) * 50 + '%'; d.e.classList.toggle('is-out', cur !== 'size' || ruler.userData.it.opNow < .5); });
    if (visible && (moving || now - t0 < 3500)) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  fit(); apply(true);
  return { focus, rotate, destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('resize', fit); removeEventListener('scroll', onScroll); renderer.dispose(); pmrem.dispose(); el.remove(); dimEls.forEach((d) => d.e.remove()); } };
}

window.NSL3D = { mount };
window.dispatchEvent(new Event('nsl3d-ready'));
