// Hero lab 2 — same text intros as lab 1, new layered rack render (gradient bg + transparent rack + veil + overlays).
// WebGL effects load on demand from gl2.js; Three.js streams (horizontal behind the rack, vertical in front): three-fx2.js.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const body = document.body;
const hero = $('#hero'), hbg = $('#hbg'), center = $('#center'), h1 = $('#h1');
const LINES = ['Refurbished', 'DELL PowerEdge Servers'];

/* ---------------- options ---------------- */
const OPTS = {
  m: { title: 'Картинка', type: 'radio', items: [
    ['layers', 'Слои: фон + вырезка стойки', 'Градиент, прозрачный рендер, цветная вуаль и эффекты — всё отдельными слоями. На нём работают все опции ниже.'],
    ['styled', 'Готовая картинка (как прислал)', 'Твой вариант с фоном и размытием одним файлом — для сравнения. Работают только текстовые опции.'],
  ]},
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
  bg: { title: 'Стойка и фон: CSS / SVG', type: 'check', items: [
    ['dof', 'Размытие к верху (глубина резкости)', 'Как в готовом варианте, но живым слоем: blur через backdrop-filter с маской.'],
    ['rise', 'Появление стойки', 'Стойка поднимается снизу и «включается» из темноты.'],
    ['focus', 'Фокусировка при загрузке', 'Кадр стартует размытым и наводится на резкость.'],
    ['fpull', 'Фокус уходит при скролле', 'Зона резкости сползает вниз, пока страница прокручивается.'],
    ['par', 'Параллакс: фон и стойка раздельно', 'Благодаря вырезке фон и стойка двигаются с разной скоростью — за курсором и при скролле.'],
    ['back', 'Контровой свет за стойкой', 'Маджентовое свечение и лучи из-за верхнего сервера — силуэт вырезки их перекрывает.'],
    ['dust', 'Пыль в луче', 'Медленные пылинки за стойкой (canvas 2D).'],
    ['tint', 'Живой градиент', 'Фон и цветная вуаль на стойке медленно дрейфуют вместе.'],
    ['sweep', 'Блик по металлу', 'Полоса света по точной маске металла — только рамки и решётки.'],
    ['scan', 'Скан-проверка', '«Tested»: светлая линия проходит стойку сверху вниз, ряды оживают по мере прохода.'],
    ['leds', 'Индикаторы: включение по рядам', 'Питание, диски, синие статус-полосы загораются по очереди и живут дальше.'],
    ['lcd', 'LCD-панели печатают IP', 'Надпись IP:23.75.248.127 на экранах проявляется посимвольно.'],
    ['glint', 'Блик за курсором по металлу', 'CSS-вариант света от курсора, по маске металла.'],
    ['grain', 'Плёночное зерно', 'Еле заметный шум поверх.'],
  ]},
  gl: { title: 'Стойка: WebGL / Three.js', type: 'radio', items: [
    ['off', 'Выключено', ''],
    ['depth', '2.5D-объём по рядам', 'Нижние ряды ближе: стойка поворачивается за курсором, фон — отдельным слоем.', 'w'],
    ['relight', 'Свет от курсора по металлу', 'Курсор — источник света: нормали из рельефа рендера, блики на рамках и решётках.', 'w'],
    ['both', 'Объём + свет', 'Оба эффекта в одном шейдере.', 'w'],
    ['vstreams', 'Вертикальные потоки', 'Three.js: частицы летят вверх и вниз по вертикальным «рельсам», уходящим в перспективу вверх, как ракурс стойки. Перед стойкой, под размытием верха.', 't'],
    ['streams', 'Потоки данных за стойкой', 'Three.js: светящиеся «пакеты» летят позади стойки, силуэт их перекрывает.', 't'],
  ]},
  sys: { title: 'Просмотр', type: 'check', items: [
    ['slow', 'Замедление ×4', 'Для разбора вступления.'],
    ['rm', 'Reduced motion', 'Как увидит пользователь с отключённой анимацией в системе.'],
  ]},
};
const PRESETS = [
  ['Основной ★', { m: 'layers', tx: 'mask', x: ['cpar', 'mag', 'draw', 'odo'], bg: ['rise', 'dust', 'par', 'fpull', 'dof', 'focus', 'scan', 'glint', 'grain'], gl: 'relight', d: 35, sc: 0 }],
  ['Готовая картинка', { m: 'styled', tx: 'none', x: [], bg: [], gl: 'off' }],
  ['Слои, статично', { m: 'layers', tx: 'none', x: [], bg: ['dof'], gl: 'off' }],
  ['Включение ★', { m: 'layers', tx: 'decode', x: ['caret', 'odo', 'sheen', 'cpar'], bg: ['dof', 'rise', 'focus', 'par', 'back', 'leds', 'lcd'], gl: 'off' }],
  ['Проверка ★', { m: 'layers', tx: 'mask', x: ['odo', 'sheen', 'cpar'], bg: ['dof', 'focus', 'par', 'scan', 'leds', 'lcd', 'sweep'], gl: 'off' }],
  ['Объём + свет ★', { m: 'layers', tx: 'decode', x: ['caret', 'cpar'], bg: ['dof', 'rise', 'back', 'dust', 'leds'], gl: 'both' }],
  ['Атмосфера', { m: 'layers', tx: 'chars', x: ['cpar'], bg: ['dof', 'fpull', 'par', 'back', 'dust', 'tint', 'grain'], gl: 'off' }],
  ['Данные', { m: 'layers', tx: 'type', x: ['caret', 'kw'], bg: ['dof', 'par', 'leds', 'lcd'], gl: 'streams' }],
  ['Всё выкл.', { m: 'layers', tx: 'none', x: [], bg: [], gl: 'off' }],
];
const S = { m: 'layers', tx: 'mask', x: new Set(['cpar', 'mag', 'draw', 'odo']), bg: new Set(['rise', 'dust', 'par', 'fpull', 'dof', 'focus', 'scan', 'glint', 'grain']), gl: 'relight', sys: new Set(), d: 35, sc: 0 };

