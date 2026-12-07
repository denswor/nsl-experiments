// Dell pillar hero: WebGL2 relighting of the rack cutout from the pointer (copied from hero-lab-2/gl2.js; mode 'relight' is used). No libraries.
const A = f => new URL('../assets/' + f, import.meta.url).href;
const RACK = A('hero-l2-rack.webp'), DEPTH = A('hero-l2-depth.png'), METAL = A('hero-l2-metal.png');

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex, uDepth, uMetal;
uniform vec2 uRes, uTexel, uMouse, uLight;
uniform float uPar, uLit, uIntro, uScroll, uTime, uAspect;
out vec4 o;
float lum(vec2 st){ return dot(texture(uTex, st).rgb, vec3(.299,.587,.114)); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float ease = 1. - pow(1. - uIntro, 3.);
  vec2 st = uv;
  if (uPar > .5) {
    vec2 dir = uMouse * vec2(.014, .02) + vec2(0., -uScroll * .03);
    vec2 c = vec2(.5, .3);
    for (int i = 0; i < 4; i++) {
      float d = texture(uDepth, st).r;
      st = uv - dir * (d - .45) - (uv - c) * (1. - ease) * d * .06;
    }
  }
  vec4 tex = texture(uTex, st);            // premultiplied
  vec3 col = tex.rgb;
  if (uLit > .5) {
    float m = texture(uMetal, st).a;
    // normals from luminance (embossed metal), light hovering above the pointer
    float hx = lum(st + vec2(uTexel.x * 2., 0.)) - lum(st - vec2(uTexel.x * 2., 0.));
    float hy = lum(st + vec2(0., uTexel.y * 2.)) - lum(st - vec2(0., uTexel.y * 2.));
    vec3 n = normalize(vec3(-hx * 3.2, -hy * 3.2, 1.));
    vec3 P = vec3(st.x * uAspect, st.y, 0.);
    vec3 L = vec3(uLight.x * uAspect, uLight.y, .22);
    vec3 ld = normalize(L - P);
    float dist = length(L.xy - P.xy);
    float fall = 1. / (1. + dist * dist * 7.);
    float diff = max(dot(n, ld), 0.);
    float spec = pow(max(dot(reflect(-ld, n), vec3(0., 0., 1.)), 0.), 22.);
    vec3 lc = vec3(1., .78, .95);
    col *= mix(1., .86, ease);                                   // dim the scene a little so the light reads (the CSS veil dims it further)
    col += tex.a * lc * fall * (m * (spec * 5.5 + diff * 1.2) + diff * .22) * ease;
  }
  o = vec4(col, tex.a);
}`;

const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

export async function create(mode, env) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true });
  if (!gl) throw new Error('no webgl2');
  const [img, dep, met] = await Promise.all([loadImg(RACK), loadImg(DEPTH), loadImg(METAL)]);
  env.host.append(canvas);
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const tex = (src, unit, premul) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  tex(img, 0, true); tex(dep, 1, false); tex(met, 2, false);
  gl.uniform1i(U('uTex'), 0); gl.uniform1i(U('uDepth'), 1); gl.uniform1i(U('uMetal'), 2);
  gl.uniform2f(U('uTexel'), 1 / img.naturalWidth, 1 / img.naturalHeight);
  gl.uniform1f(U('uPar'), mode === 'depth' || mode === 'both' ? 1 : 0);
  gl.uniform1f(U('uLit'), mode === 'relight' || mode === 'both' ? 1 : 0);

  let W = 0, H = 0;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w && (w !== W || h !== H)) { W = canvas.width = w; H = canvas.height = h; gl.viewport(0, 0, W, H); }
  };
  const sm = { mx: 0, my: 0, lx: -.2, ly: .7 };
  let t0 = performance.now(), visible = true, raf = 0, dead = false;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); }); io.observe(env.hero);

  function frame(now) {
    raf = 0; if (dead || !visible) return;
    raf = requestAnimationFrame(frame);
    resize(); if (!W) return;
    const rm = env.rm(), t = (now - t0) / 1000 / env.slow();
    const intro = rm ? 1 : Math.min(1, t / 1.6);
    const hr = env.hero.getBoundingClientRect(), cr = canvas.getBoundingClientRect(), p = env.ptr;
    let tx, ty, lx, ly;
    if (p.inside) {
      const cx = (hr.left + p.px - cr.left) / cr.width, cy = (hr.top + p.py - cr.top) / cr.height;
      tx = Math.max(-1.5, Math.min(1.5, (hr.left + p.px - hr.left) / hr.width * 2 - 1)); ty = -((p.py / hr.height) * 2 - 1);
      lx = cx; ly = 1 - cy;
    } else {
      tx = rm ? 0 : Math.sin(t * .33) * .5; ty = rm ? 0 : Math.cos(t * .25) * .3;
      lx = rm ? .5 : .5 + Math.sin(t * .28) * .38; ly = rm ? .6 : .62 + Math.cos(t * .2) * .12;
      if (!rm && t < 2.2) { const k = Math.min(1, t / 2.2); lx = -.25 + k * (lx + .25); }
    }
    sm.mx += (tx - sm.mx) * .07; sm.my += (ty - sm.my) * .07;
    sm.lx += (lx - sm.lx) * .12; sm.ly += (ly - sm.ly) * .12;
    gl.uniform2f(U('uRes'), W, H); gl.uniform1f(U('uAspect'), W / H);
    gl.uniform2f(U('uMouse'), rm ? 0 : sm.mx, rm ? 0 : sm.my);
    gl.uniform2f(U('uLight'), sm.lx, sm.ly);
    gl.uniform1f(U('uIntro'), intro); gl.uniform1f(U('uTime'), t);
    gl.uniform1f(U('uScroll'), rm ? 0 : Math.min(1, env.scroll() / env.hero.offsetHeight));
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  raf = requestAnimationFrame(frame);
  return {
    kind: 'photo', lib: 'WebGL2, без библиотек',
    replay() { t0 = performance.now(); },
    destroy() { dead = true; cancelAnimationFrame(raf); io.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.remove(); },
  };
}
