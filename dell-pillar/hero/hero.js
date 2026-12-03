// Dell pillar hero, "L2" — the "Основной" set from hero-lab-2, without the panel.
// Text: Dell logo and title lines rise out of a mask, lead and buttons fade up, 13 → 17 odometer, the second button's
// border is drawn, magnetic buttons, copy lifts and fades on scroll.
// Rack: rises out of the dark, frame pulls into focus, scan line passes the rack (repeats every 14 s), dust behind it,
// bg and rack parallax (pointer + scroll), depth-of-field zone slides down on scroll, metal glint and WebGL light follow
// the pointer, vertical Three.js streams left and right of the copy, 35% darkening, grain. prefers-reduced-motion: static picture, no intro.
const hero = document.querySelector('.l2hero .hero');
if (hero) init();

function init() {
  const $ = (s, r = hero) => r.querySelector(s), $$ = (s, r = hero) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const wrap = hero.closest('.l2hero'), center = $('.center'), h1 = $('.center h1'), lead = $('.center .lead');
  const hbg = $('.l2-hbg'), racks = $$('.l2-rack'), boxes = $$('.l2-rackbox');
  const done = () => document.documentElement.classList.remove('l2-pre');
  setTimeout(done, 2500);                                   // failsafe: never keep the copy hidden

  /* ---- copy markup: lines for the mask, odometer on "17" ---- */
  const words = h1.textContent.trim();
  const cut = words.indexOf(' ');
  h1.innerHTML = `<span class="l2-ln"><span>${words.slice(0, cut)}</span></span><span class="l2-ln"><span>${words.slice(cut + 1)}</span></span>`;
  lead.innerHTML = lead.innerHTML.replace(/\b17th\b/, '<span class="l2-odo" aria-hidden="true"><span><span>13</span><span>14</span><span>15</span><span>16</span><span>17</span></span></span><span class="l2-vh">17</span>th');
  const vh = $('.l2-vh'); Object.assign(vh.style, { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)' });

  const size = () => hero.style.setProperty('--hero-h', hero.offsetHeight + 'px');
  size(); addEventListener('resize', size);

  /* ---- intro, once React has mounted the breadcrumbs and buttons ---- */
  const anim = (el, kf, o) => el && el.animate(kf, { fill: 'backwards', easing: 'cubic-bezier(.2,.7,.1,1)', ...o });
  const fadeUp = (el, delay, y = 16, duration = 700) => anim(el, [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { duration, delay });
  let tries = 0;
  (function ready() {
    if ($$('.ctas .nsl-btn').length >= 2 || tries++ > 90) intro(); else requestAnimationFrame(ready);
  })();

  function intro() {
    const btns = $$('.ctas .nsl-btn');
    if (RM) { done(); return; }
    const crumbs = $('.hero__in > [data-nsl] > *');
    fadeUp(crumbs, 0, -6, 500);
    anim($('.l2-logo .logo'), [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 900, delay: 80 });
    $$('.l2-ln > span', h1).forEach((s, i) => anim(s, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 900, delay: 220 + i * 110 }));
    fadeUp(lead, 650, 16, 800);
    btns.forEach((b, i) => anim(b, [{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 810 + i * 90 }));
    anim($('.l2-odo > span'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-4lh)' }], { duration: 1400, delay: 1100, easing: 'cubic-bezier(.5,0,.15,1)' });
    if (btns[1]) setTimeout(() => drawBorder(btns[1]), 850);
    racks.forEach(r => anim(r, [{ transform: 'translateY(12%) scale(1.03)', filter: 'brightness(.25)' }, { transform: 'none', filter: 'none' }], { duration: 1700, easing: 'cubic-bezier(.16,.8,.2,1)' }));
    anim($('.l2-focus-in'), [{ opacity: 1 }, { opacity: 0 }], { duration: 1500, delay: 150, easing: 'cubic-bezier(.4,0,.2,1)' });
    const scan = $('.l2-mfx--scan');
    const runScan = () => { scan.classList.remove('run'); void scan.offsetWidth; scan.classList.add('run'); };
    setTimeout(runScan, 700); setInterval(() => { if (visible) runScan(); }, 14000);
    done();
  }
  function drawBorder(b) {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), r = document.createElementNS(NS, 'rect');
    svg.setAttribute('class', 'l2-drawb'); svg.setAttribute('aria-hidden', 'true');
    const w = b.offsetWidth, h = b.offsetHeight, rad = parseFloat(getComputedStyle(b).borderTopLeftRadius) || 8;
    Object.entries({ x: .75, y: .75, width: w - 1.5, height: h - 1.5, rx: rad, pathLength: 1 }).forEach(([k, v]) => r.setAttribute(k, v));
    svg.append(r); b.append(svg); b.classList.add('l2-drawing');
    setTimeout(() => { b.classList.remove('l2-drawing'); svg.remove(); }, 1200);
  }

  /* ---- pointer ---- */
  const ptr = { x: .5, y: .5, px: -999, py: -999, inside: false };
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect();
    ptr.px = e.clientX - r.left; ptr.py = e.clientY - r.top; ptr.inside = true;
    ptr.x = ptr.px / r.width; ptr.y = ptr.py / r.height;
    wrap.classList.add('ptr');
    const rr = racks[1].getBoundingClientRect();
    hero.style.setProperty('--rx', ((e.clientX - rr.left) / rr.width * 100).toFixed(2) + '%');
    hero.style.setProperty('--ry', ((e.clientY - rr.top) / rr.height * 100).toFixed(2) + '%');
    if (RM) return;
    $$('.ctas .nsl-btn').forEach(m => {
      const b = m.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
      const d = Math.hypot(dx / (b.width / 2 + 60), dy / (b.height / 2 + 60));
      m.style.transform = d < 1 ? `translate(${Math.max(-8, Math.min(8, dx * .14)).toFixed(1)}px,${Math.max(-6, Math.min(6, dy * .2)).toFixed(1)}px)` : '';
    });
  });
  hero.addEventListener('pointerleave', () => { ptr.inside = false; wrap.classList.remove('ptr'); $$('.ctas .nsl-btn').forEach(m => m.style.transform = ''); });

  /* ---- scroll + parallax, only while the hero is on screen ---- */
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { requestAnimationFrame(loop); if (dustOn) requestAnimationFrame(dustLoop); } }).observe(hero);
  const lay = { x: 0, y: 0 };
  function loop() {
    if (!visible) return;
    requestAnimationFrame(loop);
    const y = Math.max(0, scrollY), H = hero.offsetHeight;
    if (RM) return;
    const tx = ptr.inside ? ptr.x * 2 - 1 : 0, ty = ptr.inside ? ptr.y * 2 - 1 : 0;
    lay.x += (tx - lay.x) * .06; lay.y += (ty - lay.y) * .06;
    hbg.style.transform = `translate3d(${(lay.x * 10).toFixed(2)}px,${(y * .45 + lay.y * 6).toFixed(2)}px,0)`;
    const rt = `translate3d(${(-lay.x * 16).toFixed(2)}px,${(y * .14 - lay.y * 8).toFixed(2)}px,0)`;
    boxes.forEach(b => b.style.transform = rt);
    center.style.transform = `translate3d(0,${(-y * .28).toFixed(1)}px,0)`;
    center.style.opacity = Math.max(0, 1 - y / (H * .62)).toFixed(3);
    $('.l2-focus').style.setProperty('--fp', Math.min(1, y / (H * .7)).toFixed(3));
  }
  requestAnimationFrame(loop);

  /* ---- dust behind the rack ---- */
  const dust = $('.l2-dust'), dctx = dust.getContext('2d'), dustOn = !RM;
  const motes = Array.from({ length: 120 }, () => ({ x: Math.random(), y: Math.random(), r: .5 + Math.random() * 1.8, s: .004 + Math.random() * .014, ph: Math.random() * 6.28, dx: (Math.random() - .5) * .01 }));
  let dLast = performance.now();
  function dustLoop(now) {
    if (!visible) return;
    requestAnimationFrame(dustLoop);
    const dt = Math.min(.05, (now - dLast) / 1000); dLast = now;
    const dpr = Math.min(devicePixelRatio, 2), w = dust.offsetWidth, h = dust.offsetHeight;
    if (dust.width !== (w * dpr | 0)) { dust.width = w * dpr; dust.height = h * dpr; }
    dctx.setTransform(dpr, 0, 0, dpr, 0, 0); dctx.clearRect(0, 0, w, h);
    const t = now / 1000;
    for (const m of motes) {
      m.y -= m.s * dt; m.x += (m.dx + Math.sin(t * .5 + m.ph) * .006) * dt;
      if (m.y < -.02) { m.y = 1.02; m.x = Math.random(); }
      const cone = Math.exp(-((m.x - .5) ** 2) / .06) * Math.exp(-((m.y - .38) ** 2) / .08);
      const a = (.12 + cone * .75) * (.6 + .4 * Math.sin(t * 2 + m.ph));
      dctx.fillStyle = `rgba(255,${200 + cone * 40 | 0},240,${a.toFixed(3)})`;
      dctx.beginPath(); dctx.arc(m.x * w, m.y * h, m.r, 0, 6.283); dctx.fill();
    }
  }
  if (dustOn) requestAnimationFrame(dustLoop);

  /* ---- vertical Three.js streams (tablet and up; Three.js loads after the intro so it doesn't compete with it) ---- */
  if (!RM && matchMedia('(min-width: 720px)').matches) {
    setTimeout(() => {
      const env = { hero, over: $('.l2-front'), ptr, slow: () => 1, rm: () => false, scroll: () => Math.max(0, scrollY) };
      import('./streams.js').then(m => m.create('vstreams', env)).catch(e => console.warn('hero streams off:', e.message));
    }, 900);
  }

  /* ---- WebGL light from the pointer (desktop only); the <img> stays if WebGL2 is missing ---- */
  if (!RM && FINE) {
    const env = { hero, host: $('.l2-gl'), ptr, slow: () => 1, rm: () => false, scroll: () => Math.max(0, scrollY) };
    import('./rack-gl.js').then(m => m.create('relight', env)).then(() => wrap.classList.add('gl-on')).catch(e => console.warn('hero WebGL off:', e.message));
  }
}
