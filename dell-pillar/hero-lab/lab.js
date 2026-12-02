// Hero lab — controls, text intros, CSS/JS background layers. WebGL effects load on demand from gl.js / three-fx.js.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const body = document.body;
const hero = $('#hero'), hbg = $('#hbg'), center = $('#center'), h1 = $('#h1');
const LINES = ['Refurbished', 'DELL PowerEdge Servers'];

/* ---------------- options ---------------- */
const OPTS = {
  tx: { title: 'Текст: появление', type: 'radio', items: [
    ['none', 'Без анимации', 'Текст стоит сразу. Точка отсчёта для сравнения.'],
    ['mask', 'Маска по строкам', 'Строки заголовка выезжают снизу из-под маски, остальное — мягкий fade-up по очереди.'],
    ['decode', 'Декодирование', 'Буквы перебирают HEX-символы и «встают» на место слева направо. Моноширинный шрифт держит ширину.'],
    ['chars', 'По буквам с блюром', 'Каждая буква поднимается и проявляется из размытия, шаг ~20 мс.'],
    ['type', 'Печать в терминале', 'Заголовок набирается с кареткой, остальное появляется после набора.'],
  ]},
  x: { title: 'Текст: детали', type: 'check', items: [
    ['caret', 'Мигающий курсор', 'После «Servers» мигает 3 раза и исчезает.'],
    ['odo', 'Счётчик 13 → 17', 'Номер поколения пролистывается как одометр.'],
    ['kw', 'Подсветка CPU / RAM / storage', 'Ключевые слова подчёркиваются по очереди — намёк на конфигуратор.'],
    ['sheen', 'Блик на главной кнопке', 'Один раз после появления и при наведении.'],
    ['draw', 'Рамка второй кнопки дорисовывается', 'Контур «Talk to an Expert» обводится по периметру.'],
    ['mag', 'Магнитные кнопки', 'Кнопки тянутся за курсором на 6–8 px.'],
    ['cpar', 'Текст уходит при скролле', 'Блок текста поднимается быстрее фона и гаснет.'],
  ]},
  bg: { title: 'Фон: CSS / SVG', type: 'check', items: [
    ['kb', 'Медленный зум (Ken Burns)', 'Масштаб 1 → 1.075 за 28 с, туда-обратно.'],
    ['par', 'Параллакс фона при скролле', 'Фото уезжает медленнее страницы.'],
    ['edges', 'Огни по граням (текущий A2)', 'Огоньки бегут по контурам решёток, логотип DELL вспыхивает.'],
    ['sweep', 'Блик по металлу', 'Диагональная полоса света раз в 7 с проходит по решёткам.'],
    ['leds', 'Индикаторы дисков', 'Кольца дисков, активность и синие статус-полосы — сервер «включён».'],
    ['tint', 'Живой градиент', 'Сине-маджентовая подложка медленно дрейфует.'],
    ['glint', 'Блик за курсором по решётке', 'Свет подсвечивает только металл под курсором.'],
    ['flash', '«Фонарик» за курсором', 'Фото чуть темнее, вокруг курсора — светлее.'],
    ['hex', 'Шестигранная сетка за курсором', 'Тонкая сетка проявляется вокруг курсора (canvas 2D).'],
    ['grain', 'Плёночное зерно', 'Еле заметный шум поверх.'],
  ]},
  gl: { title: 'Фон: WebGL / Three.js', type: 'radio', items: [
    ['off', 'Выключено', ''],
    ['depth', '2.5D-параллакс по карте глубины', 'WebGL-шейдер, без библиотек (~4 КБ). Фото «объёмно» смещается за курсором и при скролле.', 'w'],
    ['ascii', 'ASCII-проявление', 'Фото собирается из символов Plex Mono и проявляется; потом под курсором — «линза» из символов.', 'w'],
    ['liquid', 'Жидкость + RGB-сдвиг', 'Рябь от курсора и хроматическая аберрация от скорости движения и скролла.', 'w'],
    ['streams', 'Потоки данных', 'Three.js: светящиеся «пакеты» летят сквозь стойку в 3D, лёгкий параллакс камеры.', 't'],
    ['hexfield', 'Поле шестигранников (вместо фото)', 'Three.js: генеративная 3D-сцена из шестигранных ячеек, волна и свет от курсора.', 't'],
  ]},
  sys: { title: 'Просмотр', type: 'check', items: [
    ['slow', 'Замедление ×4', 'Для разбора вступления.'],
    ['rm', 'Reduced motion', 'Как увидит пользователь с отключённой анимацией в системе.'],
  ]},
};
const PRESETS = [
  ['Текущий A2', { tx: 'none', x: [], bg: ['edges', 'sweep', 'par'], gl: 'off' }],
  ['Уровень 1 ★', { tx: 'decode', x: ['caret', 'odo', 'sheen', 'cpar'], bg: ['kb', 'par', 'sweep', 'leds'], gl: 'off' }],
  ['Уровень 2 ★', { tx: 'decode', x: ['caret', 'odo', 'sheen', 'cpar'], bg: ['par', 'sweep', 'leds'], gl: 'depth' }],
  ['Терминал', { tx: 'type', x: ['caret', 'kw', 'sheen'], bg: ['grain', 'leds'], gl: 'ascii' }],
  ['Сдержанно', { tx: 'mask', x: ['odo', 'cpar'], bg: ['kb', 'par'], gl: 'off' }],
  ['Генеративный', { tx: 'chars', x: ['draw', 'mag', 'cpar'], bg: ['grain'], gl: 'hexfield' }],
  ['Всё выкл.', { tx: 'none', x: [], bg: [], gl: 'off' }],
];
const S = { tx: 'decode', x: new Set(['caret', 'odo', 'sheen', 'cpar']), bg: new Set(['kb', 'par', 'sweep', 'leds']), gl: 'off', sys: new Set() };

