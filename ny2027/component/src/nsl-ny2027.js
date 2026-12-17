/*!
 * nsl-ny2027 — New Year 2027 banner for newserverlife.com. Plain JS, no dependencies.
 *
 * Finds every [data-nsl-ny] on the page and brings it to life:
 *   - layout: desktop stage 1920×160 (sides crop, 1170 px content zone stays centred; scales down below 1230 px,
 *     scales up above 1920 px); mobile stage 390×160 below 700 px of banner width
 *   - "2027": WebGL shader (pulses along the circuit traces, LED twinkle, glass sweep, highlight under the pointer);
 *     falls back to the plain <img> when WebGL is missing
 *   - ornaments on a spring (idle sway, pushed by the pointer, tap to swing), LED and bulb twinkle, snow, bokeh,
 *     mouse parallax (desktop only), word-by-word title intro, CTA sparks
 *   - pauses when off screen or in a hidden tab; prefers-reduced-motion gives a still banner
 *
 * Options — data attributes on the section ("false" turns a feature off):
 *   data-parallax, data-swing, data-circuit, data-lights, data-snow, data-bokeh; data-static="true" = still banner.
 * API:
 *   NSLNY2027.init(el) / NSLNY2027.initAll()   (initAll runs by itself on DOMContentLoaded)
 *   el.nslNy.set({snow:false, ...})             change options at run time
 *   el.nslNy.destroy()                          stop and unbind
 * Event: the CTA has data-nsl-ny-cta for analytics.
 */
