/* How to choose — interactive variants (Lisa 12-23). Visuals are placeholders: each says what should happen on click.
   Variants: 0 = current bento, A = Explorer (triggers left, stage right), B = Quiz (one question at a time), C = Hotspots (one server, clickable parts).
   Switch: #htc-0/a/b/c or the "Guide" pill (shown while the section is on screen). Answers are shared between variants and can be sent to the catalog filters. */
(function () {
  const h = React.createElement, N = window.NSL;
  const Q = [
    { k: 'size', icon: 'form', q: 'Size', ask: '1U or 2U?', opts: [
      { id: '1u', t: '1U', note: 'Most compute per rack unit. Up to 10 SFF drives, low-profile cards only.', f: { u: ['1U'] },
        vis: 'Rack view: a 1U chassis slides into an empty rack slot; a ruler on the side shows 44.5 mm. Neighbouring slots stay free (= density).' },
      { id: '2u', t: '2U', note: 'More drives, more PCIe slots, room for full-size GPUs, easier cooling.', f: { u: ['2U'] },
        vis: 'Same rack: the chassis grows to 2U (88.9 mm), drive bays and riser slots light up one by one to show what the extra height buys.' }
    ] },
    { k: 'gpu', icon: 'layers', q: 'GPU', ask: 'Do you need GPUs?', opts: [
      { id: 'no', t: 'No GPU', note: 'Virtualization, databases, file servers. Any model fits.', f: {},
        vis: 'Open chassis from above: riser slots stay empty; a hint shows they can take NICs or HBAs instead.' },
      { id: 'one', t: '1–2 GPUs', note: 'Inference, VDI, rendering. R760: up to 2 double-width GPUs in the rear risers.', f: { u: ['2U'] },
        vis: 'A full-size GPU card slides into the riser of a 2U chassis; airflow arrows switch on. In a 1U outline the same card does not fit (red outline).' },
      { id: 'many', t: '4+ GPUs', note: 'Training and heavy AI. R760xa: 4 double-width GPUs in two front cages.', f: { kind: ['GPU'] },
        vis: 'Four cards drop into a GPU chassis in sequence; a power meter fills up to show the PSU budget.' }
    ] },
    { k: 'drv', icon: 'storage', q: 'Drives', ask: 'How many drives, which type?', opts: [
      { id: 'sff', t: 'SFF 2.5"', note: 'SSDs and fast SAS, 8 to 24 bays. The common choice.', f: { drv: ['SFF'] },
        vis: 'Front panel bay map (DS DriveBays) fills bay by bay; a capacity counter ticks up (e.g. 24 × 3.84 TB = 92 TB).' },
      { id: 'lff', t: 'LFF 3.5"', note: 'Cheapest TB on large hard drives: backup, archive, CCTV.', f: { drv: ['LFF'] },
        vis: 'The bay map switches to 12 big LFF bays; the counter jumps to 12 × 20 TB = 240 TB, a $/TB tag appears.' },
      { id: 'nvme', t: 'NVMe', note: 'Lowest latency for databases and virtualization.', f: { drv: ['NVMe'] },
        vis: 'NVMe bays light up blue; a speed bar races a SATA bar (≈ 7 GB/s vs 0.5 GB/s).' }
    ] },
    { k: 'cpu', icon: 'cpu', q: 'CPU', ask: 'Intel or AMD?', opts: [
      { id: 'intel', t: 'Intel Xeon', note: 'Software tuned for Intel, per-core licensing, wide choice of models.', f: { cpu: ['Xeon Scalable'] },
        vis: 'Two chips side by side; Intel flips to the front. Bars for cores, memory channels and PCIe lanes animate to the Xeon values.' },
      { id: 'amd', t: 'AMD EPYC', note: 'Most cores and PCIe lanes per socket, good for dense virtualization.', f: { cpu: ['AMD EPYC'] },
        vis: 'EPYC flips to the front; the same bars grow longer (up to 96 cores, 128 lanes).' },
      { id: 'any', t: 'No preference', note: 'Pick by price and drive layout instead.', f: {},
        vis: 'Both chips stay side by side, bars show the two ranges overlapping.' }
    ] }
  ];
  const TEST = { u: (m, v) => m.u === v, kind: (m, v) => ({ GPU: 'gpu', Tower: 'tower', Blade: 'blade' })[v] === m.kind, drv: (m, v) => (m.drives || []).includes(v), cpu: (m, v) => m.cpu === v };
  const filterOf = (ans) => { const f = { gen: [], u: [], kind: [], drv: [], cpu: [] }; Q.forEach((q) => { const o = q.opts.find((x) => x.id === ans[q.k]); if (o) Object.keys(o.f).forEach((k) => { f[k] = f[k].concat(o.f[k]); }); }); return f; };
  const countOf = (f) => (window.NSL_MODELS || []).filter((m) => Object.keys(TEST).every((k) => !f[k].length || f[k].some((v) => TEST[k](m, v)))).length;
  const show = (ans) => { window.dispatchEvent(new CustomEvent('nsl-cat-filter', { detail: filterOf(ans) })); };
  const optOf = (q, ans) => q.opts.find((x) => x.id === ans[q.k]);

  // placeholder for a visual: what it is + what happens on click
  function Vis(p) {
    return h('div', { className: 'gx-vis' + (p.small ? ' gx-vis--sm' : ''), key: p.k },
      h('span', { className: 'gx-vis__tag' }, 'Visual · placeholder'),
      h('p', { className: 'gx-vis__t' }, p.text));
  }
  function Result(p) {
    const n = countOf(filterOf(p.ans)), any = Object.keys(p.ans).length;
    return h('div', { className: 'gx-res' },
      h('div', { className: 'gx-res__l' }, h('b', null, n), ' ', n === 1 ? 'model matches' : 'models match', any ? '' : ' (no answers yet)'),
      h('div', { className: 'gx-res__a' },
        any ? h('button', { type: 'button', className: 'gx-reset', onClick: p.reset }, 'Reset') : null,
        h(N.Button, { variant: 'primary-subtle', size: 'md', onClick: () => show(p.ans) }, 'Show ' + n + ' models')));
  }
  function Seg(p) {
    return h('div', { className: 'nsl-bgroup gx-seg', role: 'radiogroup', 'aria-label': p.q.ask },
      // with no answer yet, the option whose text the panel shows is lit too (shown, Lisa 12-25), so the switch matches the content
      p.q.opts.map((o) => { const on = p.ans[p.q.k] ? p.ans[p.q.k] === o.id : p.shown === o.id;
        return h('button', { key: o.id, type: 'button', role: 'radio', 'aria-checked': on, className: 'nsl-bgroup__item' + (on ? ' is-active' : ''), onClick: () => p.set(p.q.k, o.id) }, o.t); }));
  }

  /* A · Explorer: 4 triggers as a vertical list on the left (question + picked answer), the stage on the right shows the visual for the picked answer */
  function A(p) {
    const [cur, setCur] = React.useState('size');
    const q = Q.find((x) => x.k === cur), o = optOf(q, p.ans) || q.opts[0];
    return h('div', { className: 'gx gx--a' },
      h('div', { className: 'gx-a__side' },
        h('h2', { className: 'heading-2xl gx-h' }, 'How to choose a Dell PowerEdge server'),
        h('p', { className: 'gx-lead' }, 'Four questions narrow 68 models down to a few. Click a question to see what each answer means.'),
        h('ol', { className: 'gx-trig' }, Q.map((x, i) => {
          const a = optOf(x, p.ans);
          return h('li', { key: x.k }, h('button', { type: 'button', className: 'gx-trig__b' + (cur === x.k ? ' is-on' : ''), 'aria-pressed': cur === x.k, onClick: () => setCur(x.k) },
            h('span', { className: 'gx-trig__n' }, '0' + (i + 1)),
            h('span', { className: 'gx-trig__q' }, h('b', null, x.ask), h('small', null, a ? a.t : 'Not chosen')),
            h(N.Icon, { name: 'chevron-right', size: 16 })));
        }))),
      h('div', { className: 'gx-a__stage' },
        h('div', { className: 'gx-a__top' }, h('span', { className: 'gx-k' }, q.q), h(Seg, { q, ans: p.ans, set: p.set })),
        h(Vis, { k: q.k + o.id, text: o.vis }),
        h('div', { className: 'gx-a__note' }, h('h3', { className: 'heading-sm' }, o.t), h('p', null, o.note)),
        h(Result, p)));
  }

  /* B · Quiz: one question at a time, answer cards with a small visual each; after the 4th, a summary with matches */
  function B(p) {
    const [step, setStep] = React.useState(0);
    const done = step >= Q.length, q = Q[Math.min(step, Q.length - 1)];
    const pick = (id) => { p.set(q.k, id); setTimeout(() => setStep(step + 1), 280); };
    return h('div', { className: 'gx gx--b' },
      h('div', { className: 'gx-b__head' },
        h('h2', { className: 'heading-2xl gx-h' }, 'How to choose a Dell PowerEdge server'),
        h('ol', { className: 'gx-steps' }, Q.map((x, i) => h('li', { key: x.k }, h('button', { type: 'button', className: 'gx-steps__b' + (i === step ? ' is-on' : '') + (p.ans[x.k] ? ' is-done' : ''), onClick: () => setStep(i) },
          h('span', null, i + 1), x.q))).concat([h('li', { key: 'r' }, h('button', { type: 'button', className: 'gx-steps__b' + (done ? ' is-on' : ''), onClick: () => setStep(Q.length) }, h('span', null, '✓'), 'Result'))]))),
      done
        ? h('div', { className: 'gx-b__sum', key: 'sum' },
            h(Vis, { k: 'sum', text: 'Summary animation: the four picked answers fly into one server silhouette that assembles (size → GPU → drives → CPU), then the matching model photos fan out below it.' }),
            h('div', { className: 'gx-b__chips' }, Q.map((x) => { const a = optOf(x, p.ans); return h('span', { key: x.k, className: 'gx-chip' }, h('small', null, x.q), a ? a.t : '—'); })),
            h(Result, Object.assign({}, p, { reset: () => { p.reset(); setStep(0); } })))
        : h('div', { className: 'gx-b__q', key: q.k },
            h('h3', { className: 'heading-lg gx-b__ask' }, q.ask),
            h('div', { className: 'gx-b__cards' }, q.opts.map((o) => h('button', { key: o.id, type: 'button', className: 'gx-card' + (p.ans[q.k] === o.id ? ' is-on' : ''), onClick: () => pick(o.id) },
              h(Vis, { k: o.id, small: true, text: o.vis }),
              h('b', { className: 'gx-card__t' }, o.t), h('span', { className: 'gx-card__n' }, o.note)))),
            h('div', { className: 'gx-b__foot' }, h('button', { type: 'button', className: 'gx-reset', onClick: () => setStep(step + 1) }, 'Skip this question'), h('span', { className: 'gx-b__cnt' }, countOf(filterOf(p.ans)) + ' models so far'))));
  }

  /* ---------- C visuals (Lisa 12-23: C liked, real visuals per parameter). Pure SVG + CSS animation, restarted by key on every answer change. ---------- */
  const COL = { face: 'var(--bay-face,#2b3240)', ear: 'var(--bay-ear,#3a4252)', blank: 'var(--bay-blank,#454d5c)', sas: 'var(--bay-sas,#8e98aa)', nvme: 'var(--bay-nvme,#4f9be8)', lff: 'var(--bay-lff,#a6aebd)', line: 'var(--border-strong)', mute: 'var(--neutral-300,#cfd4dc)', ink: 'var(--text-primary)', sub: 'var(--text-secondary)', brand: 'var(--brand-default)', bad: 'var(--status-error,#d92d20)' };
  const T = (x, y, s, o) => h('text', Object.assign({ x, y, className: 'gv-t' }, o), s);
  function useCount(to, ms) {
    const [v, setV] = React.useState(0);
    React.useEffect(() => { let raf, t0; const step = (t) => { t0 = t0 || t; const k = Math.min(1, (t - t0) / (ms || 900)); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf); }, [to]);
    return v;
  }
  /* Size: rack front with 6 U; 1U / 2U slides in from the right with a height ruler; Tower: rack fades, a tower rises next to it */
  function SizeViz(p) {
    const U = 26, x0 = 70, w = 200, y0 = 22, n = 6, tower = p.o === 'tower', u = p.o === '2u' ? 2 : 1, top = y0 + 2 * U;
    const bays = (k, y, hh) => Array.from({ length: k }, (_, i) => h('rect', { key: i, x: x0 + 22 + i * ((w - 44) / k), y: y + 4, width: (w - 44) / k - 1.5, height: hh - 8, rx: 1, fill: COL.sas }));
    return h('svg', { viewBox: '0 0 340 210', className: 'gv' },
      h('g', { className: tower ? 'gv-fade' : '' },
        h('rect', { x: x0 - 10, y: y0 - 8, width: w + 20, height: n * U + 16, rx: 4, fill: 'none', stroke: COL.line }),
        Array.from({ length: n + 1 }, (_, i) => h('line', { key: i, x1: x0 - 10, x2: x0 - 4, y1: y0 + i * U, y2: y0 + i * U, stroke: COL.line })),
        Array.from({ length: n }, (_, i) => T(x0 - 26, y0 + i * U + 17, (n - i) + 'U', { className: 'gv-t gv-t--xs' })),
        !tower && h('g', { className: 'gv-slide' },
          h('rect', { x: x0, y: top, width: w, height: u * U, rx: 3, fill: COL.face }),
          h('rect', { x: x0 + 3, y: top + 3, width: 14, height: u * U - 6, rx: 2, fill: COL.ear }), h('rect', { x: x0 + w - 17, y: top + 3, width: 14, height: u * U - 6, rx: 2, fill: COL.ear }),
          bays(u === 2 ? 12 : 10, top, u * U)),
        !tower && h('g', { className: 'gv-ruler' },
          h('line', { x1: x0 + w + 22, x2: x0 + w + 22, y1: top, y2: top + u * U, stroke: COL.brand, strokeWidth: 2 }),
          h('line', { x1: x0 + w + 16, x2: x0 + w + 28, y1: top, y2: top, stroke: COL.brand, strokeWidth: 2 }), h('line', { x1: x0 + w + 16, x2: x0 + w + 28, y1: top + u * U, y2: top + u * U, stroke: COL.brand, strokeWidth: 2 }),
          T(x0 + w + 32, top + u * U / 2 + 5, u === 2 ? '88.9 mm' : '44.5 mm', { className: 'gv-t gv-t--b' }))),
      tower && h('g', { className: 'gv-rise' },
        h('rect', { x: 236, y: 46, width: 62, height: 140, rx: 6, fill: COL.face }),
        h('rect', { x: 244, y: 58, width: 46, height: 40, rx: 2, fill: COL.ear }),
        [0, 1, 2, 3].map((i) => h('rect', { key: i, x: 246, y: 108 + i * 14, width: 42, height: 10, rx: 1, fill: COL.lff })),
        h('line', { x1: 200, x2: 330, y1: 186, y2: 186, stroke: COL.line }),
        T(204, 202, 'Desk or floor, no rack', { className: 'gv-t gv-t--xs' })),
      T(x0 - 10, 204, tower ? 'Tower' : (u === 2 ? '2U = more bays, slots, cooling' : '1U = most servers per rack'), { className: 'gv-t gv-t--s' }));
  }
  /* GPU: side cross-section. no: 2U, empty risers (dashed: NIC / HBA). one: 2 full-height cards drop into a 2U, airflow runs; a 1U ghost with a red card that does not fit. many: GPU chassis, 4 cards in sequence + power meter */
  function GpuViz(p) {
    const card = (x, y, hh, i, bad) => h('g', { key: x, className: bad ? '' : 'gv-drop', style: { animationDelay: (i || 0) * 140 + 'ms' } },
      h('rect', { x, y, width: 14, height: hh, rx: 2, fill: bad ? 'none' : COL.brand, stroke: bad ? COL.bad : 'none', strokeWidth: 2, strokeDasharray: bad ? '4 3' : null }),
      !bad && h('rect', { x: x + 3, y: y + 6, width: 8, height: hh - 12, rx: 1, fill: 'rgba(255,255,255,.35)' }));
    const air = (y) => h('path', { d: 'M30 ' + y + ' H300', stroke: COL.nvme, strokeWidth: 2, strokeDasharray: '6 8', className: 'gv-air', fill: 'none', markerEnd: 'url(#gv-arr)' });
    const defs = h('defs', null, h('marker', { id: 'gv-arr', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, h('path', { d: 'M0 0L10 5L0 10z', fill: COL.nvme })));
    if (p.o === 'many') return h('svg', { viewBox: '0 0 340 210', className: 'gv' }, defs,
      h('rect', { x: 40, y: 20, width: 200, height: 150, rx: 6, fill: 'none', stroke: COL.ink, strokeWidth: 2 }),
      T(46, 186, 'R760xa · 2U GPU chassis', { className: 'gv-t gv-t--xs' }),
      [0, 1, 2, 3].map((i) => card(70 + i * 40, 40, 112, i)),
      h('rect', { x: 270, y: 20, width: 24, height: 150, rx: 4, fill: 'none', stroke: COL.line }),
      h('rect', { x: 272, y: 22, width: 20, height: 146, rx: 3, fill: COL.brand, className: 'gv-meter' }),
      T(258, 186, 'PSU load', { className: 'gv-t gv-t--xs' }), T(40, 204, '4 double-width or 8 single-width GPUs', { className: 'gv-t gv-t--s' }));
    // 2U and 1U seen from the rear: full-height GPUs lie flat in the risers (parallel to the board, Lisa 12-23); a double-wide card is taller than 1U
    const has = p.o === 'one';
    const flat = (x, y, w, hh, i, bad) => h('g', { key: x + '-' + y, className: bad ? '' : 'gv-drop', style: { animationDelay: (i || 0) * 140 + 'ms' } },
      h('rect', { x, y, width: w, height: hh, rx: 3, fill: bad ? 'none' : COL.brand, stroke: bad ? COL.bad : 'none', strokeWidth: 2, strokeDasharray: bad ? '4 3' : null }),
      !bad && h('rect', { x: x + 6, y: y + 6, width: w - 12, height: 4, rx: 2, fill: 'rgba(255,255,255,.35)' }),
      !bad && h('rect', { x: x + 6, y: y + hh - 9, width: w - 12, height: 3, rx: 1.5, fill: 'rgba(255,255,255,.25)' }));
    const riser = (x) => h('rect', { key: 'r' + x, x, y: 40, width: 6, height: 92, rx: 2, fill: COL.ink, opacity: .75 });
    return h('svg', { viewBox: '0 0 340 210', className: 'gv' }, defs,
      h('rect', { x: 30, y: 30, width: 190, height: 112, rx: 6, fill: 'none', stroke: COL.ink, strokeWidth: 2 }), T(34, 156, '2U', { className: 'gv-t gv-t--b' }),
      riser(40), riser(126),
      has ? [flat(48, 60, 72, 50, 0), flat(134, 60, 72, 50, 1)] : [48, 134].map((x) => h('rect', { key: x, x, y: 60, width: 72, height: 50, rx: 3, fill: 'none', stroke: COL.line, strokeDasharray: '4 3' })),
      !has && T(48, 24, 'Free riser slots: NIC, HBA, RAID', { className: 'gv-t gv-t--xs' }),
      has && T(48, 24, 'Riser: card lies flat, double-wide', { className: 'gv-t gv-t--xs' }),
      h('rect', { x: 244, y: 86, width: 76, height: 56, rx: 5, fill: 'none', stroke: COL.ink, strokeWidth: 2, opacity: .5 }), T(248, 156, '1U', { className: 'gv-t gv-t--b' }),
      has ? flat(252, 70, 60, 50, 0, true) : null,
      has && T(236, 60, 'Too tall for 1U', { className: 'gv-t gv-t--xs gv-t--bad' }),
      T(30, 204, has ? 'Full-height GPU needs 2U' : 'No GPU: any model, 1U or 2U', { className: 'gv-t gv-t--s' }));
  }
  /* Drives: front panel fills bay by bay; capacity counter. SFF 24 × 3.84 TB, LFF 12 × 20 TB, NVMe 24 blue + speed bars */
  function DrvViz(p) {
    const lff = p.o === 'lff', nv = p.o === 'nvme', n = lff ? 12 : 24, per = lff ? 20 : 3.84;
    const tb = useCount(Math.round(n * per), 1100);
    const W = 300, x0 = 20 + 18, iw = W - 36;
    const bays = lff
      ? Array.from({ length: 12 }, (_, i) => { const r = Math.floor(i / 4), c = i % 4, cw = (iw - 9) / 4; return h('rect', { key: 'l' + i, x: x0 + c * (cw + 3), y: 28 + r * 17, width: cw, height: 15, rx: 2, fill: COL.lff, className: 'gv-bay', style: { animationDelay: i * 60 + 'ms' } }); })
      // SFF <-> NVMe: same 24 bays recolour one by one (Lisa 12-23): NVMe runs left to right, SFF right to left
      : Array.from({ length: 24 }, (_, i) => { const sw = (iw - 23 * 1.5) / 24; return h('rect', { key: 's' + i, x: x0 + i * (sw + 1.5), y: 28, width: sw, height: 50, rx: 1, fill: nv ? COL.nvme : COL.sas, className: 'gv-bay gv-bay--rc', style: { animationDelay: i * 35 + 'ms', transitionDelay: (nv ? i : 23 - i) * 40 + 'ms' } }); });
    const svg = h('svg', { viewBox: '0 0 340 182', className: 'gv' }, // the face keeps a real 2U ratio (482 × 88 mm), ~64 px tall (Lisa 12-26: it read much taller than 2U)
      h('rect', { x: 20, y: 24, width: W, height: 58, rx: 4, fill: COL.face }),
      h('rect', { x: 23, y: 28, width: 12, height: 50, rx: 2, fill: COL.ear }), h('rect', { x: 20 + W - 15, y: 28, width: 12, height: 50, rx: 2, fill: COL.ear }),
      bays,
      T(20, 112, n + (lff ? ' × 3.5" LFF' : nv ? ' × NVMe' : ' × 2.5" SFF'), { className: 'gv-t gv-t--s' }),
      T(320, 112, tb + ' TB', { className: 'gv-t gv-t--big', textAnchor: 'end' }),
      nv ? h('g', null,
        T(20, 142, 'NVMe', { className: 'gv-t gv-t--xs' }), h('rect', { x: 64, y: 133, width: 256, height: 10, rx: 5, fill: COL.nvme, className: 'gv-bar' }), T(320, 158, '≈ 7 GB/s', { className: 'gv-t gv-t--xs', textAnchor: 'end' }),
        T(20, 172, 'SATA', { className: 'gv-t gv-t--xs' }), h('rect', { x: 64, y: 163, width: 20, height: 10, rx: 5, fill: COL.mute, className: 'gv-bar' }), T(92, 172, '0.55 GB/s', { className: 'gv-t gv-t--xs' }))
      : T(20, 146, lff ? 'Lowest cost per TB: backup, archive, CCTV' : 'SSD or SAS: the common choice', { className: 'gv-t gv-t--xs' }));
    // real drive photo: 2.5" vs 3.5" caddy side by side, the picked size gets a brand frame (NVMe = 2.5")
    const big = p.o === 'lff';
    return h('div', { className: 'gv-drv' }, svg,
      h('div', { className: 'gv-dsz' }, h('img', { src: 'assets/htc-drives-sff-lff.webp', alt: '2.5-inch and 3.5-inch drives in Dell caddies', loading: 'lazy' }),
        h('span', { className: 'gv-dsz__f gv-dsz__f--s' + (big ? '' : ' is-on') }, h('em', null, '2.5" · 70 × 100 mm')),
        h('span', { className: 'gv-dsz__f gv-dsz__f--l' + (big ? ' is-on' : '') }, h('em', null, '3.5" · 102 × 147 mm'))));
  }
  /* CPU: two chips, the picked one comes forward; bars per socket (current gens): cores, PCIe lanes, memory channels */
  const CPU_SPEC = [['Cores', 64, 96], ['PCIe lanes', 80, 128], ['Memory ch.', 8, 12]];
  function CpuViz(p) {
    const pick = p.o === 'intel' ? 0 : p.o === 'amd' ? 1 : -1;
    // real chip photos (same files as the old bento card): Intel Xeon 6, AMD EPYC
    const chip = (x, i, src, w, hh) => h('g', { className: 'gv-chip' + (pick === i ? ' is-on' : pick === -1 ? '' : ' is-off'), style: { transformOrigin: (x + w / 2) + 'px 50px' } },
      h('image', { href: src, x, y: 50 - hh / 2, width: w, height: hh, preserveAspectRatio: 'xMidYMid meet' }));
    return h('svg', { viewBox: '0 0 340 210', className: 'gv' },
      chip(62, 0, 'assets/htc-cpu-intel.webp', 86, 96), chip(186, 1, 'assets/htc-cpu-amd.webp', 116, 90),
      CPU_SPEC.map((s, i) => { const y = 118 + i * 30, max = s[2], wI = 150 * s[1] / max, wA = 150 * s[2] / max;
        return h('g', { key: s[0] },
          T(20, y + 9, s[0], { className: 'gv-t gv-t--xs' }),
          h('rect', { x: 110, y, width: wI, height: 8, rx: 4, fill: pick === 1 ? COL.mute : COL.ink, className: 'gv-bar' }),
          h('rect', { x: 110, y: y + 11, width: wA, height: 8, rx: 4, fill: pick === 0 ? COL.mute : COL.brand, className: 'gv-bar', style: { animationDelay: '120ms' } }),
          T(266, y + 8, s[1] + ' / ' + s[2], { className: 'gv-t gv-t--xs' })); }),
      T(110, 208, 'Xeon (dark) vs EPYC (pink), per socket', { className: 'gv-t gv-t--xs' }));
  }
  const VIZ = { size: SizeViz, gpu: GpuViz, drv: DrvViz, cpu: CpuViz };

  /* Main picture: open 2U server from above (rear at the top, front bays at the bottom). Parts dim except the chosen one, the view zooms to it. */
  const ZOOM = { size: [0, 190, 560, 392], gpu: [40, 10, 560, 392], drv: [200, 170, 560, 392], cpu: [120, 110, 560, 392] };
  const camOf = (cur) => { const z = ZOOM[cur], s = Math.min(1.4, 800 / z[2], 560 / z[3]); return { s, tx: -z[0] * s + (800 - z[2] * s) / 2, ty: -z[1] * s + (560 - z[3] * s) / 2 }; };
  const SPOT_XY = { size: [40, 475], gpu: [420, 124], drv: [420, 475], cpu: [400, 300] };
  const spotPos = (k, c) => { const x = (SPOT_XY[k][0] * c.s + c.tx) / 8, y = (SPOT_XY[k][1] * c.s + c.ty) / 5.6, ok = x > 3 && x < 97 && y > 4 && y < 96; return ok ? [x, y] : null; };
  function ServerMap(p) {
    const { s, tx, ty } = camOf(p.cur);
    const part = (k, kids) => h('g', { className: 'gm-part' + (p.cur === k ? ' is-on' : '') }, kids);
    const dimm = (x, y) => Array.from({ length: 8 }, (_, i) => h('rect', { key: x + '-' + i, x: x + i * 9, y, width: 5, height: 92, rx: 1, fill: COL.sas }));
    return h('svg', { viewBox: '0 0 800 560', className: 'gm', role: 'img', 'aria-label': 'Open 2U server seen from above' },
      h('g', { className: 'gm-cam', style: { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')' } },
        h('rect', { x: 60, y: 40, width: 680, height: 480, rx: 10, fill: 'var(--bg-default)', stroke: COL.ink, strokeWidth: 3 }),
        // rear: PSUs + IO
        h('g', { className: 'gm-part' }, h('rect', { x: 600, y: 52, width: 128, height: 44, rx: 4, fill: COL.blank }), h('rect', { x: 600, y: 102, width: 128, height: 44, rx: 4, fill: COL.blank }), T(610, 80, 'PSU 1', { className: 'gv-t gv-t--inv' }), T(610, 130, 'PSU 2', { className: 'gv-t gv-t--inv' })),
        // risers + GPU
        part('gpu', [h('rect', { key: 'r1', x: 90, y: 56, width: 220, height: 36, rx: 4, fill: 'none', stroke: COL.line, strokeDasharray: '5 4' }), h('rect', { key: 'r2', x: 330, y: 56, width: 220, height: 36, rx: 4, fill: 'none', stroke: COL.line, strokeDasharray: '5 4' }),
          h('rect', { key: 'g', x: 90, y: 104, width: 300, height: 40, rx: 5, fill: COL.brand }), T(100, 129, 'GPU · full height, full length', { key: 't', className: 'gv-t gv-t--inv' }), T(96, 80, 'Riser 1', { key: 't1', className: 'gv-t gv-t--xs' }), T(336, 80, 'Riser 2', { key: 't2', className: 'gv-t gv-t--xs' })]),
        // CPUs + DIMMs
        part('cpu', [dimm(150, 200), dimm(300, 200), dimm(430, 200), dimm(580, 200),
          h('rect', { key: 'c1', x: 230, y: 206, width: 64, height: 80, rx: 6, fill: COL.ink }), h('rect', { key: 'c2', x: 512, y: 206, width: 64, height: 80, rx: 6, fill: COL.ink }),
          T(240, 252, 'CPU 1', { key: 'tc1', className: 'gv-t gv-t--inv' }), T(522, 252, 'CPU 2', { key: 'tc2', className: 'gv-t gv-t--inv' })]),
        // fans
        h('g', { className: 'gm-part' }, Array.from({ length: 6 }, (_, i) => h('circle', { key: i, cx: 130 + i * 108, cy: 360, r: 28, fill: 'none', stroke: COL.line, strokeWidth: 2 })), T(96, 408, 'Fans', { className: 'gv-t gv-t--xs' })),
        // front: drive bays + chassis height
        part('drv', [h('rect', { key: 'f', x: 72, y: 440, width: 656, height: 70, rx: 4, fill: COL.face }),
          Array.from({ length: 24 }, (_, i) => h('rect', { key: i, x: 96 + i * 25.6, y: 448, width: 22, height: 54, rx: 1.5, fill: i >= 16 ? COL.nvme : COL.sas }))]),
        part('size', [h('line', { key: 'l', x1: 40, x2: 40, y1: 440, y2: 510, stroke: COL.brand, strokeWidth: 3 }), h('line', { key: 'a', x1: 32, x2: 48, y1: 440, y2: 440, stroke: COL.brand, strokeWidth: 3 }), h('line', { key: 'b', x1: 32, x2: 48, y1: 510, y2: 510, stroke: COL.brand, strokeWidth: 3 }),
          T(50, 536, 'Front · 2U = 88.9 mm', { key: 't', className: 'gv-t gv-t--b' })])));
  }

  /* 3D view host (guide3d.js, module): mounts once, focus follows the picked part; null = fallback to the flat map */
  const G3D_SRC = (document.querySelector('script[src*="guide.js"]') || {}).src ? document.querySelector('script[src*="guide.js"]').src.replace('guide.js', 'guide3d.js') : 'guide3d.js';
  function Server3D(p) {
    const ref = React.useRef(null), api = React.useRef(null);
    const [failed, setFailed] = React.useState(false);
    React.useEffect(() => {
      const go = () => { if (api.current || !ref.current) return; api.current = window.NSL3D.mount(ref.current); if (!api.current) setFailed(true); else { const q = last.current; api.current.focus(q.cur, q.sel, q.drv, q.gpu); api.current.rotate(!!q.rot); } };
      // lazy: WebGL and the model files (about 5 MB) start only when the section comes near the viewport
      let near = false, io = null;
      // three.js + guide3d.js load only when a 3D view is about to show (E with stills never loads them)
      const start = () => { if (window.NSL3D) return go(); addEventListener('nsl3d-ready', go, { once: true });
        if (!document.querySelector('script[data-g3d]')) { const sc = document.createElement('script'); sc.type = 'module'; sc.src = G3D_SRC; sc.dataset.g3d = '1'; document.head.appendChild(sc); } };
      if ('IntersectionObserver' in window && ref.current) { io = new IntersectionObserver((e) => { if (!near && e.some((x) => x.isIntersecting)) { near = true; io.disconnect(); start(); } }, { rootMargin: '600px 0px' }); io.observe(ref.current); } else start();
      return () => { if (io) io.disconnect(); removeEventListener('nsl3d-ready', go); if (api.current) api.current.destroy(); api.current = null; };
    }, []);
    const last = React.useRef(p); last.current = p;
    React.useEffect(() => { if (api.current) api.current.focus(p.cur, p.sel, p.drv, p.gpu); }, [p.cur, p.sel, p.drv, p.gpu]);
    React.useEffect(() => { if (api.current) api.current.rotate(!!p.rot); }, [p.rot]);
    return failed ? h(ServerMap, { cur: p.cur }) : h('div', { className: 'gx3', 'data-rot': p.rot ? '1' : '0', 'data-view': p.view || null, ref }, h('span', { className: 'gx3__hint' }, 'Drag to turn'),
      // D: a still of the opening shot (1U over 2U with rulers) holds the place until both models are in (Lisa 12-26)
      p.view === 'd' && h('img', { className: 'gx3__ph', src: 'assets/htc-d-size.webp', alt: '', 'aria-hidden': true, decoding: 'async' }));
  }

  /* C · Hotspots: one big server picture with 4 numbered points (chassis height, GPU riser, drive bays, CPU socket); a click zooms to that part and opens the panel */
  const SPOTS = { size: [5, 86], gpu: [30, 22], drv: [56, 84], cpu: [44, 44] };
  function C(p) {
    const [cur, setCur] = React.useState('size');
    const q = Q.find((x) => x.k === cur), o = optOf(q, p.ans) || q.opts[0];
    return h('div', { className: 'gx gx--c' },
      h('div', { className: 'gx-c__head' }, h('h2', { className: 'heading-2xl gx-h' }, 'How to choose a Dell PowerEdge server'),
        h('p', { className: 'gx-lead' }, 'Click a part of the server to see what to look at.')),
      h('div', { className: 'gx-c__body' },
        h('div', { className: 'gx-c__pic' + (p.dim === '2d' ? '' : ' gx-c__pic--3d'), 'data-zoom': cur },
          // part switch, top-left of the scene, no numbers (Lisa 12-23: "1 Size" read like 1U)
          h('div', { className: 'gx-c__tabs nsl-bgroup', role: 'group', 'aria-label': 'Parts' }, Q.map((x) => h('button', { key: x.k, type: 'button', className: 'nsl-bgroup__item' + (cur === x.k ? ' is-active' : ''), 'aria-pressed': cur === x.k, onClick: () => setCur(x.k) }, x.q))),
          p.dim === '2d' ? h(ServerMap, { cur }) : h(Server3D, { cur, sel: p.ans.size, drv: p.ans.drv, gpu: p.ans.gpu, cpu: p.ans.cpu, rot: p.rot }),
          Q.map((x, i) => { const d3 = p.dim !== '2d', sp = d3 ? null : spotPos(x.k, camOf(cur)); return h('button', { key: x.k + (d3 ? '3' : '2'), 'data-k': d3 ? x.k : undefined, type: 'button', tabIndex: d3 || sp ? 0 : -1, className: 'gx-spot' + (cur === x.k ? ' is-on' : '') + (d3 || sp ? '' : ' is-out'), style: sp ? { left: sp[0] + '%', top: sp[1] + '%' } : null, 'aria-label': x.ask, onClick: () => setCur(x.k) },
            h('span', null), h('em', null, x.q)); })),
        h('div', { className: 'gx-c__panel', key: cur },
          h('span', { className: 'gx-k' }, q.q), h('h3', { className: 'heading-md' }, q.ask),
          h(Seg, { q, ans: p.ans, set: p.set, shown: o.id }),
          h('p', { className: 'gx-c__note' }, h('b', null, o.t + '. '), o.note),
          h('div', { className: 'gx-c__viz', key: q.k + o.id }, h(VIZ[q.k], { o: o.id })),
          h(Result, p))));
  }


  /* D · Scroll story (Lisa 12-23): sticky title, text on the left scrolls step by step (Size → Drives → CPU → GPU), the 3D server on the right
     stays pinned and changes with the step. No rotation, no hotspots. Each step keeps its answer buttons; the last one ends with the result. */
  const D_TXT = { // copy is Claude's draft; GPU figures checked against the Dell R760 / R760xa service manuals (12-25), CPU and rack figures still to check with sales
    size: { lead: 'Rack servers are measured in units: 1U is 44.45 mm (1.75 in) of height. Every model here is 19 inches wide and slides into a standard rack on rails, so the real question is how many units it takes.',
      pts: [['1U · 44.5 mm', 'Web, VDI and virtualization nodes where rack space costs money. Colocation is billed per U, so a 1U server rents half the space of a 2U.'], ['2U · 88.9 mm', 'Room for up to 24 drives, more PCIe slots and GPUs, and bigger, quieter fans. Storage, databases and anything that may grow.']],
      facts: [['42U', 'full rack: 42 × 1U or 21 × 2U servers'], ['22U', 'half rack or office cabinet: 22 × 1U or 11 × 2U'], ['482.6 mm', 'the 19-inch rack width every Dell rack model fits'], ['1000 mm+', 'rack depth to plan for: the servers are 0.7–0.8 m deep, plus cables']] },
    drv: { lead: 'The front of the server is the drive cage. Pick the bay type first: it sets how much you can store and how fast you can reach it.',
      pts: [], viz: true },
    cpu: { lead: 'Under the heatsinks sit one or two processors. Both families run the same software; they differ in cores, memory channels and licensing.',
      pts: [['Intel Xeon', 'Friendly to per-core licensing, the widest choice of models and generations, software often tuned for Intel.'], ['AMD EPYC', 'More cores, memory channels and PCIe lanes per socket: dense virtualization and fewer servers for the same load.']],
      facts: [['64 cores', 'top Intel Xeon per socket (5th Gen)'], ['96 cores', 'top AMD EPYC 9004 per socket'], ['8 vs 12', 'DDR5 memory channels per socket, Intel vs AMD'], ['2 sockets', 'in most 1U and 2U models; AMD also has 1-socket R6615 / R7615']] },
    gpu: { lead: 'In the R760 the GPUs go into risers 1 and 4 at the back and lie flat, parallel to the board. They need the GPU kit: L-shaped heatsinks, an air shroud and high-performance fans. Heavy AI training needs a GPU-optimized chassis.',
      pts: [['No GPU', 'Most workloads: file, web, databases, virtualization. Any model fits.'], ['1–2 GPUs', 'Inference, VDI and rendering: the R760 takes 2 double-width or 6 single-width cards.'], ['4+ GPUs', 'Training and heavy AI: the R760xa holds 4 double-width or 8 single-width GPUs in two front cages; the XE9680 takes eight.']],
      facts: [['2 × DW', 'R760: risers 1 and 4, slots 2 and 7'], ['6 × SW', 'single-width cards in an R760'], ['4 × DW', 'R760xa front cages, or 8 single-width'], ['2.5" only', 'R760 with GPUs: no 3.5" drives, no rear drives']], seg: true }
  };
  // model names in the D copy link to their model pages (Lisa 12-25), same URLs as the catalog cards
  const MODEL_RX = /\b(XE9680|R760xa|R760|R660|R6615|R7615)\b/g;
  const lk = (s) => s.split(MODEL_RX).map((x, i) => i % 2 ? h('a', { key: i, className: 'gx-d__m', href: 'model.html?m=' + x.toLowerCase() }, x) : x);
  const D_ORDER = ['size', 'drv', 'cpu', 'gpu'];
  /* E = D with still frames instead of live 3D (Lisa 12-29, for comparison): 8 shots taken from the same 3D scene, desktop and phone
     framings (assets/htc-d/<key>[-m].webp, ~0.5 MB + ~0.25 MB, lazy), stacked and cross-faded. No three.js, no GLB. */
  const STILLS = ['size', 'drv-sff', 'drv-lff', 'drv-nvme', 'cpu', 'gpu-one', 'gpu-no', 'gpu-many'];
  const stillKey = (cur, ans) => cur === 'drv' ? 'drv-' + (ans.drv || 'sff').toLowerCase() : cur === 'gpu' ? 'gpu-' + (ans.gpu || 'one') : cur;
  function Stills(p) {
    const k = stillKey(p.cur, p.ans);
    return h('div', { className: 'gx-st' }, STILLS.map((n) => h('picture', { key: n, className: 'gx-st__f' + (n === k ? ' is-on' : '') },
      h('img', { src: 'assets/htc-d/' + n + '.webp', alt: n === k ? 'Dell PowerEdge server: ' + n.replace('-', ' ') : '', loading: 'lazy', decoding: 'async' }))));
  }
  function D(p) {
    const [cur, setCur] = React.useState('size');
    const root = React.useRef(null);
    React.useEffect(() => { // sticky offset = bottom of whatever is fixed on top (site header, local nav)
      let raf = 0; const t = root.current;
      const upd = () => { raf = 0; const hdr = document.querySelector('.nsl-header, header'), ln = document.querySelector('.lnav');
        let top = hdr ? Math.max(0, hdr.getBoundingClientRect().bottom) : 0;
        if (ln) { const r = ln.getBoundingClientRect(); if (r.bottom > top && +getComputedStyle(ln).opacity > .5) top = r.bottom; }
        t.style.setProperty('--dtop', Math.round(top) + 'px'); const hd = t.querySelector('.gx-d__head'); if (hd) t.style.setProperty('--dhead', Math.round(hd.getBoundingClientRect().height) + 'px');
        // end of the scene: let the empty bottom of the stage hang below the section so ~120px of section stays under the GPU model (its lowest point sits at ~77% of the stage)
        const sec = t.closest('.band') || t.closest('section'), bdy = t.querySelector('.gx-d__body'), sg = t.querySelector('.gx-d__stage');
        if (sec && bdy && sg && innerWidth >= 1024) { const P = sec.getBoundingClientRect().bottom - bdy.getBoundingClientRect().bottom; t.style.setProperty('--d-tail', Math.min(0, Math.round(120 - .23 * sg.offsetHeight - P)) + 'px'); }
        // active step = the one whose text sits closest to the middle of the free area (below the sticky head, or below the stage on phones)
        const stg = t.querySelector('.gx-d__stage').getBoundingClientRect(), phone = innerWidth < 1024, ft = phone ? stg.bottom : (hd ? hd.getBoundingClientRect().bottom : top), mid = (ft + innerHeight) / 2;
        let best = null, bd = 1e9; t.querySelectorAll('.gx-d__step').forEach((st) => { const a = st.firstElementChild.getBoundingClientRect().top, b = st.lastElementChild.getBoundingClientRect().bottom, d = Math.abs((a + b) / 2 - mid); if (d < bd) { bd = d; best = st.dataset.k; } });
        if (best) setCur(best); };
      const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
      upd(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
      return () => { removeEventListener('scroll', on); removeEventListener('resize', on); };
    }, []);
    return h('div', { className: 'gx gx--d', ref: root },
      h('div', { className: 'gx-d__head' }, h('h2', { className: 'heading-2xl gx-h' }, 'How to choose a Dell PowerEdge server'),
        h('div', { className: 'gx-d__prog', 'aria-hidden': true }, D_ORDER.map((k) => { const q = Q.find((x) => x.k === k); return h('span', { key: k, className: cur === k ? 'is-on' : '' }, q.q); }))),
      h('div', { className: 'gx-d__body' },
        h('div', { className: 'gx-d__stage' }, p.still ? h(Stills, { cur, ans: p.ans }) : h(Server3D, { cur, sel: p.ans.size, drv: p.ans.drv, gpu: p.ans.gpu, cpu: p.ans.cpu, rot: false, view: 'd' })),
        h('div', { className: 'gx-d__steps' }, D_ORDER.map((k, i) => { const q = Q.find((x) => x.k === k), t = D_TXT[k];
          return h('section', { key: k, 'data-k': k, className: 'gx-d__step' + (cur === k ? ' is-on' : '') },
            h('span', { className: 'gx-k' }, '0' + (i + 1) + ' · ' + q.q), h('h3', { className: 'heading-lg' }, q.ask),
            h('p', { className: 'gx-d__lead' }, lk(t.lead)),
            t.pts.length > 0 && h('ul', { className: 'gx-d__pts' }, t.pts.map(([a, b]) => h('li', { key: a }, h('b', null, a), h('span', null, lk(b))))),
            t.facts && h('div', { className: 'gx-d__facts' }, t.facts.map(([a, b]) => h('div', { key: a }, h('b', null, a), h('span', null, lk(b))))),
            (t.viz || t.seg) && h(Seg, { q, ans: p.ans, set: p.set, shown: k === 'drv' ? 'sff' : null }),
            t.viz && h('div', { className: 'gx-d__viz' }, h(DrvViz, { o: p.ans.drv || 'sff' })),
            null); }))));
  }

  const V = ['0', 'a', 'b', 'c', 'd', 'e'];
  const V_NAME = { 0: '0 · Сейчас (бенто)', a: 'A · Explorer', b: 'B · Квиз', c: 'C · Хотспоты', d: 'D · Скролл-история', e: 'E · Скролл на картинках' };
  const readV = () => { const m = /^#htc-([0abcde])$/.exec(location.hash); if (m) return m[1]; try { const v = localStorage.getItem('nsl-v2-htc'); if (V.includes(v)) return v; } catch (e) {} return 'a'; };

  function Guide() {
    const [v, setVS] = React.useState(readV);
    const [ans, setAns] = React.useState({});
    const [vis, setVis] = React.useState(false);
    const [dim, setDimS] = React.useState(() => { try { return localStorage.getItem('nsl-v2-htc-dim') || '3d'; } catch (e) { return '3d'; } });
    const setDim = (x) => { setDimS(x); try { localStorage.setItem('nsl-v2-htc-dim', x); } catch (e) {} };
    // 3D: free rotation is an option (Lisa 12-23), off = one fixed best angle per question
    const [rot, setRotS] = React.useState(() => { try { return localStorage.getItem('nsl-v2-htc-rot') === '1'; } catch (e) { return false; } });
    const setRot = (x) => { setRotS(x); try { localStorage.setItem('nsl-v2-htc-rot', x ? '1' : '0'); } catch (e) {} };
    const setV = (x) => { setVS(x); try { localStorage.setItem('nsl-v2-htc', x); } catch (e) {} history.replaceState(null, '', '#htc-' + x); };
    const set = (k, id) => setAns((a) => Object.assign({}, a, { [k]: id }));
    const reset = () => setAns({});
    React.useEffect(() => { document.documentElement.dataset.htc = v; }, [v]);
    React.useEffect(() => { const el = document.querySelector('.guide'); if (!el || !window.IntersectionObserver) return; const io = new IntersectionObserver((e) => setVis(e[0].isIntersecting), { threshold: 0.15 }); io.observe(el); return () => io.disconnect(); }, []);
    const p = { ans, set, reset, dim, rot };
    return h(React.Fragment, null,
      v === 'a' ? h(A, p) : v === 'b' ? h(B, p) : v === 'c' ? h(C, p) : v === 'd' ? h(D, p) : v === 'e' ? h(D, Object.assign({}, p, { still: true })) : null,
      vis && ReactDOM.createPortal(h('div', { className: 'fv fv--g', role: 'group', 'aria-label': 'Вариант How to choose' },
        h('span', { className: 'fv__t' }, 'Guide'),
        V.map((x) => h('button', { key: x, type: 'button', className: 'fv__b' + (v === x ? ' is-on' : ''), 'aria-pressed': v === x, title: V_NAME[x], onClick: () => setV(x) }, x.toUpperCase())),
        h('span', { className: 'fv__n' }, V_NAME[v].slice(4)),
        v === 'c' && h(React.Fragment, null, h('span', { className: 'fv__t fv__sep' }, 'Вид'),
          ['3d', '2d'].map((x) => h('button', { key: x, type: 'button', className: 'fv__b fv__b--w' + (dim === x ? ' is-on' : ''), 'aria-pressed': dim === x, title: x === '3d' ? '3D-модель (Three.js)' : 'Плоская схема', onClick: () => setDim(x) }, x.toUpperCase())),
          dim === '3d' && h(React.Fragment, null, h('span', { className: 'fv__t fv__sep' }, 'Вращение'),
            [[false, 'Нет'], [true, 'Да']].map(([x, t]) => h('button', { key: t, type: 'button', className: 'fv__b fv__b--w' + (rot === x ? ' is-on' : ''), 'aria-pressed': rot === x, onClick: () => setRot(x) }, t))))), document.body));
  }

  const root = document.getElementById('guide-x');
  if (root) ReactDOM.createRoot(root).render(h(Guide));
})();
