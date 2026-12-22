NSL /sale — fire percent next to "Special Offers"

Files -> /local/templates/nsl/images/so-fire/
  fire-percent-light.webm  92 KB   (Chrome, Firefox, Edge)
  fire-percent-light.mp4  144 KB   (Safari, iOS)
  fire-percent.png         34 KB   fallback and poster
  so-fire.css, so-fire.js          ~1 KB each

Markup change (see snippet.html):
  in .home-hero_text-title replace the inline <svg> flame with <span class="so-fire">…</span>.
  The <h1> and the rest of the section stay as they are.

How it works
- The video is on a white background; mix-blend-mode: multiply makes the white
  disappear, so it sits cleanly on the white page. Same for the PNG.
- The PNG is shown instead of the video when: prefers-reduced-motion is on,
  autoplay is refused (iOS Low Power Mode), the video fails to load.
- Speed: data-rate="1.5" on .so-fire (1 = original). No re-encoding needed.
- Size: 64 px on desktop, 44 px from 1249 px, 38 px from 1023 px, 36 px on phones.
- Only for light backgrounds. A dark theme needs the black-background version with screen blend.
