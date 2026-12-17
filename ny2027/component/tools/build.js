/*
 * Builds the nsl-ny2027 package (New Year 2027 banner):
 *   dist/nsl-ny2027.css, .js, .min.js  — styles and script (src/)
 *   dist/assets/                       — layer images (WebP) and the "2027" effect map (PNG, must stay lossless)
 *   snippets/ny2027-banner.html        — the banner markup to paste into any template
 *   bitrix/include/nsl-ny2027-banner.php — the same markup as a Bitrix include with settings
 *   demo/index.html                    — the banner on a plain page, production files only
 *   ../index.html                      — review page in nsl-experiments (effect switches, preview widths)
 *   nsl-ny2027-<version>.zip           — everything above for developers
 *
 *   NODE_PATH=<dir with terser> node tools/build.js
 */
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const terser = require('terser');

const PKG = path.resolve(__dirname, '..');
const VERSION = require(path.join(PKG, 'package.json')).version;
const rd = p => fs.readFileSync(path.join(PKG, p), 'utf8');
const out = (p, s) => { fs.mkdirSync(path.dirname(path.join(PKG, p)), { recursive: true }); fs.writeFileSync(path.join(PKG, p), s); };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const COPY = {
  ctaLabel: 'See the Deals',
  ctaHref: '/deals/',
  img: '/local/templates/nsl/images/ny2027/'
};
const ARIA = 'Merry Christmas &amp; Happy New Year! Holiday deals and special offers are live.';

/* v: values already escaped for HTML, or PHP echo tags */
function banner(v) {
  const I = v.img;
  return `<section class="nsl-ny" data-nsl-ny aria-label="${ARIA}">
  <div class="nsl-ny__stage">
    <div class="nsl-ny__layer" data-depth="0">
      <img class="nsl-ny__bg" src="${I}bg.webp" width="1920" height="160" alt="" draggable="false">
      <img class="nsl-ny__right" src="${I}right.webp" width="270" height="160" alt="" draggable="false">
      <div class="nsl-ny__bulbs"></div>
    </div>
    <canvas class="nsl-ny__bokeh" aria-hidden="true"></canvas>
    <div class="nsl-ny__layer" data-depth="7">
      <div class="nsl-ny__y27" data-fx="${I}y2027-fx.png"><img src="${I}y2027.webp" width="418" height="152" alt="2027" draggable="false"></div>
    </div>
    <div class="nsl-ny__layer nsl-ny__layer--red" data-depth="10">
      <div class="nsl-ny__orn nsl-ny__orn--red"><img src="${I}orn-red.webp" width="310" height="160" alt="" draggable="false"><div class="nsl-ny__leds"></div></div>
    </div>
    <div class="nsl-ny__layer nsl-ny__layer--text" data-depth="2">
      <div class="nsl-ny__text">
        <p class="nsl-ny__title"><span class="nsl-ny__l1"><span class="nsl-ny__w" style="--i:0">Merry</span> <span class="nsl-ny__w" style="--i:1">Christmas</span> <span class="nsl-ny__w" style="--i:2">&amp;</span></span><span class="nsl-ny__l2"><span class="nsl-ny__w" style="--i:3">Happy</span> <span class="nsl-ny__w" style="--i:4">New</span> <span class="nsl-ny__w" style="--i:5">Year!</span></span></p>
        <p class="nsl-ny__sub"><span class="nsl-ny__w" style="--i:7">Holiday deals and special offers are live<span class="nsl-ny__dot">.</span></span></p>
      </div>
    </div>
    <div class="nsl-ny__layer nsl-ny__layer--front" data-depth="12">
      <div class="nsl-ny__orn nsl-ny__orn--glass"><img src="${I}orn-glass.webp" width="158" height="155" alt="" draggable="false"><div class="nsl-ny__leds"></div></div>
      <div class="nsl-ny__orn nsl-ny__orn--green"><img src="${I}orn-green.webp" width="234" height="160" alt="" draggable="false"><div class="nsl-ny__leds"></div></div>
    </div>
    <canvas class="nsl-ny__snow" aria-hidden="true"></canvas>
    <a class="nsl-ny__cta" href="${v.ctaHref}" data-nsl-ny-cta>
      <span class="nsl-ny__cta-bg" aria-hidden="true"></span>
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M5 15h22v13H5z"/><path d="M16 15v13"/><g class="nsl-ny__lid"><path d="M3 9h26v6H3z"/><path d="M16 9v6"/><path d="M16 9c-2-5-8-6-8-2.5S13 9 16 9zM16 9c2-5 8-6 8-2.5S19 9 16 9z"/></g></svg>
      <span>${v.ctaLabel}</span>
    </a>
  </div>
</section>`;
}