function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (!p.has('tx')) return;
  S.m = p.get('m') || 'layers';
  S.d = p.has('d') ? +p.get('d') : 0; S.sc = p.has('sc') ? +p.get('sc') : 0;
  S.tx = p.get('tx') || 'none';
  S.x = new Set((p.get('x') || '').split(',').filter(Boolean));
  S.bg = new Set((p.get('bg') || '').split(',').filter(Boolean));
  S.gl = p.get('gl') || 'off';
  S.sys = new Set((p.get('sys') || '').split(',').filter(Boolean));
}
function writeHash() {
  const h = `m=${S.m}&d=${S.d}&sc=${S.sc}&tx=${S.tx}&x=${[...S.x]}&bg=${[...S.bg]}&gl=${S.gl}` + (S.sys.size ? `&sys=${[...S.sys]}` : '');
  history.replaceState(null, '', '#' + h);
}

/* ---------------- panel ---------------- */
function buildPanel() {
  const root = $('#controls');
  let html = `<div class="grp"><h3>Пресеты</h3><div class="presets">${PRESETS.map((p, i) => `<button class="chip" data-preset="${i}" type="button">${p[0]}</button>`).join('')}</div></div>`;
  html += `<div class="grp"><h3>Читаемость текста</h3>
    <label class="rng"><b>Затемнение картинки <em id="dv"></em></b><input type="range" id="dr" min="0" max="80" step="5"><span>Тёмный слой поверх фона и стойки, под текстом.</span></label>
    <label class="rng"><b>Подложка за текстом <em id="scv"></em></b><input type="range" id="scr" min="0" max="80" step="5"><span>Мягкое радиальное затемнение только в центре, где текст; края остаются светлыми.</span></label></div>`;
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
    const i = e.target; const k = i.name; if (!OPTS[k]) return;
    if (OPTS[k].type === 'radio') S[k] = i.value; else i.checked ? S[k].add(i.value) : S[k].delete(i.value);
    apply(k === 'gl' ? 'gl' : k === 'm' ? 'all' : 'replay');
  });
  root.addEventListener('input', e => {
    if (e.target.id === 'dr') { S.d = +e.target.value; applyShade(); writeHash(); syncPanel(); }
    if (e.target.id === 'scr') { S.sc = +e.target.value; applyShade(); writeHash(); syncPanel(); }
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-preset]'); if (!b) return;
    const p = PRESETS[+b.dataset.preset][1];
    S.m = p.m; S.d = p.d ?? 0; S.sc = p.sc ?? 0; S.tx = p.tx; S.x = new Set(p.x); S.bg = new Set(p.bg); S.gl = p.gl;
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
function applyShade() { hero.style.setProperty('--shade', (S.d / 100).toFixed(2)); hero.style.setProperty('--scrim', (S.sc / 100).toFixed(2)); }
function syncPanel() {
  const dr = $('#dr'), sr = $('#scr');
  if (dr) { dr.value = S.d; $('#dv').textContent = S.d + '%'; sr.value = S.sc; $('#scv').textContent = S.sc + '%'; }
  for (const [key, g] of Object.entries(OPTS)) $$(`input[name="${key}"]`).forEach(i => { i.checked = g.type === 'radio' ? S[key] === i.value : S[key].has(i.value); });
  $$('[data-preset]').forEach(b => {
    const p = PRESETS[+b.dataset.preset][1];
    const same = p.m === S.m && (p.d ?? 0) === S.d && (p.sc ?? 0) === S.sc && p.tx === S.tx && p.gl === S.gl && eq(p.x, S.x) && eq(p.bg, S.bg);
    b.classList.toggle('on', same);
  });
}
const eq = (a, set) => a.length === set.size && a.every(v => set.has(v));
function toast(t) { let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; body.append(el); } el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 1800); }