(function () {
  'use strict';

  var DESK = 1920, SAFE = 1230, MOB = 700, MOB_W = 390, H = 160;
  var FLAGS = ['parallax', 'swing', 'circuit', 'lights', 'snow', 'bokeh'];

  /* bulbs of the garland that stay visible on the desktop background (stage px) */
  var BULBS = [[258, 22], [255, 88], [533, 33], [988, 24], [1430, 133], [1572, 130]];
  /* LEDs inside the ornaments, in each image's own px: x, y, radius, colour */
  var LEDS = {
    red: [[154.8, 11.8, 4.7, [248, 225, 158]], [154.5, 40.8, 3.9, [245, 211, 144]], [178.5, 36.4, 3.7, [245, 123, 86]], [164.6, 48.5, 3.7, [246, 151, 108]], [145, 48.8, 3.6, [248, 229, 165]], [154.6, 110, 3.6, [245, 221, 151]], [139.1, 86.7, 3.2, [246, 172, 143]], [116.3, 99.7, 3, [245, 162, 122]], [193, 99.5, 2.8, [243, 152, 108]], [154.4, 18.1, 2.6, [245, 215, 142]], [155.7, 119.6, 2.6, [245, 222, 153]], [178.3, 75.5, 2.4, [160, 255, 190]], [127, 84.5, 2.4, [247, 234, 196]], [170.8, 86.8, 2.4, [160, 255, 190]], [130.8, 45.8, 2, [248, 236, 208]], [178.5, 46.5, 2, [249, 232, 195]], [191, 81.5, 2, [248, 236, 203]], [119.5, 59, 1.4, [245, 223, 118]], [184.5, 90, 1.4, [247, 220, 137]]],
    green: [[95.3, 131.4, 2.6, [247, 230, 168]], [116, 49.5, 2.4, [252, 243, 196]], [91.5, 124, 2.4, [255, 150, 110]], [107.2, 6.2, 2.2, [244, 236, 209]], [132.2, 97.4, 2.2, [249, 232, 178]], [140.2, 123.6, 2.2, [245, 230, 174]], [128.5, 75, 2, [255, 140, 120]], [98.5, 87.5, 2, [255, 150, 130]], [126.5, 105.5, 2, [255, 140, 140]], [99.3, 110.7, 1.7, [150, 255, 170]], [116.3, 134.7, 1.7, [245, 199, 173]], [127, 65.5, 1.4, [150, 255, 170]], [138, 132.5, 1.4, [150, 255, 170]]],
    glass: [[71, 25, 1.7, [244, 235, 210]], [78.5, 87, 1.4, [200, 255, 240]], [92, 111.5, 1.4, [255, 190, 170]], [79, 80, 2.2, [255, 220, 150]], [68, 92, 1.6, [150, 230, 255]], [90, 74, 1.6, [255, 200, 140]]]
  };
  /* spring per ornament: stiffness, damping, idle drive, its frequency and phase, start angle, mobile scale */
  var ORN = {
    glass: { k: 16, c: 1.6, f: 9, w0: 1.1, ph: 0, a: 7, sc: 1, msc: .72 },
    red: { k: 12, c: 1.6, f: 6, w0: .8, ph: 2, a: -5, sc: 1.025, msc: .65 },
    green: { k: 14, c: 1.6, f: 8, w0: 1, ph: 4.1, a: 6, sc: 1, msc: 1 }
  };

  var VS = 'attribute vec2 p;varying vec2 vUv;void main(){vUv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision mediump float;',
    'uniform sampler2D uTex,uFx,uFxN;uniform float uT,uOn,uCirc;uniform vec2 uMouse,uSize;varying vec2 vUv;',
    'float h(float n){return fract(sin(n*12.9898)*43758.5453);}',
    'void main(){',
    '  vec4 c=texture2D(uTex,vUv);vec3 f=texture2D(uFx,vUv).rgb;vec2 p=vUv*uSize;',
    /* pulses: two families of travelling bands, visible only on the gold traces (f.r) */
    '  float w1=p.x*.95-p.y*.45+sin(p.y*.07+uT*.7)*8.;float b1=fract((w1-uT*120.)/300.);',
    '  float e=smoothstep(0.,.035,b1)*smoothstep(.16,.035,b1);',
    '  float w2=p.x*.35+p.y+sin(p.x*.05)*10.;float b2=fract((w2+uT*70.)/210.);',
    '  e+=.55*smoothstep(0.,.03,b2)*smoothstep(.1,.03,b2);',
    '  vec3 add=vec3(1.,.74,.38)*f.r*e*1.6*uCirc;',
    /* LEDs: id in the green channel of the nearest-sampled map, each blinks at its own rate */
    '  float id=floor(texture2D(uFxN,vUv).g*255./6.+.5);',
    '  if(id>.5){float r=h(id);float tw=.5+.5*sin(uT*(1.3+r*3.2)+r*40.);tw*=tw;',
    '    vec3 lc=r>.78?vec3(.55,1.,.85):(r<.15?vec3(1.,.55,.45):vec3(1.,.86,.6));add+=lc*(.15+tw*1.1)*uCirc;}',
    /* glass (f.b): periodic sweep + highlight under the pointer */
    '  float s=clamp(fract(uT/6.5)*3.2,0.,1.);float sx=mix(-.35,1.35,s);',
    '  float band=exp(-pow((vUv.x-sx+(vUv.y-.5)*.4)*7.,2.));',
    '  vec2 md=(vUv-uMouse)*uSize/70.;float mh=exp(-dot(md,md))*.7;',
    '  add+=vec3(1.,.97,.93)*(band*.9+mh)*f.b+vec3(1.,.9,.8)*band*.08;',
    '  float on=smoothstep(0.,.35,uOn);',
    '  gl_FragColor=vec4((c.rgb+add*c.a)*on,c.a*on);',
    '}'
  ].join('\n');

  var GIFT = '<path d="M5 15h22v13H5z"/><path d="M16 15v13"/><g class="nsl-ny__lid"><path d="M3 9h26v6H3z"/><path d="M16 9v6"/><path d="M16 9c-2-5-8-6-8-2.5S13 9 16 9zM16 9c2-5 8-6 8-2.5S19 9 16 9z"/></g>';

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function q(root, sel) { return root.querySelector(sel); }

  function led(parent, x, y, size, rgb, slow) {
    var s = document.createElement('span');
    s.className = 'nsl-ny__led';
    s.style.left = x + 'px'; s.style.top = y + 'px';
    s.style.setProperty('--s', size + 'px');
    s.style.setProperty('--c', rgb.join(','));
    s.style.setProperty('--d', (slow ? rnd(1.6, 3.2) : rnd(.7, 2)).toFixed(2) + 's');
    s.style.setProperty('--dl', (-rnd(0, 3)).toFixed(2) + 's');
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
    var W = DESK, mode = 'desk', ox = 0, scale = 1, raf = 0, visible = true, dead = false;
    var t0 = performance.now(), last = t0, introStart = t0;
    var still = function () { return opt.static || mq.matches; };

    root.classList.add('nsl-ny--js');

    /* ---------- sprites */
    var bulbs = q(root, '.nsl-ny__bulbs');
    if (bulbs && !bulbs.childElementCount) BULBS.forEach(function (b, i) { led(bulbs, b[0], b[1], i > 3 ? 40 : 34, [255, 214, 150], true); });

    var orns = [];
    ['glass', 'red', 'green'].forEach(function (name) {
      var el = q(root, '.nsl-ny__orn--' + name);
      if (!el) return;
      var box = q(el, '.nsl-ny__leds');
      if (box && !box.childElementCount) LEDS[name].forEach(function (l) { led(box, l[0], l[1], Math.max(10, l[2] * 6), l[3], false); });
      var c = ORN[name];
      orns.push({ el: el, img: q(el, 'img'), k: c.k, c: c.c, f: c.f, w0: c.w0, ph: c.ph, a: c.a, v: 0, sc: c.sc, msc: c.msc });
    });
    function oScale(o) { return mode === 'mob' ? o.msc : o.sc; }
    function hit(o, e) {
      if (!o.img || !o.img.offsetWidth && getComputedStyle(o.el).display === 'none') return false;
      var r = o.img.getBoundingClientRect();
      return r.width > 0 && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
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
      var n = mode === 'mob' ? Math.round(W / 10) : 90;
      flakes = [];
      for (var i = 0; i < n; i++) {
        var z = Math.random();
        flakes.push({ x: rnd(0, W), y: rnd(0, H), z: z, r: .6 + z * (mode === 'mob' ? 1.6 : 2.2), vy: 6 + z * 22, sw: rnd(0, 6.28), sa: rnd(4, 14) });
      }
      boke = [];
      for (var j = 0; j < 16; j++) boke.push({ x: rnd(560, 1660), y: rnd(10, 150), r: rnd(5, 16), vx: rnd(-4, 4), vy: rnd(-3, 3), ph: rnd(0, 6.28), sp: rnd(.4, 1.2) });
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
      orns.forEach(function (o) { if (hit(o, e)) o.v += Math.max(-22, Math.min(22, ptr.vx * .6)); });
    }
    function onLeave() { ptr.inside = false; }
    function onUp(e) { if (e.pointerType !== 'mouse') ptr.inside = false; }
    function onDown(e) {
      if (still()) return;
      var p = toStage(e);
      orns.forEach(function (o) {
        if (!hit(o, e)) return;
        var r = o.img.getBoundingClientRect();
        if (opt.swing) o.v += (e.clientX < r.left + r.width / 2 ? 1 : -1) * 42;
        burst(p[0], p[1], 14);
      });
    }
    function onCtaEnter(e) {
      if (still() || e.pointerType !== 'mouse') return;
      burst(cta.offsetLeft + cta.offsetHeight * .5, cta.offsetTop + cta.offsetHeight * .38, 8);
    }
    function burst(x, y, n) {
      for (var i = 0; i < n; i++) {
        var s = document.createElement('span'), a = rnd(0, Math.PI * 2), d = rnd(18, 60);
        s.className = 'nsl-ny__spark';
        s.style.left = (x - 3) + 'px'; s.style.top = (y - 3) + 'px';
        s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
        s.style.animationDuration = rnd(.5, .9) + 's';
        stage.appendChild(s);
        setTimeout(s.remove.bind(s), 1000);
      }
    }
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointerdown', onDown);
    if (cta) cta.addEventListener('pointerenter', onCtaEnter);

    /* ---------- WebGL "2027" */
    var y27 = q(root, '.nsl-ny__y27'), y27img = y27 && q(y27, 'img');
    var gl = null, glu = {}, glc = null, glReady = false, glM = [-5, -5];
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
        var pr = gl.createProgram();
        gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
        gl.linkProgram(pr); gl.useProgram(pr);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        var loc = gl.getAttribLocation(pr, 'p');
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        function tex(img, unit, premul, nearest) {
          gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul);
          gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, premul ? gl.BROWSER_DEFAULT_WEBGL : gl.NONE);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          var flt = nearest ? gl.NEAREST : gl.LINEAR;
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, flt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, flt);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        }
        tex(im[0], 0, true); tex(im[1], 1, false); tex(im[1], 2, false, true);
        ['uTex', 'uFx', 'uFxN', 'uT', 'uOn', 'uCirc', 'uMouse', 'uSize'].forEach(function (n) { glu[n] = gl.getUniformLocation(pr, n); });
        gl.uniform1i(glu.uTex, 0); gl.uniform1i(glu.uFx, 1); gl.uniform1i(glu.uFxN, 2);
        gl.uniform2f(glu.uSize, 418, 152);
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
      var k = Math.min(2.5, Math.max(1, (window.devicePixelRatio || 1) * scale * y27.offsetWidth / 418));
      glc.width = Math.round(418 * k); glc.height = Math.round(152 * k);
      gl.viewport(0, 0, glc.width, glc.height);
    }
    function drawGL(t, on) {
      if (!glReady || !y27.offsetWidth) return;
      var tx = -5, ty = -5;
      if (ptr.inside) { tx = (ptr.x - y27.offsetLeft) / y27.offsetWidth; ty = (ptr.y - y27.offsetTop) / y27.offsetHeight; }
      glM[0] += (tx - glM[0]) * .12; glM[1] += (ty - glM[1]) * .12;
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
        if (dt) { f.y += f.vy * dt; f.x += Math.sin(t * .8 + f.sw) * f.sa * dt; }
        if (f.y > H + 4) { f.y = -4; f.x = rnd(0, W); }
        if (f.x > W + 4) f.x = -4; if (f.x < -4) f.x = W + 4;
        sctx.globalAlpha = .25 + f.z * .6;
        sctx.beginPath(); sctx.arc(f.x - ptr.sx * f.z * 1.4, f.y - ptr.sy * f.z * 1.4, f.r, 0, 6.283); sctx.fill();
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
        if (dt) { b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < 0 || b.y > H) b.vy *= -1; if (b.x < 540 || b.x > 1680) b.vx *= -1; }
        var a = .10 + .10 * Math.sin(t * b.sp + b.ph), px = b.x - ptr.sx * .3, py = b.y - ptr.sy * .3;
        var g = bctx.createRadialGradient(px, py, 0, px, py, b.r);
        g.addColorStop(0, 'rgba(255,190,150,' + a * 1.6 + ')'); g.addColorStop(.6, 'rgba(255,140,110,' + a * .8 + ')'); g.addColorStop(1, 'rgba(255,120,100,0)');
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
      if (mob) { scale = Math.max(.82, Math.min(1.15, cw / MOB_W)); W = Math.round(cw / scale); ox = 0; }
      else { scale = cw > DESK ? cw / DESK : Math.min(1, cw / SAFE); W = DESK; ox = (cw - W * scale) / 2; }
      mode = mob ? 'mob' : 'desk';
      root.classList.toggle('nsl-ny--m', mob);
      stage.style.width = W + 'px'; stage.style.height = H + 'px';
      stage.style.transform = 'translate(' + ox + 'px,0) scale(' + scale + ')';
      root.style.height = (H * scale) + 'px';
      sizeCanvases(); sizeGL();
      if (prev !== mode || !flakes.length) seed();
      if (still()) renderStill();
    }

    /* ---------- loop */
    function frame(now) {
      raf = 0;
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      var t = (now - t0) / 1000, intro = Math.min(1, (now - introStart) / 1400);
      var par = opt.parallax && ptr.inside && mode !== 'mob';
      var tx = par ? (ptr.x / W - .5) * 2 : 0, ty = par ? (ptr.y / H - .5) * 2 : 0;
      ptr.sx += (tx - ptr.sx) * .06; ptr.sy += (ty - ptr.sy) * .06;
      layers.forEach(function (L) { L.el.style.transform = L.d ? 'translate3d(' + (-ptr.sx * L.d).toFixed(2) + 'px,' + (-ptr.sy * L.d * .35).toFixed(2) + 'px,0)' : ''; });
      var amp = mode === 'mob' ? .35 : 1, drop = (1 - ease(intro)) * (mode === 'mob' ? 30 : -22);
      orns.forEach(function (o) {
        if (opt.swing) {
          var drive = Math.sin(t * o.w0 + o.ph) * o.f + Math.sin(t * o.w0 * 2.3 + o.ph * 1.7) * o.f * .3;
          o.v += (-o.k * o.a - o.c * o.v + drive) * dt; o.a += o.v * dt;
          if (Math.abs(o.a) > 7) { o.a = (o.a > 0 ? 7 : -7); o.v *= -.4; }
        } else { o.a *= .9; o.v = 0; }
        o.el.style.transform = 'translateY(' + drop.toFixed(2) + 'px) rotate(' + (o.a * amp).toFixed(3) + 'deg) scale(' + oScale(o) + ')';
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
      orns.forEach(function (o) { o.a = 0; o.v = 0; o.el.style.transform = 'scale(' + oScale(o) + ')'; });
      layers.forEach(function (L) { L.el.style.transform = ''; });
      ptr.sx = ptr.sy = 0;
      drawGL(1.2, 1);
      if (bctx) bctx.clearRect(0, 0, bokC.width, bokC.height);
      if (sctx) sctx.clearRect(0, 0, snowC.width, snowC.height);
    }
    function apply() {
      root.classList.toggle('nsl-ny--static', still());
      root.classList.toggle('nsl-ny--no-lights', !opt.lights);
      if (still()) { stop(); renderStill(); } else start();
    }

    var ro = window.ResizeObserver ? new ResizeObserver(function () { fit(); sizeGL(); }) : null;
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

  window.NSLNY2027 = { init: init, initAll: initAll, version: '1.0.0' };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
})();