const htmlVals = img => ({ img, ctaHref: esc(COPY.ctaHref), ctaLabel: esc(COPY.ctaLabel) });

(async () => {
  /* dist */
  const css = rd('src/nsl-ny2027.css'), js = rd('src/nsl-ny2027.js');
  out('dist/nsl-ny2027.css', css);
  out('dist/nsl-ny2027.js', js);
  const min = await terser.minify(js, { compress: { passes: 2 }, mangle: true, format: { comments: /^!/ } });
  out('dist/nsl-ny2027.min.js', min.code + '\n');
  fs.mkdirSync(path.join(PKG, 'dist/assets'), { recursive: true });
  for (const f of fs.readdirSync(path.join(PKG, 'src/assets'))) fs.copyFileSync(path.join(PKG, 'src/assets', f), path.join(PKG, 'dist/assets', f));

  /* snippet + Bitrix include */
  out('snippets/ny2027-banner.html', `<!-- nsl-ny2027 ${VERSION}: New Year 2027 banner. Needs dist/nsl-ny2027.css and dist/nsl-ny2027.min.js. -->\n` + banner(htmlVals(COPY.img)) + '\n');
  const php = `<?php
/**
 * nsl-ny2027 ${VERSION} — New Year 2027 banner.
 * Needs nsl-ny2027.css and nsl-ny2027.min.js on the page (see README).
 * Settings (all optional), set before the include:
 *   $NSL_NY = ['cta_href' => '/deals/', 'cta_label' => 'See the Deals', 'img' => '/local/templates/nsl/images/ny2027/'];
 */
$nslNy = array_merge([
    'cta_href'  => ${JSON.stringify(COPY.ctaHref).replace(/"/g, "'")},
    'cta_label' => ${JSON.stringify(COPY.ctaLabel).replace(/"/g, "'")},
    'img'       => ${JSON.stringify(COPY.img).replace(/"/g, "'")},
], isset($NSL_NY) && is_array($NSL_NY) ? $NSL_NY : []);
$nslNyE = function ($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); };
?>
${banner({ img: '<?= $nslNyE(rtrim($nslNy[\'img\'], \'/\') . \'/\') ?>', ctaHref: '<?= $nslNyE($nslNy[\'cta_href\']) ?>', ctaLabel: '<?= $nslNyE($nslNy[\'cta_label\']) ?>' })}
`;
  out('bitrix/include/nsl-ny2027-banner.php', php);

  /* demo: production files only */
  out('demo/index.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>nsl-ny2027 ${VERSION} — demo</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600;700&display=swap">
<link rel="stylesheet" href="../dist/nsl-ny2027.css">
<script src="../dist/nsl-ny2027.min.js" defer></script>
<style>
body{margin:0;font:16px/1.5 "IBM Plex Sans",system-ui,sans-serif;color:#1d1b20;background:#fff}
.demo-head{height:64px;border-bottom:1px solid #e6e4ea;display:flex;align-items:center;padding:0 24px;font-weight:700}
.demo-page{max-width:1170px;margin:0 auto;padding:32px 16px}
.demo-page p{color:#5f5b66;max-width:720px}
</style>
</head>
<body>
<header class="demo-head">newserverlife.com — demo header</header>
${banner(htmlVals('../dist/assets/'))}
<main class="demo-page">
  <h1>Page content</h1>
  <p>The banner sits right under the site header and takes the full width. Resize the window: from 1230 px the height stays 160 px and the sides crop, below that the 1170 px content zone scales down, below 700 px the mobile layout takes over.</p>
</main>
</body>
</html>
`);

  /* review page for nsl-experiments (one level up) */
  const tpl = path.join(PKG, 'tools/review.tpl.html');
  if (fs.existsSync(tpl)) {
    const review = fs.readFileSync(tpl, 'utf8').replace('<!--BANNER-->', banner(htmlVals('component/dist/assets/'))).replace(/__VERSION__/g, VERSION);
    fs.writeFileSync(path.join(PKG, '../index.html'), review);
  }

  /* zip */
  const zip = `nsl-ny2027-${VERSION}.zip`;
  for (const f of fs.readdirSync(PKG)) if (/^nsl-ny2027-.*\.zip$/.test(f)) fs.unlinkSync(path.join(PKG, f));
  execSync(`zip -qrX ${zip} README.md CHANGELOG.md package.json dist snippets bitrix demo src tools -x 'tools/review.tpl.html'`, { cwd: PKG });
  console.log('built', VERSION, '→', zip, (fs.statSync(path.join(PKG, zip)).size / 1024).toFixed(0) + ' KB;',
    'min.js', (min.code.length / 1024).toFixed(1) + ' KB');
})();