/* ---------------- apply ---------------- */
function apply(what) {
  for (const g of ['bg', 'x']) for (const [v] of OPTS[g].items) body.classList.toggle(`${g === 'bg' ? 'b' : 'x'}-${v}`, S[g].has(v));
  body.classList.toggle('rm', S.sys.has('rm'));
  body.classList.toggle('m-styled', S.m === 'styled');
  writeHash(); syncPanel(); setRate(); applyShade();
  if (what === 'all' || what === 'gl') setGL(S.m === 'styled' ? 'off' : S.gl);
  if (what === 'all' || what === 'replay') replay();
  if (!S.x.has('mag')) $$('.mag').forEach(m => m.style.transform = '');
  if (!S.x.has('cpar')) { center.style.transform = ''; center.style.opacity = ''; }
  onScroll(); ensureDust();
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
  resetRack();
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
    if (mode === 'mask') anim(logo, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 900, delay: 80 });
    else fadeUp(logo, 100, 12, 700);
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
  rackIntro(rm);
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
  const rr = $('.rack--top').getBoundingClientRect();
  hero.style.setProperty('--rx', ((e.clientX - rr.left) / rr.width * 100).toFixed(2) + '%');
  hero.style.setProperty('--ry', ((e.clientY - rr.top) / rr.height * 100).toFixed(2) + '%');
  if (S.x.has('mag') && !S.sys.has('rm')) $$('.mag').forEach(m => {
    const b = m.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx / (b.width / 2 + 60), dy / (b.height / 2 + 60));
    m.style.transform = d < 1 ? `translate(${Math.max(-8, Math.min(8, dx * .14)).toFixed(1)}px,${Math.max(-6, Math.min(6, dy * .2)).toFixed(1)}px)` : '';
  });
});
hero.addEventListener('pointerleave', () => { ptr.inside = false; ptr.px = ptr.py = -999; $$('.mag').forEach(m => m.style.transform = ''); });

function onScroll() {
  const y = Math.max(0, scrollY), H = hero.offsetHeight;
  const rm = S.sys.has('rm');
  if (S.x.has('cpar') && !rm) { center.style.transform = `translate3d(0,${(-y * .28).toFixed(1)}px,0)`; center.style.opacity = Math.max(0, 1 - y / (H * .62)).toFixed(3); }
  else { center.style.transform = ''; center.style.opacity = ''; }
  $('.focus').style.setProperty('--fp', S.bg.has('fpull') && !rm ? Math.min(1, y / (H * .7)).toFixed(3) : 0);
}
/* layer parallax: background and rack move separately (pointer + scroll), smoothed every frame */
const lay = { x: 0, y: 0 };
(function layerLoop() {
  requestAnimationFrame(layerLoop);
  const on = S.bg.has('par') && !S.sys.has('rm') && S.m === 'layers';
  const tx = on && ptr.inside ? ptr.x * 2 - 1 : 0, ty = on && ptr.inside ? ptr.y * 2 - 1 : 0;
  lay.x += (tx - lay.x) * .06; lay.y += (ty - lay.y) * .06;
  const y = on ? Math.max(0, scrollY) : 0;
  hbg.style.transform = `translate3d(${(lay.x * 10).toFixed(2)}px,${(y * .45 + lay.y * 6).toFixed(2)}px,0)`;
  const rt = `translate3d(${(-lay.x * 16).toFixed(2)}px,${(y * .14 - lay.y * 8).toFixed(2)}px,0)`;
  $$('.rackbox').forEach(r => r.style.transform = rt);
})();
addEventListener('scroll', onScroll, { passive: true });

