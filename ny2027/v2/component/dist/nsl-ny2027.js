/*!
 * nsl-ny2027 2.0 — New Year 2027 banner for newserverlife.com. Plain JS, no dependencies.
 *
 * Finds every [data-nsl-ny] on the page and brings it to life:
 *   - layout: desktop stage 1920×200 (frame "ny2027 Wide"): the sides crop from 1577 px down, the content
 *     (title → button, 1529 px + margins) is scaled below that and scaled up above 1920 px;
 *     mobile stage 390×160 (frame "ny2027 mobile") below 700 px of banner width
 *   - "2027" in WebGL: only the parts inside the digits move — light runs along the gold circuit traces away
 *     from the LEDs, each LED breathes with a soft halo, snowflakes catch a brief star glint, and the traces and
 *     snowflakes near the pointer brighten. Falls back to the plain <img> without WebGL.
 *   - ornaments hang from their hooks on a soft spring (slow sway, nudged by the pointer, tap to swing),
 *     LEDs in the ornaments breathe, fine snow, faint bokeh, gentle mouse parallax on desktop
 *   - pauses off screen and in hidden tabs; prefers-reduced-motion gives a still banner
 *
 * Options — data attributes on the section ("false" turns a feature off):
 *   data-parallax, data-swing, data-circuit, data-lights, data-snow, data-bokeh; data-static="true" = still banner.
 * API:
 *   NSLNY2027.init(el) / NSLNY2027.initAll()   (initAll runs by itself on DOMContentLoaded)
 *   el.nslNy.set({snow:false, ...})             change options at run time
 *   el.nslNy.mode()                             'desk' | 'mob'
 *   el.nslNy.destroy()                          stop and unbind
 * The CTA carries data-nsl-ny-cta for analytics.
 */
