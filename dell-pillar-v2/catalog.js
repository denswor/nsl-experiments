/* Dell Pillar v2: model catalog with tag filters and Grid / List / Compare views.
   Built on the NSL DS bundle (ProductCard, SearchResult, Tag, Link, Button, Icon) + Pillar t2 compare table.
   Data: the 8 Pillar cards, the Pillar compare table and the 16G list page are from newserverlife.com (read 2026-12);
   every other model, spec and "best for" line is Claude's guess from Dell's public specs and must be checked with sales.
   Prices are shown only where the site had one; the rest say "Price on request". */
(function () {
  const h = React.createElement, N = NSL;
  const money = (v) => '$' + v.toLocaleString('en-US');

  // [model, gen, size (U or null), kind, CPU family, sockets, max RAM, bays [[label, nvme]], GPU, best for, price, old price, badges, popular rank]
  const R = [
    // 16th Gen
    ['R760', 16, '2U', 'rack', 'Xeon Scalable', 2, '8TB', [['16 / 24 SFF'], ['12 LFF'], ['8 / 16 / 24 NVMe', 1]], 'Up to 2', 'Virtualization, data, AI', 7299, 7599, ['in-stock', 'hot'], 8],
    ['R660', 16, '1U', 'rack', 'Xeon Scalable', 2, '8TB', [['8 / 10 SFF'], ['8 / 10 NVMe', 1]], null, 'Dense compute, virtualization', 8499, null, ['new'], 7],
    ['R660xs', 16, '1U', 'rack', 'Xeon Scalable', 2, '8TB', [['8 SFF'], ['4 LFF'], ['4 LFF + 2 SFF']], null, 'Web, general purpose', 7299, 7799, ['in-stock']],
    ['R760xs', 16, '2U', 'rack', 'Xeon Scalable', 2, '2TB', [['12 LFF'], ['16 SFF']], null, 'File servers, scale-out', 8599, null, ['in-stock']],
    ['R760xd2', 16, '2U', 'rack', 'Xeon Scalable', 2, '1.5TB', [['24 LFF'], ['24 + 4 LFF']], null, 'Archive, CCTV, object storage', 9999, null, []],
    ['R760xa', 16, '2U', 'gpu', 'Xeon Scalable', 2, '8TB', [['8 SFF'], ['8 NVMe', 1]], 'Up to 4 DW', 'AI inference, VDI, rendering', null, null, ['on-request']],
    ['R860', 16, '2U', 'rack', 'Xeon Scalable', 4, '16TB', [['24 SFF'], ['24 NVMe', 1]], 'Up to 2', 'Large databases, SAP HANA', null, null, ['on-request']],
    ['R960', 16, '4U', 'rack', 'Xeon Scalable', 4, '16TB', [['24 SFF'], ['24 NVMe', 1]], 'Up to 4', 'In-memory analytics', null, null, ['on-request']],
    ['R360', 16, '1U', 'rack', 'Xeon E', 1, '128GB', [['8 SFF'], ['4 LFF']], null, 'Small office, edge', 5999, null, ['in-stock']],
    ['R6615', 16, '1U', 'rack', 'AMD EPYC', 1, '3TB', [['10 SFF'], ['10 NVMe', 1]], null, 'Dense single-socket compute', null, null, []],
    ['R6625', 16, '1U', 'rack', 'AMD EPYC', 2, '6TB', [['10 SFF'], ['10 NVMe', 1]], null, 'HPC, virtualization', null, null, []],
    ['R7615', 16, '2U', 'rack', 'AMD EPYC', 1, '6TB', [['16 / 24 SFF'], ['12 LFF'], ['24 NVMe', 1]], 'Up to 3 DW', 'Software-defined storage', 8499, null, []],
    ['R7625', 16, '2U', 'rack', 'AMD EPYC', 2, '6TB', [['16 / 24 SFF'], ['24 NVMe', 1]], 'Up to 3 DW', 'Dense virtualization, analytics', 17999, null, ['in-stock']],
    ['XE9680', 16, '6U', 'gpu', 'Xeon Scalable', 2, '4TB', [['8 NVMe', 1]], '8 × SXM', 'AI training', null, null, ['on-request']],
    ['T560', 16, '5U', 'tower', 'Xeon Scalable', 2, '1TB', [['8 / 24 SFF'], ['8 / 12 LFF']], 'Up to 2 DW', 'Office server, ROBO', null, null, []],
    ['T360', 16, null, 'tower', 'Xeon E', 1, '128GB', [['8 SFF'], ['4 / 8 LFF']], 'Up to 1 SW', 'Small business', null, null, []],
    ['MX760c', 16, null, 'blade', 'Xeon Scalable', 2, '8TB', [['6 SFF'], ['6 / 8 NVMe', 1]], null, 'Blade clusters, MX7000', null, null, ['on-request']],
    // 15th Gen
    ['R750', 15, '2U', 'rack', 'Xeon Scalable', 2, '8TB', [['8 / 16 / 24 SFF'], ['12 LFF'], ['24 NVMe', 1]], 'Up to 2 DW', 'Virtualization, databases', 3499, null, ['in-stock'], 4],
    ['R650', 15, '1U', 'rack', 'Xeon Scalable', 2, '4TB', [['8 / 10 SFF'], ['4 LFF'], ['8 / 10 NVMe', 1]], null, 'Virtualization', 4610, null, ['in-stock'], 6],
    ['R7525', 15, '2U', 'rack', 'AMD EPYC', 2, '4TB', [['8 / 16 / 24 SFF'], ['12 LFF'], ['24 NVMe', 1]], 'Up to 3', 'Dense virtualization, analytics', 5599, null, ['in-stock'], 5],
    ['R6525', 15, '1U', 'rack', 'AMD EPYC', 2, '4TB', [['8 / 10 SFF'], ['10 NVMe', 1]], null, 'HPC, dense compute', null, null, []],
    ['R6515', 15, '1U', 'rack', 'AMD EPYC', 1, '2TB', [['8 / 10 SFF'], ['4 LFF'], ['10 NVMe', 1]], null, 'Single-socket virtualization', null, null, []],
    ['R7515', 15, '2U', 'rack', 'AMD EPYC', 1, '2TB', [['24 SFF'], ['12 LFF'], ['24 NVMe', 1]], 'Up to 4 SW', 'Software-defined storage', null, null, []],
    ['R750xs', 15, '2U', 'rack', 'Xeon Scalable', 2, '1TB', [['8 / 16 SFF'], ['8 / 12 LFF']], null, 'Scale-out, file servers', null, null, []],
    ['R750xa', 15, '2U', 'gpu', 'Xeon Scalable', 2, '4TB', [['8 SFF'], ['8 NVMe', 1]], 'Up to 4 DW', 'AI inference, VDI', null, null, ['on-request']],
    ['R550', 15, '2U', 'rack', 'Xeon Scalable', 2, '1TB', [['8 / 16 SFF'], ['8 LFF']], 'Up to 2 SW', 'Storage, SMB', null, null, []],
    ['R450', 15, '1U', 'rack', 'Xeon Scalable', 2, '1TB', [['8 SFF'], ['4 LFF']], null, 'Web, edge', null, null, []],
    ['R350', 15, '1U', 'rack', 'Xeon E', 1, '128GB', [['8 SFF'], ['4 LFF']], null, 'Small office, edge', null, null, []],
    ['R250', 15, '1U', 'rack', 'Xeon E', 1, '128GB', [['2 / 4 LFF']], null, 'Entry server, file and print', null, null, []],
    ['XE8545', 15, '4U', 'gpu', 'AMD EPYC', 2, '4TB', [['10 NVMe', 1]], '4 × A100 SXM', 'AI training, HPC', null, null, ['on-request']],
    ['T550', 15, '5U', 'tower', 'Xeon Scalable', 2, '1TB', [['8 / 24 SFF'], ['8 LFF']], 'Up to 2 DW', 'Office server, ROBO', null, null, []],
    ['T350', 15, null, 'tower', 'Xeon E', 1, '128GB', [['8 SFF'], ['4 / 8 LFF']], null, 'Small business', null, null, []],
    ['T150', 15, null, 'tower', 'Xeon E', 1, '128GB', [['4 LFF']], null, 'Entry tower', null, null, []],
    ['MX750c', 15, null, 'blade', 'Xeon Scalable', 2, '8TB', [['6 SFF'], ['6 NVMe', 1]], null, 'Blade clusters, MX7000', null, null, ['on-request']],
    // 14th Gen
    ['R640', 14, '1U', 'rack', 'Xeon Scalable', 2, '3TB', [['8 / 10 SFF'], ['4 LFF'], ['10 NVMe (4 / 8 / 10)', 1]], null, 'High-density virtualization, databases', 510, null, ['in-stock', 'hot'], 1],
    ['R740xd', 14, '2U', 'rack', 'Xeon Scalable', 2, '3TB', [['24 SFF'], ['12 LFF'], ['24 NVMe', 1]], null, 'Storage, SDS, backup', 828, null, ['in-stock'], 2],
    ['R740', 14, '2U', 'rack', 'Xeon Scalable', 2, '3TB', [['8 / 16 SFF'], ['8 LFF']], 'Up to 3 DW', 'General purpose, GPU', 761, 951, ['in-stock'], 3],
    ['R440', 14, '1U', 'rack', 'Xeon Scalable', 2, '1TB', [['8 / 10 SFF'], ['4 LFF']], null, 'Web, scale-out', null, null, []],
    ['R540', 14, '2U', 'rack', 'Xeon Scalable', 2, '1TB', [['8 / 12 LFF']], null, 'Storage on a budget', null, null, []],
    ['R840', 14, '2U', 'rack', 'Xeon Scalable', 4, '6TB', [['24 SFF'], ['24 NVMe', 1]], 'Up to 2 DW', 'Large databases', null, null, []],
    ['R940', 14, '3U', 'rack', 'Xeon Scalable', 4, '6TB', [['24 SFF'], ['12 NVMe', 1]], null, 'In-memory databases, ERP', null, null, []],
    ['R940xa', 14, '4U', 'gpu', 'Xeon Scalable', 4, '6TB', [['32 SFF'], ['4 NVMe', 1]], 'Up to 4 DW', 'GPU databases, AI', null, null, ['on-request']],
    ['C4140', 14, '1U', 'gpu', 'Xeon Scalable', 2, '1.5TB', [['2 SFF']], '4 × V100', 'Deep learning, HPC', null, null, ['on-request']],
    ['R6415', 14, '1U', 'rack', 'AMD EPYC', 1, '2TB', [['8 / 10 SFF'], ['4 LFF'], ['8 NVMe', 1]], null, 'Single-socket virtualization', null, null, []],
    ['R7415', 14, '2U', 'rack', 'AMD EPYC', 1, '2TB', [['24 SFF'], ['12 LFF'], ['24 NVMe', 1]], null, 'Software-defined storage', null, null, []],
    ['R7425', 14, '2U', 'rack', 'AMD EPYC', 2, '4TB', [['24 SFF'], ['12 LFF'], ['24 NVMe', 1]], 'Up to 3 DW', 'Dense virtualization, VDI', null, null, []],
    ['R340', 14, '1U', 'rack', 'Xeon E', 1, '64GB', [['8 SFF'], ['4 LFF']], null, 'Small office, edge', null, null, []],
    ['R240', 14, '1U', 'rack', 'Xeon E', 1, '64GB', [['4 LFF']], null, 'Entry server', null, null, []],
    ['T640', 14, '5U', 'tower', 'Xeon Scalable', 2, '3TB', [['16 / 32 SFF'], ['8 / 18 LFF']], 'Up to 4 DW', 'Office server, GPU workstation', null, null, []],
    ['T440', 14, '5U', 'tower', 'Xeon Scalable', 2, '512GB', [['8 / 16 SFF'], ['8 LFF']], null, 'Office server, ROBO', null, null, []],
    ['T340', 14, null, 'tower', 'Xeon E', 1, '64GB', [['8 SFF'], ['8 LFF']], null, 'Small business', null, null, []],
    ['T140', 14, null, 'tower', 'Xeon E', 1, '64GB', [['4 LFF']], null, 'Entry tower', null, null, []],
    ['M640', 14, null, 'blade', 'Xeon Scalable', 2, '1TB', [['2 SFF']], null, 'Blade clusters, M1000e', null, null, []],
    ['MX740c', 14, null, 'blade', 'Xeon Scalable', 2, '3TB', [['6 SFF'], ['6 NVMe', 1]], null, 'Blade clusters, MX7000', null, null, []],
    // 13th Gen
    ['R630', 13, '1U', 'rack', 'Xeon E5', 2, '1.5TB', [['8 / 10 SFF'], ['4 LFF'], ['4 NVMe', 1]], null, 'Labs, budget virtualization', null, null, []],
    ['R730', 13, '2U', 'rack', 'Xeon E5', 2, '1.5TB', [['8 / 16 SFF'], ['8 LFF']], 'Up to 2 DW', 'General purpose on a budget', null, null, []],
    ['R730xd', 13, '2U', 'rack', 'Xeon E5', 2, '1.5TB', [['24 SFF'], ['12 LFF'], ['4 NVMe', 1]], null, 'Budget storage, backup', null, null, []],
    ['R430', 13, '1U', 'rack', 'Xeon E5', 2, '384GB', [['8 / 10 SFF'], ['4 LFF']], null, 'Web, labs', null, null, []],
    ['R530', 13, '2U', 'rack', 'Xeon E5', 2, '384GB', [['8 LFF']], null, 'Storage on a budget', null, null, []],
    ['R830', 13, '2U', 'rack', 'Xeon E5', 4, '3TB', [['16 SFF']], null, 'Databases on a budget', null, null, []],
    ['R930', 13, '4U', 'rack', 'Xeon E7', 4, '6TB', [['24 SFF'], ['8 NVMe', 1]], null, 'In-memory databases, ERP', null, null, []],
    ['R330', 13, '1U', 'rack', 'Xeon E3', 1, '64GB', [['8 SFF'], ['4 LFF']], null, 'Small office', null, null, []],
    ['R230', 13, '1U', 'rack', 'Xeon E3', 1, '64GB', [['4 LFF']], null, 'Entry server', null, null, []],
    ['T630', 13, '5U', 'tower', 'Xeon E5', 2, '768GB', [['18 / 32 SFF'], ['8 / 18 LFF']], 'Up to 4 DW', 'Office server, GPU workstation', null, null, []],
    ['T430', 13, '5U', 'tower', 'Xeon E5', 2, '384GB', [['16 SFF'], ['8 LFF']], null, 'Office server', null, null, []],
    ['T330', 13, null, 'tower', 'Xeon E3', 1, '64GB', [['8 SFF'], ['8 LFF']], null, 'Small business', null, null, []],
    ['M630', 13, null, 'blade', 'Xeon E5', 2, '768GB', [['2 SFF']], null, 'Blade clusters, M1000e', null, null, []],
    ['FC630', 13, null, 'blade', 'Xeon E5', 2, '768GB', [['2 SFF']], null, 'Dense compute, FX2', null, null, []]
  ];

  // Site photos, reused per generation and size (the site has no per-model photos for most models yet)
  const PHOTO = {
    R640: 'assets/site/640_site.webp', R740xd: 'assets/site/740_2.webp', R740: 'assets/site/_740.webp', R750: 'assets/site/r750.webp',
    R7525: 'assets/site/7525_done.webp', R650: 'assets/site/R650_model.webp', R660: 'assets/site/R660.webp', R760: 'assets/site/R760.webp'
  };
  const photoFor = (m) => PHOTO[m.id] || (m.kind === 'rack' ? ({ '16-1U': PHOTO.R660, '16-2U': PHOTO.R760, '15-1U': PHOTO.R650, '15-2U': m.cpu === 'AMD EPYC' ? PHOTO.R7525 : PHOTO.R750, '14-1U': PHOTO.R640, '14-2U': PHOTO.R740 })[m.gen + '-' + m.u] : null) || null;

  const GEN = { 16: '16th generation · DDR5, PCIe 5.0', 15: '15th generation · PCIe 4.0, DDR4-3200', 14: '14th generation · best price / performance', 13: '13th generation · lowest cost' };
  const KIND = { rack: 'Rackmount', tower: 'Tower', blade: 'Blade', gpu: 'GPU server' };

  const MODELS = R.map((r, i) => {
    const m = { id: r[0], gen: r[1], u: r[2], kind: r[3], cpu: r[4], sockets: r[5], ram: r[6], bays: r[7], gpu: r[8], best: r[9], price: r[10], old: r[11], badges: r[12], pop: r[13] || 99, i };
    const lbl = m.bays.map((b) => b[0]).join(' ');
    m.drives = []; if (/SFF/.test(lbl)) m.drives.push('SFF'); if (/LFF/.test(lbl)) m.drives.push('LFF'); if (m.bays.some((b) => b[1])) m.drives.push('NVMe');
    m.type = m.kind === 'rack' ? null : KIND[m.kind];
    m.form = m.kind === 'tower' ? (m.u ? 'Tower / ' + m.u + ' rack' : 'Tower') : m.kind === 'blade' ? 'Blade' : (m.u || '') + (m.kind === 'gpu' ? ' GPU' : ' Rackmount');
    m.title = 'Dell PowerEdge ' + m.id;
    m.cpuText = m.sockets + (m.sockets > 1 ? ' × ' : ' × ') + (m.cpu === 'AMD EPYC' ? 'AMD EPYC' : 'Intel ' + m.cpu);
    m.href = 'model.html?m=' + m.id.toLowerCase();
    m.image = photoFor(m);
    return m;
  });

  // Filter groups (Lisa's list, in her order). OR inside a group, AND between groups.
  const GROUPS = [
    { k: 'gen', t: 'Generation', tags: ['13G', '14G', '15G', '16G'], test: (m, v) => m.gen + 'G' === v },
    { k: 'u', t: 'Size', tags: ['1U', '2U', '3U', '4U', '5U'], test: (m, v) => m.u === v },
    { k: 'kind', t: 'Type', tags: ['GPU', 'Tower', 'Blade'], test: (m, v) => ({ GPU: 'gpu', Tower: 'tower', Blade: 'blade' })[v] === m.kind },
    { k: 'drv', t: 'Drives', tags: ['SFF', 'LFF', 'NVMe'], test: (m, v) => m.drives.includes(v) },
    { k: 'cpu', t: 'CPU', tags: ['AMD EPYC', 'Xeon Scalable', 'Xeon E', 'Xeon E3', 'Xeon E5', 'Xeon E7'], test: (m, v) => m.cpu === v }
  ];
  const match = (m, sel, skip) => GROUPS.every((g) => g.k === skip || !sel[g.k].length || sel[g.k].some((v) => g.test(m, v)));

  const PAGE = 12;
  const TABLE_SVG = h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
    h('rect', { x: 3, y: 4, width: 18, height: 16, rx: 2 }), h('path', { d: 'M3 10h18M3 15h18M9 10v10' }));
  const VIEWS = [['grid', 'Grid', h(N.Icon, { name: 'grid', size: 14 })], ['list', 'List', h(N.Icon, { name: 'list', size: 14 })], ['table', 'Compare', TABLE_SVG]];

  const specs = (m) => [
    { icon: 'layers', text: m.gen + 'th Gen' },
    { icon: 'form', text: m.form },
    { icon: 'cpu', text: m.cpuText },
    { icon: 'storage', text: m.bays.map((b) => b[0]).join(', ') }
  ];
  const listSpecs = (m) => specs(m).concat([{ icon: 'ram', text: 'Up to ' + m.ram }, { icon: 'storage', text: m.bays.map((b) => b[0]).join(', ') }]);
  const priceOf = (m) => (m.price ? money(m.price) : 'Price on request');
  const go = (m) => () => { location.href = m.href; };

  function Grid(p) {
    return h('div', { className: 'cat-gridbox' }, h('div', { className: 'cat-grid' }, p.items.map((m) => h(N.ProductCard, {
      key: m.id, title: m.title, href: m.href, badges: m.badges, specs: specs(m), specVariant: 'icons', description: m.best,
      price: priceOf(m), oldPrice: m.old ? money(m.old) : undefined, pricePrefix: m.price ? 'from' : '',
      ctaType: 'configure', cta: 'Choose chassis', onAction: go(m), image: m.image, showImage: true, hover: ['lift', 'zoom', 'glow']
    }))));
  }
  /* List (Lisa 12-07): photo 2 of 12 cols, specs with icons in one column, free space = Best for + drive options, price + subtle CTA (ghost on row hover, primary on button hover).
     Built from DS parts (ImageFrame, ProductBadge, SpecList, Tag, Price, Button) since SearchResult has a fixed 3-column layout. */
  const rowSpecs = (m) => [
    { icon: 'cpu', text: m.cpuText },
    { icon: 'ram', text: 'Up to ' + m.ram + (m.gen >= 16 ? ' DDR5' : ' DDR4') },
    { icon: 'form', text: m.form }
  ].concat(m.gpu ? [{ icon: 'layers', text: 'GPU: ' + m.gpu }] : []);
  function List(p) {
    return h('div', { className: 'cat-list' }, p.items.map((m) => h('article', { key: m.id, className: 'crow' },
      h('a', { className: 'crow__media', href: m.href, tabIndex: -1, 'aria-hidden': 'true' }, h(N.ImageFrame, { ratio: '4:3', src: m.image, placeholderIcon: 'server' })),
      h('div', { className: 'crow__main' },
        h('div', { className: 'crow__meta' }, h('span', { className: 'crow__type' }, m.gen + 'th Gen'), m.badges.map((b) => h(N.ProductBadge, { key: b, type: b }))),
        h('h3', { className: 'crow__title' }, h('a', { href: m.href }, m.title)),
        h(N.SpecList, { items: rowSpecs(m), variant: 'icons' })),
      h('div', { className: 'crow__aside' },
        h('div', { className: 'crow__blk' }, h('span', { className: 'crow__sub' }, 'Best for'),
          h('div', { className: 'chips' }, m.best.split(/,\s*/).map((t) => h(N.Tag, { key: t, size: 'sm', color: 'neutral' }, t)))),
        h('div', { className: 'crow__blk' }, h('span', { className: 'crow__sub' }, 'Drive options'),
          h('div', { className: 'chips' }, m.bays.map((b) => h(N.Tag, { key: b[0], size: 'sm', variant: 'outline', color: b[1] ? 'secondary' : 'neutral' }, b[0]))))),
      h('div', { className: 'crow__buy' },
        h(N.Price, { size: 'md', prefix: m.price ? 'from' : '', value: m.price ? money(m.price) : 'Price on request', oldValue: m.old ? money(m.old) : undefined }),
        h(N.Button, { variant: 'primary-subtle', size: 'md', iconLeft: 'settings', href: m.href }, 'Choose chassis')))));
  }

  /* Compare = Pillar t2 anatomy. Generation is the group row, so the row meta shows size · CPU family · sockets instead (Lisa 12-07). */
  /* Sticky head + generation rows (Lisa 12-08): they stick under whatever is fixed on top (site header, plus the local nav once it slides in). */
  function useStickTop(ref) {
    React.useEffect(() => {
      let raf = 0;
      const upd = () => { raf = 0; const t = ref.current; if (!t) return;
        const hdr = document.querySelector('.nsl-header, header'); const ln = document.querySelector('.lnav');
        let top = hdr ? Math.max(0, hdr.getBoundingClientRect().bottom) : 0;
        if (ln) { const r = ln.getBoundingClientRect(); if (r.bottom > top && +getComputedStyle(ln).opacity > .5) top = r.bottom; }
        t.style.setProperty('--stk', Math.round(top) + 'px');
        const th = t.querySelector('thead'); if (th) t.style.setProperty('--thh', th.getBoundingClientRect().height + 'px'); };
      const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
      upd(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
      const ln = document.querySelector('.lnav'); if (ln) ln.addEventListener('transitionend', on);
      return () => { removeEventListener('scroll', on); removeEventListener('resize', on); if (ln) ln.removeEventListener('transitionend', on); };
    }, []);
  }
  function Table(p) {
    const gens = [16, 15, 14, 13].filter((g) => p.items.some((m) => m.gen === g));
    const ref = React.useRef(null); useStickTop(ref);
    return h('div', null,
      h('div', { className: 'nsl-table-wrap' }, h('table', { ref, className: 'nsl-table t2 cat-t' },
        h('thead', null, h('tr', null,
          ['Model', 'Max RAM', 'Drive bays', 'GPU', 'Best for', 'From'].map((c, k) => h('th', { key: c, scope: 'col', className: k === 5 ? 'num-r' : null }, c)),
          h('th', { scope: 'col' }, h('span', { className: 'vh' }, 'Choose chassis')))),
        gens.map((g) => h('tbody', { key: g },
          h('tr', { className: 'grp' }, h('th', { scope: 'rowgroup', colSpan: 7 }, GEN[g])),
          p.items.filter((m) => m.gen === g).map((m) => h('tr', { key: m.id },
            h('th', { scope: 'row' },
              h('span', { className: 'mname' }, h(N.Link, { href: m.href }, m.title)),
              h('span', { className: 'meta' }, [m.kind === 'rack' ? m.u : m.form, m.cpu, m.sockets + (m.sockets > 1 ? ' CPUs' : ' CPU')].join(' · '))),
            h('td', { className: 'num', 'data-label': 'Max RAM' }, 'Up to ' + m.ram),
            h('td', { 'data-label': 'Drive bays' }, h('div', { className: 'chips' }, m.bays.map((b) => h(N.Tag, { key: b[0], size: 'sm', variant: 'outline', color: b[1] ? 'secondary' : 'neutral' }, b[0])))),
            h('td', { 'data-label': 'GPU' }, m.gpu ? h(N.Tag, { size: 'sm', variant: 'subtle', color: 'success' }, m.gpu) : '—'),
            h('td', { 'data-label': 'Best for' }, m.best),
            h('td', { className: 'num-r', 'data-label': 'From' }, m.price ? h('span', { className: 'pr' }, h('b', null, money(m.price)), m.old && h('s', null, money(m.old))) : h('span', { className: 'pr pr--q' }, 'On request')),
            h('td', { className: 'act' }, h(N.Button, { variant: 'primary-subtle', size: 'md', href: m.href }, 'Choose chassis')))))))),
      h('div', { className: 'legend' }, h(N.Tag, { size: 'sm', variant: 'outline', color: 'secondary' }, 'NVMe'), h('span', null, 'NVMe-capable layout'), h(N.Tag, { size: 'sm', variant: 'subtle', color: 'success' }, 'Up to 3'), h('span', null, 'Full-size GPUs supported')));
  }

  /* ---------- Filter variants D / E / F (Lisa 12-08; A/B/C dropped). Switch: #f-d / #f-e / #f-f or the review panel. ---------- */
  const FV = ['d', 'e', 'f'];
  const FV_NAME = { d: 'D · Строка, sm, только счётчик', e: 'E · Строка, sm, со значениями', f: 'F · Строка, sm, сводка под строкой' };
  /* List layouts (Lisa 12-08): A = photo 2 cols (12-07), B = 3 photo / 4 name+specs / 3 best for+drives / 2 price+CTA of 12. Switch: #l-a / #l-b or the panel. */
  const LV = ['a', 'b'];
  const LV_NAME = { a: 'A · 2 / auto', b: 'B · 3 / 4 / 3 / 2' };
  const readLV = () => { const m = /^#l-([ab])$/.exec(location.hash); if (m) return m[1]; try { const v = localStorage.getItem('nsl-v2-l'); if (LV.includes(v)) return v; } catch (e) {} return 'b'; };
  /* Grid layouts (Lisa 12-08): A = DS ProductCards with gaps, B = hairline grid (no card border/radius/shadow, 1px lines between cells). Switch: #g-a / #g-b or the panel. */
  const GV = ['a', 'b'];
  const GV_NAME = { a: 'A · Карточки', b: 'B · Сетка 1px' };
  const readGV = () => { const m = /^#g-([ab])$/.exec(location.hash); if (m) return m[1]; try { const v = localStorage.getItem('nsl-v2-g'); if (GV.includes(v)) return v; } catch (e) {} return 'b'; };
  const GP = [16, 24, 32, 40];
  const readGP = () => { try { const v = +localStorage.getItem('nsl-v2-gp'); if (GP.includes(v)) return v; } catch (e) {} return 24; };
  const readFV = () => { const m = /^#f-([def])$/.exec(location.hash); if (m) return m[1]; try { const v = localStorage.getItem('nsl-v2-f'); if (FV.includes(v)) return v; } catch (e) {} return 'd'; };

  // shared: tag list for one group (A and C)
  /* B (Lisa 12-07): row of dropdowns after a "Filter" caption; each looks like a DS Select (nsl-select trigger + nsl-menu with
     checkbox options). Trigger = group label + brand count marker + picked values; it grows with its content. No chips row. */
  function Drop(p) {
    const g = p.g, ref = React.useRef(null), picked = p.sel[g.k], n = picked.length;
    React.useEffect(() => {
      if (!p.open) return;
      const off = (e) => { if (ref.current && !ref.current.contains(e.target)) p.setOpen(null); };
      const esc = (e) => { if (e.key === 'Escape') { p.setOpen(null); ref.current && ref.current.querySelector('button').focus(); } };
      document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc);
      return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); };
    }, [p.open]);
    const sz = p.size || 'md', vals = p.vals !== false;
    return h('div', { className: 'nsl-select fdd fdd--' + sz + (n ? ' has-sel' : ''), ref },
      h('button', { type: 'button', className: 'nsl-select__trigger nsl-input nsl-input--' + sz + ' fdd__btn' + (p.open ? ' is-open' : ''), 'aria-haspopup': 'listbox', 'aria-expanded': p.open, onClick: () => p.setOpen(p.open ? null : g.k),
        title: n && !vals ? g.tags.filter((t) => picked.includes(t)).join(', ') : undefined },
        h('span', { className: 'fdd__lbl' }, g.t, n > 0 && h(N.CountBadge, { count: n, tone: 'brand' })),
        n > 0 && vals && h('span', { className: 'fdd__val' }, g.tags.filter((t) => picked.includes(t)).join(', ')),
        h(N.Icon, { name: p.open ? 'chevron-up' : 'chevron-down', size: sz === 'sm' ? 16 : 20 })),
      p.open && h('ul', { className: 'nsl-menu nsl-menu--' + sz + ' fdd__menu', role: 'listbox', 'aria-multiselectable': true, 'aria-label': g.t },
        g.tags.map((v) => {
          const on = picked.includes(v), c = MODELS.filter((m) => match(m, p.sel, g.k) && g.test(m, v)).length, dis = !on && c === 0;
          return h('li', { key: v, role: 'option', 'aria-selected': on, 'aria-disabled': dis || undefined, tabIndex: dis ? -1 : 0, className: 'nsl-option' + (on ? ' is-selected' : '') + (dis ? ' is-disabled' : ''),
            onClick: () => { if (!dis) p.toggle(g.k, v); }, onKeyDown: (e) => { if ((e.key === 'Enter' || e.key === ' ') && !dis) { e.preventDefault(); p.toggle(g.k, v); } } },
            h('span', { className: 'nsl-check__box' + (on ? ' is-checked' : ''), 'aria-hidden': true }, on && h(N.Icon, { name: 'check', size: 14, strokeWidth: 2 })),
            h('span', { className: 'nsl-option__label' }, v),
            h('span', { className: 'fdd__cnt' }, c));
        }),
        n > 0 && h('li', { className: 'fdd__foot', role: 'presentation' }, h('button', { type: 'button', className: 'fdd__reset', onClick: () => p.reset(g.k) }, 'Reset'))));
  }
  /* D / E / F (Lisa 12-08): filters and the view switch on one line between two hairlines, like the chassis toolbar on the model page; sm selects.
     D = label + count only (picked values in the tooltip), E = label + picked values (truncated), F = label + count, picked values summed up in the line under the bar. */
  function FiltersT(p) {
    const [open, setOpen] = React.useState(null);
    const sum = GROUPS.filter((g) => p.sel[g.k].length).map((g) => g.tags.filter((t) => p.sel[g.k].includes(t)).join(', '));
    return h('div', { className: 'catf catf--t' },
      h('div', { className: 'ctb' },
        h('div', { className: 'fdd-row', role: 'group', 'aria-label': 'Filter models' },
          h('span', { className: 'fdd-row__t' }, h(N.Icon, { name: 'sliders', size: 16 }), 'Filter'),
          GROUPS.map((g) => h(Drop, { key: g.k, g, sel: p.sel, toggle: p.toggle, reset: p.reset, open: open === g.k, setOpen, size: 'sm', vals: p.mode === 'e' })),
          p.any && p.mode !== 'f' && h('button', { type: 'button', className: 'catbar__clear', onClick: p.clear }, 'Clear all')),
        h('div', { className: 'ctb__r' },
          h('p', { className: 'catbar__n', 'aria-live': 'polite' }, h('b', null, p.n), p.n === 1 ? ' model' : ' models'),
          p.views)),
      /* F: the summary line keeps its height even when nothing is picked, so applying a filter doesn't push the list down (Lisa 12-08) */
      p.mode === 'f' && h('p', { className: 'ctb__sum', 'aria-live': 'polite' }, p.any && h('span', null, sum.join(' · ')), p.any && h('button', { type: 'button', className: 'catbar__clear', onClick: p.clear }, 'Clear all')));
  }

  function FvPanel(p) {
    return h('div', { className: 'fv', role: 'group', 'aria-label': 'Вариант фильтров' },
      h('span', { className: 'fv__t' }, 'Фильтры'),
      FV.map((v) => h('button', { key: v, type: 'button', className: 'fv__b' + (p.fv === v ? ' is-on' : ''), 'aria-pressed': p.fv === v, title: FV_NAME[v], onClick: () => p.setFv(v) }, v.toUpperCase())),
      h('span', { className: 'fv__n' }, FV_NAME[p.fv].slice(4)));
  }
  function LvPanel(p) {
    return h('div', { className: 'fv fv--l', role: 'group', 'aria-label': 'Вариант List' },
      h('span', { className: 'fv__t' }, 'List'),
      LV.map((v) => h('button', { key: v, type: 'button', className: 'fv__b' + (p.lv === v ? ' is-on' : ''), 'aria-pressed': p.lv === v, title: LV_NAME[v], onClick: () => p.setLv(v) }, v.toUpperCase())),
      h('span', { className: 'fv__n' }, LV_NAME[p.lv].slice(4)));
  }

  function GvPanel(p) {
    return h('div', { className: 'fv fv--l', role: 'group', 'aria-label': 'Вариант Grid' },
      h('span', { className: 'fv__t' }, 'Grid'),
      GV.map((v) => h('button', { key: v, type: 'button', className: 'fv__b' + (p.gv === v ? ' is-on' : ''), 'aria-pressed': p.gv === v, title: GV_NAME[v], onClick: () => p.setGv(v) }, v.toUpperCase())),
      h('span', { className: 'fv__n' }, GV_NAME[p.gv].slice(4)),
      p.gv === 'b' && h(React.Fragment, null, h('span', { className: 'fv__t fv__sep' }, 'Отступ'),
        GP.map((v) => h('button', { key: v, type: 'button', className: 'fv__b' + (p.gp === v ? ' is-on' : ''), 'aria-pressed': p.gp === v, title: 'Внутренний отступ ' + v + 'px', onClick: () => p.setGp(v) }, v))));
  }

  function Catalog() {
    const empty = { gen: [], u: [], kind: [], drv: [], cpu: [] };
    const [sel, setSel] = React.useState(empty);
    const [view, setView] = React.useState(() => (/^#view-(grid|list|table)$/.test(location.hash) ? RegExp.$1 : 'grid'));
    const [shown, setShown] = React.useState(PAGE);
    const [fv, setFvS] = React.useState(readFV);
    const setFv = (v) => { setFvS(v); try { localStorage.setItem('nsl-v2-f', v); } catch (e) {} history.replaceState(null, '', '#f-' + v); };
    React.useEffect(() => { const f = () => { const m = /^#f-([def])$/.exec(location.hash); if (m) setFvS(m[1]); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
    React.useEffect(() => { document.querySelector('section.cat').dataset.f = fv; }, [fv]);
    const [lv, setLvS] = React.useState(readLV);
    const setLv = (v) => { setLvS(v); try { localStorage.setItem('nsl-v2-l', v); } catch (e) {} history.replaceState(null, '', '#l-' + v); };
    React.useEffect(() => { document.querySelector('section.cat').dataset.l = lv; }, [lv]);
    const [gv, setGvS] = React.useState(readGV);
    const setGv = (v) => { setGvS(v); try { localStorage.setItem('nsl-v2-g', v); } catch (e) {} history.replaceState(null, '', '#g-' + v); };
    React.useEffect(() => { document.querySelector('section.cat').dataset.g = gv; }, [gv]);
    const [gp, setGpS] = React.useState(readGP);
    const setGp = (v) => { setGpS(v); try { localStorage.setItem('nsl-v2-gp', v); } catch (e) {} };
    React.useEffect(() => { document.querySelector('section.cat').style.setProperty('--gp', gp + 'px'); }, [gp]);
    /* How to choose (guide.js) sends its answers as a filter set */
    React.useEffect(() => { const f = (e) => { setSel(Object.assign({}, empty, e.detail)); setShown(PAGE); const el = document.querySelector('section.cat'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }; addEventListener('nsl-cat-filter', f); return () => removeEventListener('nsl-cat-filter', f); }, []);
    const any = GROUPS.some((g) => sel[g.k].length);
    const toggle = (k, v) => { setSel((s0) => { const a = s0[k]; return Object.assign({}, s0, { [k]: a.includes(v) ? a.filter((x) => x !== v) : a.concat([v]) }); }); setShown(PAGE); };
    const reset = (k) => { setSel((s0) => Object.assign({}, s0, { [k]: [] })); setShown(PAGE); };
    const clear = () => { setSel(empty); setShown(PAGE); };
    const setGroup = (k, a) => { setSel((s0) => Object.assign({}, s0, { [k]: a })); setShown(PAGE); };
    const list = MODELS.filter((m) => match(m, sel)).sort((a, b) => a.pop - b.pop || b.gen - a.gen || a.i - b.i);
    const visible = view === 'table' ? list : list.slice(0, shown);
    const rest = list.length - visible.length;
    const fp = { sel, toggle, reset, clear, setGroup, any };
    const viewsEl = h('div', { className: 'nsl-bgroup nsl-bgroup--sm catbar__views', role: 'group', 'aria-label': 'View' },
      VIEWS.map((v) => h('button', { key: v[0], type: 'button', className: 'nsl-bgroup__item' + (view === v[0] ? ' is-active' : ''), 'aria-pressed': view === v[0],
        onClick: () => setView(v[0]) }, v[2], v[1])));

    return h(React.Fragment, null,
      h(FiltersT, Object.assign({ mode: fv, n: list.length, views: viewsEl }, fp)),
      !list.length
        ? h('div', { className: 'cat-empty' }, h('p', null, 'No Dell models match all of these filters.'), h(N.Button, { variant: 'primary-subtle', size: 'md', onClick: clear }, 'Clear filters'))
        : view === 'grid' ? h(Grid, { items: visible }) : view === 'list' ? h(List, { items: visible }) : h(Table, { items: visible }),
      rest > 0 && h('div', { className: 'cat-more' },
        h('span', null, 'Showing ' + visible.length + ' of ' + list.length),
        h(N.Button, { variant: 'primary-subtle', size: 'md', onClick: () => setShown(shown + PAGE) }, 'Show ' + Math.min(rest, PAGE) + ' more')),
      ReactDOM.createPortal(h(React.Fragment, null, h(FvPanel, { fv, setFv }), view === 'list' && h(LvPanel, { lv, setLv }), view === 'grid' && h(GvPanel, { gv, setGv, gp, setGp })), document.body));
  }

  const root = document.getElementById('catalog');
  if (root) ReactDOM.createRoot(root).render(h(Catalog));
  window.NSL_MODELS = MODELS;
})();
