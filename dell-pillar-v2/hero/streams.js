// Dell pillar hero: vertical streams (from hero-lab-2/three-fx2.js, mode 'vstreams'). Particles rise and fall on rails
// mostly left and right of the copy; the camera is tilted up so the rails converge towards the top.
import * as THREE from '../vendor/three.module.min.js';

export async function create(mode, env) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  env.over.append(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 2, .1, 120);
  const fx = vstreams(scene, camera, env);

  let W = 0, H = 0;
  const resize = () => {
    const w = canvas.clientWidth || env.over.clientWidth, h = canvas.clientHeight || env.over.clientHeight;
    if (w === W && h === H) return; W = w; H = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  let t0 = performance.now(), last = t0, raf = 0, visible = true, dead = false;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); }); io.observe(env.hero);
  const sm = { x: 0, y: 0 };
  function frame(now) {
    raf = 0; if (dead || !visible) return;
    raf = requestAnimationFrame(frame);
    resize();
    const rm = env.rm(), sl = env.slow();
    const dt = rm ? 0 : Math.min(.05, (now - last) / 1000) / sl; last = now;
    const t = (now - t0) / 1000 / sl;
    const p = env.ptr;
    let nx = 0, ny = 0;
    if (p.inside) { const hr = env.hero.getBoundingClientRect(), cr = canvas.getBoundingClientRect(); nx = ((hr.left + p.px - cr.left) / cr.width) * 2 - 1; ny = -(((hr.top + p.py - cr.top) / cr.height) * 2 - 1); }
    else if (!rm) { nx = Math.sin(t * .3) * .5; ny = -.35 + Math.cos(t * .23) * .25; }
    sm.x += (nx - sm.x) * .07; sm.y += (ny - sm.y) * .07;
    fx.update({ t: rm ? 99 : t, dt, mx: sm.x, my: sm.y, inside: p.inside, rm, scroll: Math.min(1, env.scroll() / env.hero.offsetHeight) });
    renderer.render(scene, camera);
    canvas.classList.add('on');
  }
  raf = requestAnimationFrame(frame);
  return {
    kind: 'over', lib: `Three.js r${THREE.REVISION}`,
    replay() { t0 = performance.now(); fx.replay?.(); },
    destroy() { dead = true; cancelAnimationFrame(raf); io.disconnect(); scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); },
  };
}

/* ---------- vertical streams: up and down, perspective receding upwards ---------- */
function vstreams(scene, camera, env) {
  // camera low and pitched up: vertical rails converge to a vanishing point above the hero, like the rack render
  const CAM = { y: -5, z: 15, ly: 9 };
  camera.fov = 46; camera.updateProjectionMatrix();
  camera.position.set(0, CAM.y, CAM.z); camera.lookAt(0, CAM.ly, 0);
  const Y0 = -9, Y1 = 30, N = 360, RAILS = 60;
  // most rails run left and right of the copy; only a few single particles cross the centre
  const rails = Array.from({ length: RAILS }, (_, i) => {
    const centre = i < RAILS * .08, side = Math.random() < .5 ? -1 : 1;
    return { x: centre ? (Math.random() * 2 - 1) * 4 : side * (6.5 + Math.random() * 11), z: -10 + Math.random() * 13, dir: Math.random() < .55 ? 1 : -1, centre };
  });
  const geo = new THREE.PlaneGeometry(1, 1);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uIntro: { value: 0 } },
    vertexShader: `attribute vec3 aCol; attribute float aDir; varying vec2 vUv; varying vec3 vCol; varying float vDir; varying float vY; varying float vSx;
      void main(){ vUv = uv; vCol = aCol; vDir = aDir; vec4 w = modelMatrix * instanceMatrix * vec4(position,1.); vY = w.y;
        gl_Position = projectionMatrix * viewMatrix * w; vSx = gl_Position.x / gl_Position.w; }`,
    fragmentShader: `uniform float uIntro; varying vec2 vUv; varying vec3 vCol; varying float vDir; varying float vY; varying float vSx;
      void main(){ float x = vDir > 0. ? vUv.y : 1. - vUv.y; float tail = pow(x, 2.4); float head = smoothstep(.9, 1., x) * 1.8;
        float core = pow(1. - abs(vUv.x - .5) * 2., 1.5);
        float side = mix(.3, 1., smoothstep(.42, .7, abs(vSx)));   // screen-space: dimmer behind the copy and buttons (NDC |x| < ~.5)
        float fade = side * smoothstep(${Y0}. , ${Y0 + 5}., vY) * (1. - smoothstep(${Y1 - 14}., ${Y1}., vY));   // thin out as they recede upwards
        vec3 c = vCol * (tail + head) * core * fade * uIntro * 1.9; float a = clamp(max(c.r, max(c.g, c.b)), 0., 1.);
        gl_FragColor = vec4(c, a); }`,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const col = new Float32Array(N * 3), dirA = new Float32Array(N);
  const palette = [new THREE.Color('#ff7fbf'), new THREE.Color('#ffffff'), new THREE.Color('#8fb0ff'), new THREE.Color('#db1f79'), new THREE.Color('#7fe6ff')];
  const P = [];
  for (let i = 0; i < N; i++) {
    let r = rails[(Math.random() * RAILS) | 0];
    if (r.centre && Math.random() < .7) r = rails[RAILS - 1 - ((Math.random() * RAILS * .5) | 0)];   // keep the centre rails sparse
    const c = palette[(Math.random() * palette.length) | 0].clone().multiplyScalar(.3 + Math.random() * .7);
    col.set([c.r, c.g, c.b], i * 3); dirA[i] = r.dir;
    P.push({ r, y: Y0 + Math.random() * (Y1 - Y0), sp: 2 + Math.random() * 7, len: 1.2 + Math.random() * 3.8, th: .035 + Math.random() * .06 });
  }
  geo.setAttribute('aCol', new THREE.InstancedBufferAttribute(col, 3));
  geo.setAttribute('aDir', new THREE.InstancedBufferAttribute(dirA, 1));
  scene.add(mesh);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
  let intro = 0;
  return {
    replay() { intro = 0; },
    update({ dt, mx, my, rm, scroll }) {
      intro = rm ? 1 : Math.min(1, intro + dt / 1.6);
      mat.uniforms.uIntro.value = intro;
      camera.position.x = mx * 1.2; camera.position.y = CAM.y + my * .5 - scroll * 2;
      camera.lookAt(mx * .3, CAM.ly - scroll * 2, 0);
      const boost = 1 + (1 - intro) * 2.5;
      for (let i = 0; i < N; i++) {
        const p = P[i];
        p.y += p.r.dir * p.sp * dt * boost;
        if (p.y > Y1) p.y = Y0; if (p.y < Y0) p.y = Y1;
        v.set(p.r.x, p.y, p.r.z); s.set(p.th, p.len * (1 + (1 - intro) * 1.5), 1);
        m4.compose(v, q, s); mesh.setMatrixAt(i, m4);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