(function () {
  'use strict';

  var DESK = 1920, DH = 200, SAFE = 1577, MOB = 700, MW = 390, MH = 160;
  var FLAGS = ['parallax', 'swing', 'circuit', 'lights', 'snow', 'bokeh'];

  /* LEDs inside the ornaments, in each layer's own px (Figma size): x, y, radius, colour */
  var W_ = [255, 205, 130], R_ = [255, 110, 80], G_ = [150, 255, 170], C_ = [255, 236, 200];
  var LEDS = {
    red: [[164.1, 81, 5.3, W_], [164, 111.7, 4.5, W_], [174.5, 120.2, 4.4, W_], [163.9, 185.2, 4.3, W_], [189, 106.9, 4, R_], [153.9, 120.1, 3.9, W_], [204.6, 174.2, 3.9, R_], [147.6, 160.4, 3.8, R_], [123.5, 174.7, 3.8, R_], [199.2, 77.3, 3.6, R_], [164.9, 195.3, 3.6, W_], [134.7, 158.4, 3.3, W_], [188.8, 148.4, 3.1, G_], [180.8, 160.4, 3, W_], [138.3, 117.2, 2.5, W_], [189.2, 117.5, 2.5, W_], [124.6, 154.7, 2.3, W_], [202.3, 154.9, 2.3, W_], [141.7, 228.3, 2.3, R_], [195.2, 163.8, 2, W_], [138.4, 105.2, 1.9, G_], [127, 131.1, 1.9, W_], [127.7, 162.3, 1.9, R_], [181.5, 100.8, 1.6, R_], [129.5, 119.9, 1.6, R_]],
    green: [[115.8, 65.8, 3, W_], [95.1, 147.6, 3, W_], [131.6, 113.6, 2.9, W_], [91.2, 140.2, 2.9, W_], [140.1, 139.8, 2.8, W_], [128.1, 91.4, 2.6, W_], [98.5, 104.1, 2.4, W_], [126.1, 122, 2.4, W_], [116, 150.8, 2.4, R_], [99.1, 127, 2.2, G_], [107.7, 98.1, 1.9, G_], [137.3, 148.8, 1.8, G_], [126.4, 81.9, 1.7, G_], [131.3, 87.9, 1.6, W_], [122.3, 134.5, 1.6, W_]],
    glass: [[78.8, 90.5, 1.7, C_], [78.9, 82.2, 1.6, W_], [86.4, 86.4, 1.6, W_], [71.2, 95, 1.6, W_], [78.9, 99.2, 1.6, W_], [86.3, 95.1, 1.6, G_], [71.3, 86.4, 1.6, G_], [107, 90.6, 1.6, G_]],
    ram: []
  };
  var BOX = { red: [328, 287], glass: [158, 158], green: [232, 224], ram: [135, 141] };
  /* spring per ornament: stiffness, damping, idle drive (deg/s²), its frequency, phase, start angle */
  var ORN = {
    glass: { k: 7, c: 1.1, f: 2.2, w0: .62, ph: 0, a: 2.5 },
    red: { k: 5, c: .9, f: 1.6, w0: .48, ph: 2.1, a: -2 },
    green: { k: 6, c: 1, f: 2, w0: .55, ph: 4.1, a: 2.2 },
    ram: { k: 9, c: 1.3, f: 2.6, w0: .72, ph: 1.2, a: -3 }
  };

  /* "2027" detail, in the 1x px of the 514×200 layer: LEDs (x, y, r, cyan?) and snowflakes (x, y, r) */
  var Y_LEDS = [[202.25, 38, 6.35, 0], [315.3, 37.8, 6.2, 0], [393.25, 64.3, 6, 0], [201.5, 154.9, 5.95, 0], [113.4, 70.8, 5.85, 0], [346.05, 70.7, 5.6, 0], [422.85, 156.6, 5.25, 0], [155.8, 97.4, 5.05, 0], [438.9, 113.35, 5, 0], [321.4, 111.65, 4.75, 0], [88.45, 111.4, 4.65, 0], [313.7, 162.5, 3.85, 0], [235.55, 97.1, 3.55, 1], [429.8, 138.75, 3.55, 1], [165.15, 72.45, 3.3, 1], [350.95, 154.3, 3.15, 1], [117.4, 154.3, 2.95, 1]];
  var Y_FLAKES = [[107.5, 47.5, 8.5], [92.5, 48.5, 4.5], [53.5, 153.5, 9.5], [174, 51.5, 9], [229, 78.5, 4.5], [165, 95, 4.5], [229, 118, 4.5], [230.5, 140, 8.5], [340.5, 46.5, 8.5], [325, 48.5, 5], [287.5, 153, 9.5], [438.5, 46, 4.5], [458, 45, 8.5], [447.5, 69, 4.5]];

  var VS = 'attribute vec2 p;varying vec2 vUv;void main(){vUv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform sampler2D uTex,uFx;uniform float uT,uOn,uCirc,uK;uniform vec2 uMouse;',
    'uniform vec4 uL[17];uniform vec4 uF[14];varying vec2 vUv;',
    'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    '  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}',
    'void main(){',
    '  vec4 c=texture2D(uTex,vUv);vec3 fx=texture2D(uFx,vUv).rgb;',
    '  vec2 p=vUv*vec2(514.,200.);',                                    /* 1x layer px */
    '  float d=fx.r*255.*.5;float tr=fx.g;float fl=fx.b;',               /* d: distance along the trace from its LED, 1x px */
    '  vec3 add=vec3(0.);',
    /* light running along the traces, away from the LEDs; each trace group wakes up on its own slow rhythm */
    '  if(tr>.01&&d>0.){',
    '    float ph=vn(p*.018);',
    '    float env=smoothstep(.62,.95,.5+.5*sin(uT*.42+ph*12.566));',
    '    float q=fract(uT*.16+ph-d/58.);',
    '    float head=smoothstep(0.,.012,q)*exp(-q*9.);',
    '    float boot=exp(-pow((d-uOn*90.)/9.,2.))*step(uOn,.999);',          /* one wave on load: power-on */
    '    add+=vec3(1.,.82,.5)*tr*(head*env*1.7*uCirc+boot*1.5);',
    '  }',
    /* LEDs: core + soft halo, each breathing slowly */
    '  for(int i=0;i<17;i++){vec4 l=uL[i];float r=length(p-l.xy);',
    '    float k=fract(sin(float(i)*91.7)*437.5);',
    '    float br=.55+.45*sin(uT*(.5+k*.7)+k*30.);br=br*br*(3.-2.*br);',
    '    vec3 lc=l.w>.5?vec3(.55,1.,.9):vec3(1.,.83,.58);',
    '    float core=exp(-pow(r/(l.z*.85),2.));float halo=exp(-pow(r/(l.z*2.8),2.))*.2;',
    '    add+=lc*(core*.45+halo)*(.3+.7*br)*uCirc*uOn;}',
    /* snowflakes: a brief star glint now and then, plus the flake itself lighting up */
    '  for(int i=0;i<14;i++){vec4 f=uF[i];vec2 v=p-f.xy;float r=length(v);',
    '    float g=pow(max(0.,sin(uT*f.w*.55+float(i)*2.4)),60.);',
    '    float s=f.z*1.7;',
    '    float star=exp(-abs(v.x)*1.6)*exp(-abs(v.y)/s)+exp(-abs(v.y)*1.6)*exp(-abs(v.x)/s);',
    '    vec2 w=vec2(v.x+v.y,v.x-v.y)*.7071;',
    '    star+=.45*(exp(-abs(w.x)*2.2)*exp(-abs(w.y)/(s*.55))+exp(-abs(w.y)*2.2)*exp(-abs(w.x)/(s*.55)));',
    '    float inF=fl*exp(-pow(r/(f.z*1.3),2.));',
    '    add+=vec3(.86,.94,1.)*g*(star*.9+inF*.9+exp(-r*r/3.)*.8);}',
    /* pointer: traces and snowflakes nearby brighten a little */
    '  vec2 mv=(p-uMouse)/38.;float m=exp(-dot(mv,mv));',
    '  add+=(vec3(1.,.84,.55)*tr+vec3(.75,.88,1.)*fl*.7)*m*.55;',
    '  float on=smoothstep(0.,.25,uOn);',
    '  gl_FragColor=vec4((c.rgb+add*c.a)*on,c.a*on);',
    '}'
  ].join('\n');

  var GIFT = '<path d="M5 15h22v13H5z"/><path d="M16 15v13"/><g class="nsl-ny__lid"><path d="M3 9h26v6H3z"/><path d="M16 9v6"/><path d="M16 9c-2-5-8-6-8-2.5S13 9 16 9zM16 9c2-5 8-6 8-2.5S19 9 16 9z"/></g>';

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function q(root, sel) { return root.querySelector(sel); }

  function led(parent, x, y, size, rgb) {
    var s = document.createElement('span');
    s.className = 'nsl-ny__led';
    s.style.left = x + 'px'; s.style.top = y + 'px';
    s.style.setProperty('--s', size + 'px');
    s.style.setProperty('--c', rgb.join(','));
    s.style.setProperty('--d', rnd(1.8, 4.2).toFixed(2) + 's');
    s.style.setProperty('--dl', (-rnd(0, 4)).toFixed(2) + 's');
    parent.appendChild(s);
  }

  function readOpts(root) {
    var o = {};
    FLAGS.forEach(function (k) { o[k] = root.getAttribute('data-' + k) !== 'false'; });
    o.static = root.getAttribute('data-static') === 'true';
    return o;
  }

  function init(root) {
    if (!root || root.nslNy) return root && root.nslNy;
    var stage = q(root, '.nsl-ny__stage');
    if (!stage) return null;

    var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var opt = readOpts(root);
    var W = DESK, H = DH, mode = 'desk', ox = 0, scale = 1, raf = 0, visible = true, dead = false;
    var t0 = performance.now(), last = t0, introStart = t0;
    function still() { return opt.static || mq.matches; }

    root.classList.add('nsl-ny--js');

    /* ---------- ornaments + their LEDs */
    var orns = [];
    ['glass', 'red', 'green', 'ram'].forEach(function (name) {
      var el = q(root, '.nsl-ny__orn--' + name);
      if (!el) return;
      var box = q(el, '.nsl-ny__leds'), bw = BOX[name][0];
      /* LED data is in Figma px of the desktop layer; the box keeps that size and is scaled to the layer in fit() */
      if (box) {
        box.style.width = bw + 'px'; box.style.height = BOX[name][1] + 'px'; box.style.transformOrigin = '0 0';
        if (!box.childElementCount) LEDS[name].forEach(function (l) { led(box, l[0], l[1], Math.max(8, l[2] * 5.2), l[3]); });
      }
      var c = ORN[name];
      orns.push({ name: name, el: el, box: box, bw: bw, img: q(el, 'img'), k: c.k, c: c.c, f: c.f, w0: c.w0, ph: c.ph, a: c.a, v: 0 });
    });
    function shown(o) { return o.img && o.img.getBoundingClientRect().width > 0; }
    function hit(o, e) {
      if (!shown(o)) return false;
      var r = o.img.getBoundingClientRect();
      return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
    }

    /* ---------- CTA icon (filled in if the markup left it empty) */
    var cta = q(root, '.nsl-ny__cta');
    var svg = cta && q(cta, 'svg');
    if (svg && !svg.childElementCount) svg.innerHTML = GIFT;

    /* ---------- canvases */
    var snowC = q(root, '.nsl-ny__snow'), bokC = q(root, '.nsl-ny__bokeh');
    var sctx = snowC && snowC.getContext('2d'), bctx = bokC && bokC.getContext('2d');
    var cs = 1, flakes = [], boke = [];
    function sizeCanvases() {
      cs = Math.min(2, (window.devicePixelRatio || 1) * scale);
      [snowC, bokC].forEach(function (c) {
        if (!c) return;
        c.width = Math.round(W * cs); c.height = Math.round(H * cs);
        c.style.width = W + 'px'; c.style.height = H + 'px';
      });
    }
    function seed() {
      var n = mode === 'mob' ? Math.round(W / 14) : 64;
      flakes = [];
      for (var i = 0; i < n; i++) {
        var z = Math.random();
        flakes.push({ x: rnd(0, W), y: rnd(0, H), z: z, r: .5 + z * (mode === 'mob' ? 1.2 : 1.7), vy: 5 + z * 15, sw: rnd(0, 6.28), sa: rnd(3, 9), tw: rnd(0, 6.28) });
      }
      boke = [];
      for (var j = 0; j < 10; j++) boke.push({ x: rnd(560, 1450), y: rnd(20, 180), r: rnd(6, 18), vx: rnd(-2.5, 2.5), vy: rnd(-1.5, 1.5), ph: rnd(0, 6.28), sp: rnd(.25, .6) });
    }

    /* ---------- pointer */
    var ptr = { x: 0, y: 0, vx: 0, inside: false, sx: 0, sy: 0 };
    function toStage(e) {
      var r = root.getBoundingClientRect();
      return [(e.clientX - r.left - ox) / scale, (e.clientY - r.top) / scale];
    }
    function onMove(e) {
      var p = toStage(e);
      ptr.vx = p[0] - ptr.x; ptr.x = p[0]; ptr.y = p[1]; ptr.inside = true;
      if (!opt.swing || still() || e.pointerType !== 'mouse') return;
      orns.forEach(function (o) { if (hit(o, e)) o.v += Math.max(-9, Math.min(9, ptr.vx * .25)); });
    }
    function onLeave() { ptr.inside = false; }
    function onUp(e) { if (e.pointerType !== 'mouse') ptr.inside = false; }
    function onDown(e) {
      if (still()) return;
      var p = toStage(e);
      orns.forEach(function (o) {
        if (!hit(o, e)) return;
        var r = o.img.getBoundingClientRect();
        if (opt.swing) o.v += (e.clientX < r.left + r.width / 2 ? 1 : -1) * 16;
        burst(p[0], p[1], 8);
      });
    }
    function onCtaEnter(e) {
      if (still() || e.pointerType !== 'mouse') return;
      burst(cta.offsetLeft + cta.offsetHeight * .5, cta.offsetTop + cta.offsetHeight * .38, 6);
    }
    function burst(x, y, n) {
      for (var i = 0; i < n; i++) {
        var s = document.createElement('span'), a = rnd(0, Math.PI * 2), d = rnd(14, 44);
        s.className = 'nsl-ny__spark';
        s.style.left = (x - 2) + 'px'; s.style.top = (y - 2) + 'px';
        s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
        s.style.animationDuration = rnd(.7, 1.1) + 's';
        stage.appendChild(s);
        setTimeout(s.remove.bind(s), 1200);
      }
    }
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointerdown', onDown);
    if (cta) cta.addEventListener('pointerenter', onCtaEnter);

    /* ---------- WebGL "2027" */
    var y27 = q(root, '.nsl-ny__y27'), y27img = y27 && q(y27, 'img');
    var gl = null, glu = {}, glc = null, glReady = false, glM = [-999, -999];
    function loadImg(src) {
      return new Promise(function (res, rej) {
        var i = new Image(); i.decoding = 'async';
        i.onload = function () { res(i); }; i.onerror = rej; i.src = src;
      });
    }
    function initGL() {
      if (!y27 || !y27img) return Promise.resolve();
      var fxSrc = y27.getAttribute('data-fx');
      if (!fxSrc) return Promise.resolve();
      glc = document.createElement('canvas');
      glc.setAttribute('aria-hidden', 'true');
      try { gl = glc.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }); } catch (e) { gl = null; }
      if (!gl) return Promise.resolve();
      return Promise.all([loadImg(y27img.currentSrc || y27img.src), loadImg(fxSrc)]).then(function (im) {
        if (dead) return;
        function sh(type, src) {
          var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o);
          if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
          return o;
        }
        var fs = FS;
        if (!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision) fs = fs.replace('precision highp float;', 'precision mediump float;');
        var pr = gl.createProgram();
        gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
        gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
        gl.useProgram(pr);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        var loc = gl.getAttribLocation(pr, 'p');
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        function tex(img, unit, premul) {
          gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul);
          gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, premul ? gl.BROWSER_DEFAULT_WEBGL : gl.NONE);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, premul ? gl.LINEAR : gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, premul ? gl.LINEAR : gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        }
        tex(im[0], 0, true); tex(im[1], 1, false);
        ['uTex', 'uFx', 'uT', 'uOn', 'uCirc', 'uMouse', 'uL', 'uF'].forEach(function (n) { glu[n] = gl.getUniformLocation(pr, n); });
        gl.uniform1i(glu.uTex, 0); gl.uniform1i(glu.uFx, 1);
        var L = [], F = [];
        Y_LEDS.forEach(function (l) { L.push(l[0], l[1], l[2], l[3]); });
        Y_FLAKES.forEach(function (f, i) { F.push(f[0], f[1], f[2], .8 + ((i * 37) % 11) / 11 * .7); });
        gl.uniform4fv(glu.uL, new Float32Array(L)); gl.uniform4fv(glu.uF, new Float32Array(F));
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        glc.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dropGL(); });
        glReady = true;
        y27.appendChild(glc); root.classList.add('nsl-ny--gl');
        sizeGL();
      }).catch(function (err) { if (window.console) console.warn('nsl-ny2027: WebGL off', err); dropGL(); });
    }
    function dropGL() {
      glReady = false; root.classList.remove('nsl-ny--gl');
      if (glc && glc.parentNode) glc.parentNode.removeChild(glc);
    }
    function sizeGL() {
      if (!glReady || !y27) return;
      var k = Math.min(2, Math.max(1, (window.devicePixelRatio || 1) * scale * y27.offsetWidth / 514));
      glc.width = Math.round(514 * k); glc.height = Math.round(200 * k);
      gl.viewport(0, 0, glc.width, glc.height);
    }
    function drawGL(t, on) {
      if (!glReady || !y27.offsetWidth) return;
      var tx = -999, ty = -999;
      if (ptr.inside && mode !== 'mob') {
        var lx = y27.offsetLeft, lw = y27.offsetWidth;
        tx = (ptr.x - lx) / lw * 514; ty = (ptr.y - y27.offsetTop) / y27.offsetHeight * 200;
      }
      if (glM[0] < -500) { glM = [tx, ty]; } else { glM[0] += (tx - glM[0]) * .1; glM[1] += (ty - glM[1]) * .1; }
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(glu.uT, t); gl.uniform1f(glu.uOn, on); gl.uniform1f(glu.uCirc, opt.circuit ? 1 : 0);
      gl.uniform2f(glu.uMouse, glM[0], glM[1]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    /* ---------- snow + bokeh */
    function drawSnow(t, dt) {
      if (!sctx) return;
      sctx.setTransform(cs, 0, 0, cs, 0, 0); sctx.clearRect(0, 0, W, H);
      if (!opt.snow) return;
      sctx.fillStyle = '#fff';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        if (dt) { f.y += f.vy * dt; f.x += Math.sin(t * .5 + f.sw) * f.sa * dt; }
        if (f.y > H + 4) { f.y = -4; f.x = rnd(0, W); }
        if (f.x > W + 4) f.x = -4; if (f.x < -4) f.x = W + 4;
        sctx.globalAlpha = (.18 + f.z * .45) * (.75 + .25 * Math.sin(t * 1.3 + f.tw));
        sctx.beginPath(); sctx.arc(f.x - ptr.sx * f.z * 1.2, f.y - ptr.sy * f.z * 1.2, f.r, 0, 6.283); sctx.fill();
      }
      sctx.globalAlpha = 1;
    }
    function drawBokeh(t, dt) {
      if (!bctx) return;
      bctx.setTransform(cs, 0, 0, cs, 0, 0); bctx.clearRect(0, 0, W, H);
      if (!opt.bokeh || mode === 'mob') return;
      bctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < boke.length; i++) {
        var b = boke[i];
        if (dt) { b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < 10 || b.y > H - 10) b.vy *= -1; if (b.x < 540 || b.x > 1470) b.vx *= -1; }
        var a = .06 + .06 * Math.sin(t * b.sp + b.ph), px = b.x - ptr.sx * .4, py = b.y - ptr.sy * .4;
        var g = bctx.createRadialGradient(px, py, 0, px, py, b.r);
        g.addColorStop(0, 'rgba(255,200,160,' + a * 1.6 + ')'); g.addColorStop(.6, 'rgba(255,150,120,' + a * .7 + ')'); g.addColorStop(1, 'rgba(255,120,100,0)');
        bctx.fillStyle = g; bctx.beginPath(); bctx.arc(px, py, b.r, 0, 6.283); bctx.fill();
      }
      bctx.globalCompositeOperation = 'source-over';
    }

    /* ---------- layout */
    var layers = Array.prototype.map.call(root.querySelectorAll('.nsl-ny__layer'), function (el) {
      return { el: el, d: +el.getAttribute('data-depth') || 0 };
    });
    function fit() {
      var cw = root.clientWidth; if (!cw) return;
      var mob = cw < MOB, prev = mode;
      if (mob) { scale = Math.max(.82, Math.min(1.15, cw / MW)); W = Math.round(cw / scale); H = MH; ox = 0; }
      else { scale = cw > DESK ? cw / DESK : Math.min(1, cw / SAFE); W = DESK; H = DH; ox = (cw - W * scale) / 2; }
      mode = mob ? 'mob' : 'desk';
      root.classList.toggle('nsl-ny--m', mob);
      stage.style.width = W + 'px'; stage.style.height = H + 'px';
      stage.style.transform = 'translate(' + ox + 'px,0) scale(' + scale + ')';
      root.style.height = (H * scale) + 'px';
      orns.forEach(function (o) { if (o.box && o.el.offsetWidth) o.box.style.transform = 'scale(' + (o.el.offsetWidth / o.bw) + ')'; });
      sizeCanvases(); sizeGL();
      if (prev !== mode || !flakes.length) seed();
      if (still()) renderStill();
    }

    /* ---------- loop */
    function frame(now) {
      raf = 0;
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      var t = (now - t0) / 1000, intro = Math.min(1, (now - introStart) / 2200);
      var par = opt.parallax && ptr.inside && mode !== 'mob';
      var tx = par ? (ptr.x / W - .5) * 2 : 0, ty = par ? (ptr.y / H - .5) * 2 : 0;
      ptr.sx += (tx - ptr.sx) * .04; ptr.sy += (ty - ptr.sy) * .04;
      layers.forEach(function (L) { L.el.style.transform = L.d ? 'translate3d(' + (-ptr.sx * L.d).toFixed(2) + 'px,' + (-ptr.sy * L.d * .3).toFixed(2) + 'px,0)' : ''; });
      var amp = mode === 'mob' ? .5 : 1;
      orns.forEach(function (o) {
        if (opt.swing) {
          var drive = Math.sin(t * o.w0 + o.ph) * o.f + Math.sin(t * o.w0 * 1.7 + o.ph * 2.3) * o.f * .35;
          o.v += (-o.k * o.a - o.c * o.v + drive) * dt; o.a += o.v * dt;
          if (Math.abs(o.a) > 6) { o.a = o.a > 0 ? 6 : -6; o.v *= -.3; }
        } else { o.a *= .9; o.v = 0; }
        o.el.style.transform = 'rotate(' + (o.a * amp).toFixed(3) + 'deg)';
      });
      drawGL(t, ease(intro));
      drawBokeh(t, dt);
      drawSnow(t, dt);
      if (visible && !still() && !dead) raf = requestAnimationFrame(frame);
    }
    function start() {
      if (!raf && visible && !still() && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    function renderStill() {
      orns.forEach(function (o) { o.a = 0; o.v = 0; o.el.style.transform = ''; });
      layers.forEach(function (L) { L.el.style.transform = ''; });
      ptr.sx = ptr.sy = 0;
      drawGL(3.3, 1);
      if (bctx) bctx.clearRect(0, 0, bokC.width, bokC.height);
      if (sctx) sctx.clearRect(0, 0, snowC.width, snowC.height);
    }
    function apply() {
      root.classList.toggle('nsl-ny--static', still());
      root.classList.toggle('nsl-ny--no-lights', !opt.lights);
      if (still()) { stop(); renderStill(); } else start();
    }

    var ro = window.ResizeObserver ? new ResizeObserver(function () { fit(); }) : null;
    if (ro) ro.observe(root); else window.addEventListener('resize', fit);
    var io = window.IntersectionObserver ? new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting && !document.hidden; start();
    }) : null;
    if (io) io.observe(root);
    function onVis() { visible = !document.hidden; start(); }
    document.addEventListener('visibilitychange', onVis);
    function onMq() { apply(); }
    if (mq.addEventListener) mq.addEventListener('change', onMq);

    fit();
    var fontsReady = document.fonts && document.fonts.ready
      ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 800); })]) : Promise.resolve();
    fontsReady.then(function () {
      if (dead) return;
      introStart = performance.now();
      root.classList.add('nsl-ny--go');
      return initGL();
    }).then(function () { if (!dead) { sizeGL(); apply(); } });

    var api = {
      set: function (o) {
        for (var k in o) if (Object.prototype.hasOwnProperty.call(opt, k)) opt[k] = !!o[k];
        apply(); if (still()) renderStill();
      },
      options: function () { var c = {}; for (var k in opt) c[k] = opt[k]; return c; },
      mode: function () { return mode; },
      destroy: function () {
        dead = true; stop();
        if (ro) ro.disconnect(); else window.removeEventListener('resize', fit);
        if (io) io.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        if (mq.removeEventListener) mq.removeEventListener('change', onMq);
        root.removeEventListener('pointermove', onMove); root.removeEventListener('pointerleave', onLeave);
        root.removeEventListener('pointerup', onUp); root.removeEventListener('pointerdown', onDown);
        if (cta) cta.removeEventListener('pointerenter', onCtaEnter);
        dropGL();
        root.classList.remove('nsl-ny--js', 'nsl-ny--go', 'nsl-ny--gl', 'nsl-ny--m', 'nsl-ny--static', 'nsl-ny--no-lights');
        delete root.nslNy;
      }
    };
    root.nslNy = api;
    return api;
  }

  function initAll() { Array.prototype.forEach.call(document.querySelectorAll('[data-nsl-ny]'), init); }

  window.NSLNY2027 = { init: init, initAll: initAll, version: '2.0.0' };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
})();
