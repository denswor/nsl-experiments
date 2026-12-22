/* NSL /sale: fire percent.
   Speed: data-rate on .so-fire (1 = original, default 1.5).
   Shows the PNG if the video cannot play (Low Power Mode, error, no support). */
(function () {
  var DEFAULT_RATE = 1.5;
  function init() {
    [].forEach.call(document.querySelectorAll('.so-fire'), function (box) {
      var v = box.querySelector('video');
      var fallback = function () { box.classList.add('so-fire--static'); };
      if (!v || !v.canPlayType || window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return fallback();
      var rate = parseFloat(box.getAttribute('data-rate')) || DEFAULT_RATE;
      var setRate = function () { v.defaultPlaybackRate = rate; v.playbackRate = rate; };
      v.muted = true;
      setRate();
      v.addEventListener('loadedmetadata', setRate);
      v.addEventListener('play', setRate);
      v.addEventListener('error', fallback, true);
      var p = v.play && v.play();
      if (p && p.catch) p.catch(fallback);
      box.soFireRate = function (r) { rate = r; setRate(); };
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