function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (!p.has('tx')) return;
  S.tx = p.get('tx') || 'none';
  S.x = new Set((p.get('x') || '').split(',').filter(Boolean));
  S.bg = new Set((p.get('bg') || '').split(',').filter(Boolean));
  S.gl = p.get('gl') || 'off';
  S.sys = new Set((p.get('sys') || '').split(',').filter(Boolean));
}
function writeHash() {
  const h = `tx=${S.tx}&x=${[...S.x]}&bg=${[...S.bg]}&gl=${S.gl}` + (S.sys.size ? `&sys=${[...S.sys]}` : '');
  history.replaceState(null, '', '#' + h);
}

/* ---------------- panel ---------------- */
function buildPanel() {
  const root = $('#controls');
  let html = `<div class="grp"><h3>Пресеты</h3><div class="presets">${PRESETS.map((p, i) => `<button class="chip" data-preset="${i}" type="button">${p[0]}</button>`).join('')}</div></div>`;
  for (const [key, g] of Object.entries(OPTS)) {
    html += `<div class="grp"><h3>${g.title}</h3>`;
    for (const [v, label, desc, tag] of g.items) {
      const inType = g.type === 'radio' ? 'radio' : 'checkbox';
      const badge = tag === 'w' ? '<small class="w">WebGL</small>' : tag === 't' ? '<small class="t">Three.js</small>' : '';
      html += `<label class="opt"><input type="${inType}" name="${key}" value="${v}"><b>${label}${badge}</b>${desc ? `<span>${desc}</span>` : ''}</label>`;
    }
    html += `</div>`;
  }
  root.innerHTML = html;
  root.addEventListener('change', e => {
    const i = e.target; const k = i.name;
    if (OPTS[k].type === 'radio') S[k] = i.value; else i.checked ? S[k].add(i.value) : S[k].delete(i.value);
    apply(k === 'tx' || k === 'x' || k === 'sys' ? 'replay' : k);
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-preset]'); if (!b) return;
    const p = PRESETS[+b.dataset.preset][1];
    S.tx = p.tx; S.x = new Set(p.x); S.bg = new Set(p.bg); S.gl = p.gl;
    syncPanel(); apply('all');
  });
  $('#replay').onclick = () => { scrollTo({ top: 0 }); replay(); };
  $('#copylink').onclick = async () => { try { await navigator.clipboard.writeText(location.href); toast('Ссылка на комбинацию скопирована'); } catch { toast(location.href); } };
  $('#ptoggle').onclick = () => { const c = $('#panel').classList.toggle('closed'); $('#ptoggle').setAttribute('aria-expanded', !c); };
  addEventListener('keydown', e => {
    if (e.target.matches('input,textarea')) return;
    if (e.key === 'r' || e.key === 'R' || e.key === 'к' || e.key === 'К') { scrollTo({ top: 0 }); replay(); }
    if (e.key === 'p' || e.key === 'P' || e.key === 'з' || e.key === 'З') $('#ptoggle').click();
  });
}
function syncPanel() {
  for (const [key, g] of Object.entries(OPTS)) $$(`input[name="${key}"]`).forEach(i => { i.checked = g.type === 'radio' ? S[key] === i.value : S[key].has(i.value); });
  $$('[data-preset]').forEach(b => {
    const p = PRESETS[+b.dataset.preset][1];
    const same = p.tx === S.tx && p.gl === S.gl && eq(p.x, S.x) && eq(p.bg, S.bg);
    b.classList.toggle('on', same);
  });
}
const eq = (a, set) => a.length === set.size && a.every(v => set.has(v));
function toast(t) { let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; body.append(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 1800); }

