<?php
/**
 * nsl-ny2027 2.0.0 — New Year 2027 banner.
 * Needs nsl-ny2027.css and nsl-ny2027.min.js on the page (see README).
 * Settings (all optional), set before the include:
 *   $NSL_NY = ['cta_href' => '/deals/', 'cta_label' => 'See the Deals', 'img' => '/local/templates/nsl/images/ny2027/'];
 */
$nslNy = array_merge([
    'cta_href'  => '/deals/',
    'cta_label' => 'See the Deals',
    'img'       => '/local/templates/nsl/images/ny2027/',
], isset($NSL_NY) && is_array($NSL_NY) ? $NSL_NY : []);
$nslNyE = function ($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); };
?>
<section class="nsl-ny" data-nsl-ny aria-label="Merry Christmas &amp; Happy New Year! Holiday deals and special offers are live.">
  <div class="nsl-ny__stage">
    <div class="nsl-ny__layer" data-depth="0">
      <img class="nsl-ny__bg" src="<?= $nslNyE(rtrim($nslNy['img'], '/') . '/') ?>bg.webp" width="1920" height="200" alt="" draggable="false">
      <img class="nsl-ny__mbg" src="<?= $nslNyE(rtrim($nslNy['img'], '/') . '/') ?>mbg.webp" width="809" height="200" alt="" draggable="false" loading="lazy">
    </div>
    <canvas class="nsl-ny__bokeh" aria-hidden="true"></canvas>
    <div class="nsl-ny__layer" data-depth="5">
      <div class="nsl-ny__pos nsl-ny__pos--red"><div class="nsl-ny__orn nsl-ny__orn--red"><img src="<?= $nslNyE(rtrim($nslNy['img'], '/') . '/') ?>orn-red.webp" width="328" height="287" alt="" draggable="false"><div class="nsl-ny__leds"></div></div></div>
    </div>
    <div class="nsl-ny__layer" data-depth="2">
      <div class="nsl-ny__text">
        <p class="nsl-ny__title"><span class="nsl-ny__l1"><span class="nsl-ny__w" style="--i:0">Merry</span> <span class="nsl-ny__w" style="--i:1">Christmas</span> <span class="nsl-ny__w" style="--i:2">&amp;</span></span><span class="nsl-ny__l2"><span class="nsl-ny__w" style="--i:3">Happy</span> <span class="nsl-ny__w" style="--i:4">New</span> <span class="nsl-ny__w" style="--i:5">Year!</span></span></p>
        <p class="nsl-ny__sub"><span class="nsl-ny__w" style="--i:7">Holiday deals and special offers are live<span class="nsl-ny__dot">.</span></span></p>
      </div>
    </div>
    <div class="nsl-ny__layer" data-depth="7">
      <div class="nsl-ny__pos nsl-ny__pos--glass"><div class="nsl-ny__orn nsl-ny__orn--glass"><img src="<?= $nslNyE(rtrim($nslNy['img'], '/') . '/') ?>orn-glass.webp" width="158" height="158" alt="" draggable="false"><div class="nsl-ny__leds"></div></div></div>
    </div>
    <a class="nsl-ny__cta" href="<?= $nslNyE($nslNy['cta_href']) ?>" data-nsl-ny-cta>
      <span class="nsl-ny__cta-bg" aria-hidden="true"></span>
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M5 15h22v13H5z"/><path d="M16 15v13"/><g class="nsl-ny__lid"><path d="M3 9h26v6H3z"/><path d="M16 9v6"/><path d="M16 9c-2-5-8-6-8-2.5S13 9 16 9zM16 9c2-5 8-6 8-2.5S19 9 16 9z"/></g></svg>
      <span><?= $nslNyE($nslNy['cta_label']) ?></span>
    </a>
    <div class="nsl-ny__layer" data-depth="7">
      <div class="nsl-ny__pos nsl-ny__pos--green"><div class="nsl-ny__orn nsl-ny__orn--green"><img src="<?= $nslNyE(rtrim($nslNy['img'], '/') . '/') ?>orn-green.webp" width="232" height="224" alt="" draggable="false"><div class="nsl-ny__leds"></div></div></div>
    </div>
    <div class="nsl-ny__layer" data-depth="9">
      <div class="nsl-ny__pos nsl-ny__pos--ram"><div class="nsl-ny__orn nsl-ny__orn--ram"><img src="<?= $nslNyE(rtrim($nslNy['img'], '/') . '/') ?>orn-ram.webp" width="135" height="141" alt="" draggable="false"><div class="nsl-ny__leds"></div></div></div>
    </div>
    <div class="nsl-ny__layer" data-depth="4">
      <div class="nsl-ny__y27" data-fx="<?= $nslNyE(rtrim($nslNy['img'], '/') . '/') ?>y2027-fx.png"><img src="<?= $nslNyE(rtrim($nslNy['img'], '/') . '/') ?>y2027.webp" width="514" height="200" alt="2027" draggable="false"></div>
    </div>
    <canvas class="nsl-ny__snow" aria-hidden="true"></canvas>
  </div>
</section>
