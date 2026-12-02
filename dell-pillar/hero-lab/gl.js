// Raw WebGL2 effects on the hero photo, no libraries. One full-screen triangle, one fragment shader per mode.
const IMG = '../assets/hero-a2-bg.jpg', DEPTH = '../assets/hero-a2-depth.png';

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

const COMMON = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec2 uImg; uniform float uTime; uniform float uDpr;
uniform sampler2D uTex;
out vec4 o;
vec2 coverUV(vec2 f){ float s = max(uRes.x/uImg.x, uRes.y/uImg.y); vec2 sz = uImg*s; return (f - vec2((uRes.x-sz.x)*.5, 0.)) / sz; }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
`;

const FRAG = {
  depth: COMMON + `
uniform sampler2D uDepth; uniform vec2 uMouse; uniform float uScroll; uniform float uIntro; uniform vec2 uPtr;
void main(){
  vec2 f = gl_FragCoord.xy, uv = coverUV(f);
  float ease = 1. - pow(1. - uIntro, 3.);
  // intro: layers start pulled apart by depth and settle into place
  vec2 c = vec2(.5, .45);
  vec2 dir = uMouse * vec2(.022, .014) + vec2(0., -uScroll * .05);
  vec2 st = uv;
  for (int i = 0; i < 4; i++) {
    float d = texture(uDepth, st).r;
    st = uv - dir * (d - .42) - (uv - c) * (1. - ease) * d * .09;
  }
  st = clamp(st, vec2(.001), vec2(.999));
  vec3 col = texture(uTex, st).rgb;
  float d = texture(uDepth, st).r;
  // soft key light from the pointer side, stronger on near surfaces
  float l = exp(-distance(f / uRes, uPtr) * 2.6);
  col += col * .35 * l * smoothstep(.35, .9, d);
  col *= mix(.55, 1., ease);
  o = vec4(col, 1.);
}`,
  ascii: COMMON + `
uniform sampler2D uAtlas; uniform float uN; uniform float uCell; uniform float uIntro; uniform float uReveal; uniform vec2 uPtrPx; uniform float uLens;
vec3 asciiAt(vec2 f, float cell, float appear){
  vec2 cid = floor(f / cell), fr = fract(f / cell);
  vec3 c = texture(uTex, coverUV((cid + .5) * cell)).rgb;
  float lum = clamp(dot(c, vec3(.299,.587,.114)) * 2.1 - .06, 0., 1.);
  float g = min(floor(lum * uN), uN - 1.);
  float shown = step(hash(cid), appear);
  // flicker: unresolved cells cycle glyphs
  float flick = step(appear, hash(cid) + .18);
  g = mix(g, floor(hash(cid + floor(uTime * 14.)) * uN), flick * shown);
  float glyph = texture(uAtlas, vec2((g + fr.x) / uN, fr.y)).r;
  vec3 tint = mix(vec3(.42,.52,1.), vec3(1.,.55,.82), smoothstep(.2,.9,lum));
  return tint * glyph * (.35 + lum * 1.5) * shown;
}
void main(){
  vec2 f = gl_FragCoord.xy, uv = coverUV(f);
  vec3 photo = texture(uTex, uv).rgb;
  vec3 a = asciiAt(f, uCell, uIntro * 1.25);
  // diagonal wipe from ASCII to photo
  float k = uv.x * .75 + (1. - uv.y) * .25;
  float wipe = smoothstep(uReveal - .08, uReveal + .08, k);
  float lens = (1. - smoothstep(uLens * .55, uLens, distance(f, uPtrPx))) * step(.999, uReveal);
  vec3 lensCol = asciiAt(f, uCell * .8, 2.) + photo * .18;
  vec3 col = mix(photo, a + photo * .12 * uIntro, wipe);
  col = mix(col, lensCol, lens * .92);
  o = vec4(col, 1.);
}`,
  liquid: COMMON + `