/* ---------------- rack overlays: LEDs, LCD ---------------- */
// coordinates in the 2556×800 rack image; row: 0 top server … 3 bottom
const ROW_Y = [.25, .45, .72, .93];
const rowOf = y => y < 260 ? 0 : y < 465 ? 1 : y < 690 ? 2 : 3;
function buildLeds() {
  const rings = [[660, 198], [720, 198], [835, 198], [900, 198], [955, 198], [1665, 192], [810, 451], [1155, 449], [1465, 443], [505, 545], [590, 545], [915, 542], [2050, 533], [675, 740], [1113, 738], [1558, 734]];
  const acts = [[1120, 440], [1460, 440], [630, 730], [1065, 725], [1510, 720]];
  const pwr = [[2200, 400], [2280, 480], [2450, 675]];
  const blue = [[470, 290], [350, 430], [275, 510], [110, 718]];
  const r = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
  const g = (x, y, inner) => `<g class="led-g led" data-row="${rowOf(y)}" style="--d:${r(1, 4)}s;--dl:-${r(0, 4)}s">${inner}</g>`;
  $('#leds').innerHTML = `<defs><filter id="lg" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
    rings.map(([x, y]) => g(x, y, `<ellipse class="led-ring2" cx="${x}" cy="${y}" rx="${y < 260 ? 6 : 10}" ry="${y < 260 ? 4 : 7}"/>`)).join('') +
    acts.map(([x, y]) => g(x, y, `<circle class="led-act" cx="${x}" cy="${y}" r="3"/>`)).join('') +
    pwr.map(([x, y]) => g(x, y, `<circle class="led-pwr" cx="${x}" cy="${y}" r="9"/>`)).join('') +
    blue.map(([x, y]) => g(x, y, `<rect class="led-blue" x="${x - 14}" y="${y - 3}" width="28" height="6" rx="3" transform="rotate(-24 ${x} ${y})"/>`)).join('') +
    g(1990, 162, `<rect class="led-cyan" x="1987" y="150" width="6" height="26" rx="3"/>`) +
    LCDS.map(l => `<rect class="lcd-glow" data-row="${rowOf(l[1])}" x="${l[0] - 6}" y="${l[1] - 4}" width="${l[2] + 12}" height="${l[3] + 8}" rx="3"/>`).join('');
}
const LCDS = [[1792, 348, 146, 19, 'rgb(62,64,68)'], [1832, 433, 160, 18, 'rgb(63,67,70)'], [1925, 626, 184, 19, 'rgb(14,18,27)']];
function buildLcd() {
  $('#lcd').innerHTML = LCDS.map(([x, y, w, h, c]) => `<rect class="lcd-cov" data-row="${rowOf(y)}" x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" style="transform:scaleX(0)"/>`).join('');
}