/* ---------------- apply ---------------- */
function apply(what) {
  for (const g of ['bg', 'x']) for (const [v] of OPTS[g].items) body.classList.toggle(`${g === 'bg' ? 'b' : 'x'}-${v}`, S[g].has(v));
  body.classList.toggle('rm', S.sys.has('rm'));
  writeHash(); syncPanel(); setRate();
  if (what === 'all' || what === 'gl') setGL(S.gl);
  if (what === 'all' || what === 'replay') replay();
  if (!S.x.has('mag')) $$('.mag').forEach(m => m.style.transform = '');
  if (!S.x.has('cpar')) { center.style.transform = ''; center.style.opacity = ''; }
  if (!S.bg.has('par')) hbg.style.transform = '';
  onScroll(); ensureHex();
}
const slow = () => S.sys.has('slow') ? 4 : 1;
function setRate() { const r = 1 / slow(); document.getAnimations().forEach(a => { try { a.playbackRate = r; } catch {} }); }

/* ---------------- intro ---------------- */
let live = [], timers = [], rafs = [];
const T = (fn, ms) => timers.push(setTimeout(fn, ms * slow()));
function anim(el, kf, o) {
  const a = el.animate(kf, { fill: 'backwards', easing: 'cubic-bezier(.2,.7,.1,1)', ...o });
  a.playbackRate = 1 / slow(); live.push(a); return a;
}
function resetIntro() {
  live.forEach(a => a.cancel()); live = [];
  timers.forEach(clearTimeout); timers = [];
  rafs.forEach(cancelAnimationFrame); rafs = [];
  h1.classList.remove('mask');
  h1.innerHTML = LINES.map(l => `<span class="ln" aria-hidden="true">${l}</span>`).join('');
  $$('.kw').forEach(k => k.classList.remove('on'));
  $('.cta1').classList.remove('sheen');
  $('.cta2').classList.remove('drawing');
  const odo = $('#odo .odo__col'); odo.getAnimations().forEach(a => a.cancel());
  odo.style.transform = '';
}
const fadeUp = (el, delay, y = 16, dur = 700) => anim(el, [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { duration: dur, delay });

function replay() {
  resetIntro();
  const rm = S.sys.has('rm');
  const mode = rm ? (S.tx === 'none' ? 'none' : 'fade') : S.tx;
  const logo = $('.center .logo'), lead = $('#lead'), crumbs = $('.crumbs'), ctas = $$('.a-cta');
  let tH1 = 0, after = 0;
  if (mode !== 'none') {
    fadeUp(crumbs, 0, -6, 500);
    fadeUp(logo, 100, 12, 700);
  }
  if (mode === 'fade') { fadeUp(h1, 200, 0, 600); after = 600; }
  if (mode === 'mask') {
    h1.classList.add('mask');
    $$('.ln', h1).forEach((ln, i) => { ln.innerHTML = `<span class="ln__i">${ln.textContent}</span>`; anim(ln.firstChild, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 900, delay: 220 + i * 110 }); });
    after = 650;
  }
  if (mode === 'chars') {
    let n = 0;
    $$('.ln', h1).forEach(ln => { const t = ln.textContent; ln.innerHTML = [...t].map(c => `<span class="ch">${c}</span>`).join(''); });
    $$('.ch', h1).forEach(ch => { anim(ch, [{ opacity: 0, transform: 'translateY(.45em)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 700, delay: 220 + (n++) * 22 }); });
    after = 220 + n * 22;
  }
  if (mode === 'decode') { after = decode(220); }
  if (mode === 'type') { after = type(250); }
  if (mode !== 'none') {
    const leadAt = mode === 'type' ? after + 100 : Math.max(650, after - 150);
    fadeUp(lead, leadAt, 16, 800);
    ctas.forEach((c, i) => anim(c, [{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: leadAt + 160 + i * 90 }));
    after = leadAt + 450;
  }
  glReplay();
  if (rm) return;
  const xs = Math.max(after, 300);
  if (S.x.has('caret')) T(() => { if (mode !== 'type') addCaret(); else $('.caret', h1)?.classList.replace('typing', 'blink'); }, mode === 'type' ? xs - 300 : xs - 200);
  if (S.x.has('odo')) runOdo(xs);
  if (S.x.has('kw')) T(runKw, xs + 300);
  if (S.x.has('sheen')) T(() => { const b = $('.cta1'); b.classList.remove('sheen'); void b.offsetWidth; b.classList.add('sheen'); }, xs + 500);
  if (S.x.has('draw')) T(runDraw, Math.max(0, xs - 250));
  setRate();
}
function addCaret() { $('.caret', h1)?.remove(); const c = document.createElement('span'); c.className = 'caret blink'; c.setAttribute('aria-hidden', 'true'); h1.lastElementChild.append(c); setRate(); }
function runOdo(delay) {
  const col = $('#odo .odo__col');
  anim(col, [{ transform: 'translateY(0)' }, { transform: 'translateY(-128px)' }], { duration: 1400, delay, easing: 'cubic-bezier(.5,0,.15,1)' });
}
function runKw() {
  $$('.kw').forEach((k, i) => { T(() => k.classList.add('on'), i * 320); T(() => k.classList.remove('on'), i * 320 + 1100); });
}
function runDraw() {
  const b = $('.cta2'), r = $('rect', b), w = b.offsetWidth, h = b.offsetHeight;
  Object.entries({ x: .75, y: .75, width: w - 1.5, height: h - 1.5, rx: 7 }).forEach(([k, v]) => r.setAttribute(k, v));
  b.classList.remove('drawing'); void b.offsetWidth; b.classList.add('drawing');
  T(() => b.classList.remove('drawing'), 1200);
}

const GLYPHS = '0123456789ABCDEF#%&*<>/_=+';
function decode(start) {
  const spans = [];
  $$('.ln', h1).forEach(ln => { const t = ln.textContent; ln.innerHTML = [...t].map(c => `<span class="ch">${c}</span>`).join(''); });
  let i = 0;
  $$('.ch', h1).forEach(ch => { const c = ch.textContent; if (c === ' ') return; spans.push({ el: ch, c, at: start + i * 34 + Math.random() * 260 }); i++; });
  const end = start + i * 34 + 260;
  anim(h1, [{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: start - 80 });
  const t0 = performance.now(); let last = 0;
  const tick = now => {
    const t = (now - t0) / slow();
    if (now - last > 45 * slow()) {
      last = now; let left = 0;
      for (const s of spans) {
        if (t >= s.at) { if (s.el.classList.contains('scr') || s.el.textContent !== s.c) { s.el.textContent = s.c; s.el.classList.remove('scr'); } }
        else { left++; s.el.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0]; s.el.classList.add('scr'); }
      }
      if (!left) return;
    }
    rafs.push(requestAnimationFrame(tick));
  };
  rafs.push(requestAnimationFrame(tick));
  return end;
}
function type(start) {
  $$('.ln', h1).forEach(ln => { const t = ln.textContent; ln.innerHTML = [...t].map(c => `<span class="ch hid">${c}</span>`).join(''); });
  const chars = $$('.ch', h1);
  const caret = document.createElement('span'); caret.className = 'caret typing'; caret.setAttribute('aria-hidden', 'true');
  chars[0].before(caret);
  let t = start;
  chars.forEach((ch, i) => {
    t += 42 + Math.random() * 38 + (i === LINES[0].length ? 220 : 0);
    T(() => { ch.classList.remove('hid'); ch.after(caret); }, t);
  });
  if (!S.x.has('caret')) T(() => caret.remove(), t + 500);
  return t;
}

/* ---------------- pointer + scroll ---------------- */
const ptr = { x: .5, y: .6, px: -999, py: -999, inside: false };
hero.addEventListener('pointermove', e => {
  const r = hero.getBoundingClientRect();
  ptr.px = e.clientX - r.left; ptr.py = e.clientY - r.top; ptr.inside = true;
  ptr.x = ptr.px / r.width; ptr.y = ptr.py / r.height;
  const br = hbg.getBoundingClientRect();
  hero.style.setProperty('--mx', ((e.clientX - br.left) / br.width * 100).toFixed(2) + '%');
  hero.style.setProperty('--my', ((e.clientY - br.top) / br.height * 100).toFixed(2) + '%');
  if (S.x.has('mag') && !S.sys.has('rm')) $$('.mag').forEach(m => {
    const b = m.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx / (b.width / 2 + 60), dy / (b.height / 2 + 60));
    m.style.transform = d < 1 ? `translate(${Math.max(-8, Math.min(8, dx * .14)).toFixed(1)}px,${Math.max(-6, Math.min(6, dy * .2)).toFixed(1)}px)` : '';
  });
});
hero.addEventListener('pointerleave', () => { ptr.inside = false; ptr.px = ptr.py = -999; $$('.mag').forEach(m => m.style.transform = ''); });

function onScroll() {
  const y = Math.max(0, scrollY), H = hero.offsetHeight;
  if (S.sys.has('rm')) { hbg.style.transform = ''; center.style.transform = ''; center.style.opacity = ''; return; }
  if (S.bg.has('par')) hbg.style.transform = `translate3d(0,${(y * .32).toFixed(1)}px,0)`;
  if (S.x.has('cpar')) { center.style.transform = `translate3d(0,${(-y * .28).toFixed(1)}px,0)`; center.style.opacity = Math.max(0, 1 - y / (H * .62)).toFixed(3); }
}
addEventListener('scroll', onScroll, { passive: true });

/* ---------------- LEDs ---------------- */
function buildLeds() {
  const rings = [[490, 372], [535, 372], [715, 372], [759, 372], [1150, 378], [1200, 378], [1375, 378], [1425, 378], [425, 539], [477, 539], [682, 539], [735, 539], [1195, 532], [1240, 532], [1455, 532], [1510, 532]];
  const dots = [[527, 520], [557, 520], [577, 520], [597, 520], [797, 520], [827, 520], [850, 520], [870, 520]];
  const bars = [[1528, 470, 16, 3], [1617, 658, 18, 3]];
  const r = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
  $('#leds').innerHTML = `<defs><filter id="ledglow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
    rings.map(([x, y]) => `<ellipse class="led-ring" cx="${x}" cy="${y}" rx="7" ry="5" style="--d:${r(2.2, 5)}s;--dl:-${r(0, 5)}s"/>`).join('') +
    dots.map(([x, y]) => `<circle class="led-dot" cx="${x}" cy="${y}" r="1.8" style="--d:${r(.7, 1.9)}s;--dl:-${r(0, 2)}s"/>`).join('') +
    bars.map(([x, y, w, h]) => `<rect class="led-bar" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" style="--dl:-${r(0, 4)}s"/>`).join('');
}

/* ---------------- hex canvas ---------------- */
const hexc = $('#hexc'), hctx = hexc.getContext('2d');
let hexOn = false, hexGlow = { x: -999, y: -999 };
function hexLoop() {
  if (!S.bg.has('hex')) { hexOn = false; return; }
  requestAnimationFrame(hexLoop);
  const dpr = Math.min(devicePixelRatio, 2), w = hero.offsetWidth, h = hero.offsetHeight;
  if (hexc.width !== (w * dpr | 0)) { hexc.width = w * dpr; hexc.height = h * dpr; }
  hctx.setTransform(dpr, 0, 0, dpr, 0, 0); hctx.clearRect(0, 0, w, h);
  const tx = ptr.inside ? ptr.px : -999, ty = ptr.inside ? ptr.py : -999;
  hexGlow.x += (tx - hexGlow.x) * .12; hexGlow.y += (ty - hexGlow.y) * .12;
  if (hexGlow.x < -500) return;
  const R = 26, W = Math.sqrt(3) * R, rad = 200, t = performance.now() / 1000;
  const c0 = Math.floor((hexGlow.x - rad) / W) - 1, c1 = Math.ceil((hexGlow.x + rad) / W) + 1;
  const r0 = Math.floor((hexGlow.y - rad) / (1.5 * R)) - 1, r1 = Math.ceil((hexGlow.y + rad) / (1.5 * R)) + 1;
  hctx.lineWidth = 1;
  for (let row = r0; row <= r1; row++) for (let col = c0; col <= c1; col++) {
    const cx = col * W + (row & 1 ? W / 2 : 0), cy = row * 1.5 * R;
    const d = Math.hypot(cx - hexGlow.x, cy - hexGlow.y); if (d > rad) continue;
    const k = 1 - d / rad, flick = .75 + .25 * Math.sin(t * 3 + col * 1.7 + row * 2.3);
    hctx.strokeStyle = `rgba(230,200,255,${(k * k * .7 * flick).toFixed(3)})`;
    hctx.fillStyle = `rgba(219,31,121,${(k * k * k * .16).toFixed(3)})`;
    hctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6, rr = R - 2; hctx.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); }
    hctx.closePath(); hctx.fill(); hctx.stroke();
  }
}
function ensureHex() { if (S.bg.has('hex') && !hexOn) { hexOn = true; hexLoop(); } }

/* ---------------- WebGL switch ---------------- */
let glCur = null, glToken = 0;
async function setGL(mode) {
  const tok = ++glToken;
  if (glCur) { glCur.destroy(); glCur = null; }
  body.classList.remove('gl-photo', 'gl-replace');
  $('#glinfo').textContent = '';
  if (mode === 'off') return;
  const env = { hero, host: $('#glHost'), over: $('#glOver'), ptr, slow, rm: () => S.sys.has('rm'), scroll: () => Math.max(0, scrollY) };
  try {
    $('#glinfo').textContent = 'загрузка…';
    const t0 = performance.now();
    let fx;
    if (mode === 'streams' || mode === 'hexfield') { const m = await import('./three-fx.js'); if (tok !== glToken) return; fx = await m.create(mode, env); }
    else { const m = await import('./gl.js'); if (tok !== glToken) return; fx = await m.create(mode, env); }
    if (tok !== glToken) { fx.destroy(); return; }
    glCur = fx;
    if (fx.kind === 'photo') body.classList.add('gl-photo');
    if (fx.kind === 'replace') body.classList.add('gl-replace');
    $('#glinfo').textContent = `${fx.lib} · ${Math.round(performance.now() - t0)} мс`;
  } catch (e) { console.error(e); $('#glinfo').textContent = 'WebGL недоступен'; }
}
export function glReplay() { glCur?.replay?.(); }

/* ---------------- fps ---------------- */
(() => { let n = 0, t = performance.now(); const el = $('#fps'); const f = now => { n++; if (now - t > 1000) { el.textContent = `${Math.round(n * 1000 / (now - t))} fps`; n = 0; t = now; } requestAnimationFrame(f); }; requestAnimationFrame(f); })();

/* ---------------- boot ---------------- */
readHash();
buildLeds();
buildPanel();
document.fonts.ready.then(() => apply('all'));