uniform vec2 uPtrPx; uniform float uVel; uniform float uSVel; uniform float uIntro;
void main(){
  vec2 f = gl_FragCoord.xy;
  vec2 d = f - uPtrPx; float dist = length(d);
  float amp = uVel + (1. - uIntro) * 1.2;
  float ripple = sin(dist * .045 / uDpr - uTime * 5.) * exp(-dist / (190. * uDpr)) * uVel;
  vec2 disp = (d / (dist + 1e-3)) * ripple * 14. * uDpr;
  vec2 q = f / uRes * vec2(3., 1.4);
  vec2 flow = vec2(noise(q + uTime * .07), noise(q + 7.3 - uTime * .05)) - .5;
  disp += flow * uDpr * (5. + amp * 26.);
  vec2 uv = coverUV(f + disp);
  float sh = .0012 + uVel * .006 + abs(uSVel) * .012 + (1. - uIntro) * .01;
  vec3 col = vec3(texture(uTex, uv + vec2(sh, 0.)).r, texture(uTex, uv).g, texture(uTex, uv - vec2(sh, sh * .3)).b);
  o = vec4(col, 1.);
}`,
};

const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

function atlas() {
  const chars = ' .:-=+*#%@', S = 64, c = document.createElement('canvas');
  c.width = S * chars.length; c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#fff'; x.font = `600 ${S * .82}px "IBM Plex Mono", monospace`; x.textAlign = 'center'; x.textBaseline = 'middle';
  [...chars].forEach((ch, i) => x.fillText(ch, i * S + S / 2, S / 2 + 2));
  return { canvas: c, n: chars.length };
}

export async function create(mode, env) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no webgl2');
  await document.fonts.load('600 40px "IBM Plex Mono"').catch(() => {});
  const [img, dep] = await Promise.all([loadImg(IMG), mode === 'depth' ? loadImg(DEPTH) : null]);
  env.host.append(canvas);

  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG[mode]));
  gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const tex = (src, unit, flip = true, nearest = false) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, nearest ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, nearest ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  tex(img, 0); gl.uniform1i(U('uTex'), 0);
  gl.uniform2f(U('uImg'), img.naturalWidth, img.naturalHeight);
  if (mode === 'depth') { tex(dep, 1); gl.uniform1i(U('uDepth'), 1); }
  if (mode === 'ascii') { const a = atlas(); tex(a.canvas, 2, true); gl.uniform1i(U('uAtlas'), 2); gl.uniform1f(U('uN'), a.n); }

  let dpr = 1, W = 0, H = 0;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; gl.viewport(0, 0, W, H); }
  };

  // pointer in canvas pixels (GL: y from bottom), smoothed
  const sm = { mx: 0, my: 0, px: -1e4, py: -1e4, vel: 0, lastX: null, lastY: null, sv: 0, lastS: env.scroll() };
  let t0 = performance.now(), visible = true, raf = 0, dead = false;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); }); io.observe(env.hero);

  function frame(now) {
    raf = 0; if (dead || !visible) return;
    raf = requestAnimationFrame(frame);
    resize();
    const rm = env.rm(), sl = env.slow();
    const t = (now - t0) / 1000 / sl;
    const hr = env.hero.getBoundingClientRect(), cr = canvas.getBoundingClientRect();
    const p = env.ptr;
    let tx = 0, ty = 0, ppx = -1e4, ppy = -1e4;
    if (p.inside) {
      const cx = (hr.left + p.px - cr.left) / cr.width, cy = (hr.top + p.py - cr.top) / cr.height;
      tx = cx * 2 - 1; ty = -(cy * 2 - 1); ppx = cx * W; ppy = (1 - cy) * H;
    } else if (!rm) { tx = Math.sin(t * .35) * .45; ty = Math.cos(t * .27) * .25; }
    if (rm) { tx = ty = 0; }
    sm.mx += (tx - sm.mx) * .06; sm.my += (ty - sm.my) * .06;
    if (ppx > -1e3) {
      if (sm.px < -1e3) { sm.px = ppx; sm.py = ppy; }
      const sp = sm.lastX == null ? 0 : Math.hypot(ppx - sm.lastX, ppy - sm.lastY) / dpr;
      sm.vel = Math.min(1, sm.vel * .9 + sp * .012);
      sm.lastX = ppx; sm.lastY = ppy;
      sm.px += (ppx - sm.px) * .25; sm.py += (ppy - sm.py) * .25;
    } else { sm.vel *= .94; sm.lastX = null; }
    if (rm) sm.vel = 0;
    const s = env.scroll(); sm.sv = sm.sv * .85 + (s - sm.lastS) * .15 / 40; sm.lastS = s;
    const intro = rm ? 1 : Math.min(1, t / (mode === 'ascii' ? 1.4 : 1.6));

    gl.uniform2f(U('uRes'), W, H); gl.uniform1f(U('uTime'), rm ? 0 : t); gl.uniform1f(U('uDpr'), dpr);
    gl.uniform1f(U('uIntro'), intro);
    if (mode === 'depth') {
      gl.uniform2f(U('uMouse'), sm.mx, sm.my);
      gl.uniform1f(U('uScroll'), Math.min(1, s / env.hero.offsetHeight));
      gl.uniform2f(U('uPtr'), (sm.mx + 1) / 2, (sm.my + 1) / 2);
    }
    if (mode === 'ascii') {
      gl.uniform1f(U('uCell'), 10 * dpr);
      gl.uniform1f(U('uReveal'), rm ? 1.2 : Math.min(1.2, Math.max(-.2, (t - 1.5) / 1.1 * 1.4 - .2)));
      gl.uniform2f(U('uPtrPx'), sm.px, sm.py);
      gl.uniform1f(U('uLens'), p.inside && !rm ? 170 * dpr : 0);
    }
    if (mode === 'liquid') {
      gl.uniform2f(U('uPtrPx'), sm.px, sm.py);
      gl.uniform1f(U('uVel'), sm.vel); gl.uniform1f(U('uSVel'), rm ? 0 : Math.max(-1, Math.min(1, sm.sv)));
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!canvas.classList.contains('on')) canvas.classList.add('on');
  }
  raf = requestAnimationFrame(frame);

  return {
    kind: 'photo', lib: 'WebGL2, без библиотек',
    replay() { t0 = performance.now(); },
    destroy() { dead = true; cancelAnimationFrame(raf); io.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.remove(); },
  };
}