/* ---------------- rack intro ---------------- */
const SCAN_AT = 700, SCAN_DUR = 2600;
const scanHit = f => SCAN_AT + ((.93 - (1.5 - f) / 2) / .95) * SCAN_DUR;   // when the scan line crosses height f of the rack
function resetRack() {
  $$('.led-g').forEach(l => l.classList.remove('on', 'boot'));
  $('.mfx--scan').classList.remove('run');
}
function rackIntro(rm) {
  if (S.m !== 'layers') return;
  const racks = $$('.rack');
  if (rm) { $$('.led-g').forEach(l => l.classList.add('on')); return; }
  if (S.bg.has('rise')) racks.forEach(r => anim(r, [{ transform: 'translateY(12%) scale(1.03)', filter: 'brightness(.25)' }, { transform: 'none', filter: 'none' }], { duration: 1700, easing: 'cubic-bezier(.16,.8,.2,1)' }));
  if (S.bg.has('focus')) anim($('.focus-in'), [{ opacity: 1 }, { opacity: 0 }], { duration: 1500, delay: 150, easing: 'cubic-bezier(.4,0,.2,1)' });
  const scan = S.bg.has('scan');
  const rowAt = i => scan ? scanHit(ROW_Y[i]) : 600 + i * 280;
  if (scan) {
    const runScan = () => { const el = $('.mfx--scan'); el.classList.remove('run'); el.style.setProperty('--sd', SCAN_DUR + 'ms'); void el.offsetWidth; el.classList.add('run'); setRate(); };
    T(runScan, SCAN_AT);
    const again = () => { runScan(); T(again, 14000); };
    T(again, SCAN_AT + 14000);
  }
  $$('.led-g').forEach(l => T(() => { l.classList.add('on', 'boot'); setRate(); }, rowAt(+l.dataset.row) + Math.random() * 180));
  if (S.bg.has('lcd')) {
    $$('.lcd-cov').forEach(c => anim(c, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 1100, delay: rowAt(+c.dataset.row) + 250, easing: 'steps(16,end)' }));
    $$('.lcd-glow').forEach(g => anim(g, [{ opacity: 0 }, { opacity: .55, offset: .15 }, { opacity: 0 }], { duration: 1400, delay: rowAt(+g.dataset.row) + 200, fill: 'none' }));
  }
}

/* ---------------- dust behind the rack ---------------- */
const dust = $('#dust'), dctx = dust.getContext('2d');
let dustOn = false;
const motes = Array.from({ length: 120 }, () => ({ x: Math.random(), y: Math.random(), r: .5 + Math.random() * 1.8, s: .004 + Math.random() * .014, ph: Math.random() * 6.28, dx: (Math.random() - .5) * .01 }));
let dLast = performance.now();
function dustLoop(now) {
  if (!S.bg.has('dust') || S.m !== 'layers') { dustOn = false; return; }
  requestAnimationFrame(dustLoop);
  const dt = Math.min(.05, (now - dLast) / 1000) / slow(); dLast = now;
  const dpr = Math.min(devicePixelRatio, 2), w = dust.offsetWidth, h = dust.offsetHeight;
  if (dust.width !== (w * dpr | 0)) { dust.width = w * dpr; dust.height = h * dpr; }
  dctx.setTransform(dpr, 0, 0, dpr, 0, 0); dctx.clearRect(0, 0, w, h);
  const rm = S.sys.has('rm'), t = now / 1000;
  for (const m of motes) {
    if (!rm) { m.y -= m.s * dt; m.x += (m.dx + Math.sin(t * .5 + m.ph) * .006) * dt; }
    if (m.y < -.02) { m.y = 1.02; m.x = Math.random(); }
    // brighter in the backlight cone (upper middle)
    const cone = Math.exp(-((m.x - .5) ** 2) / .06) * Math.exp(-((m.y - .38) ** 2) / .08);
    const a = (.12 + cone * .75) * (.6 + .4 * Math.sin(t * 2 + m.ph));
    dctx.fillStyle = `rgba(255,${200 + cone * 40 | 0},240,${a.toFixed(3)})`;
    dctx.beginPath(); dctx.arc(m.x * w, m.y * h, m.r, 0, 6.283); dctx.fill();
  }
}
function ensureDust() { if (S.bg.has('dust') && S.m === 'layers' && !dustOn) { dustOn = true; requestAnimationFrame(dustLoop); } }

/* ---------------- WebGL switch ---------------- */
let glCur = null, glToken = 0;
async function setGL(mode) {
  const tok = ++glToken;
  if (glCur) { glCur.destroy(); glCur = null; }
  body.classList.remove('gl-photo', 'gl-replace');
  $('#glinfo').textContent = '';
  if (mode === 'off') return;
  const env = { hero, host: $('#glHost'), over: $('#glBehind'), ptr, slow, rm: () => S.sys.has('rm'), scroll: () => Math.max(0, scrollY) };
  try {
    $('#glinfo').textContent = 'загрузка…';
    const t0 = performance.now();
    let fx;
    if (mode === 'streams' || mode === 'vstreams') { if (mode === 'vstreams') env.over = $('#glFront'); const m = await import('./three-fx2.js'); if (tok !== glToken) return; fx = await m.create(mode, env); }
    else { const m = await import('./gl2.js'); if (tok !== glToken) return; fx = await m.create(mode, env); }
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
buildLeds(); buildLcd();
buildPanel();
document.fonts.ready.then(() => apply('all'));
