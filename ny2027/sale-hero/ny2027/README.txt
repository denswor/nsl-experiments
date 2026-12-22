NSL /sale — New Year 2027 hero

1. Upload the ny2027 folder to the site, for example:
   /local/templates/nsl/images/ny2027/
2. Add one line to the /sale page template (anywhere, e.g. before </body>):
   <script src="/local/templates/nsl/images/ny2027/ny2027.js" defer></script>

That is all: no markup or CSS changes are needed.
The script finds .home-hero_picture-so-v2, removes its old background
(sale-hero-v2.jpeg and the white fades) and puts the new picture
and the effects layer inside it. Images load from the script's own folder.

Behaviour
- Cursor far away: slow, calm twinkle.
- Cursor approaching 2027: everything speeds up and brightens.
- Cursor on the digits: warm glow inside the glass and a wave of pulses.
- Phones: medium energy; tapping 2027 lights it for ~2.5 s.
- Pauses when off screen; static under "reduce motion".

Layout
- Wide screens: exactly as in Figma (image 554).
- Narrower screens: the main part (server fronts, 2027, trees) is kept on
  screen and clear of the text column; the side of the stack and the shadow
  go past the right edge. On mid widths the picture may shrink to 60%.
- Phones: the main part fills the screen width, shadow goes off the edge.

Settings at the top of ny2027.js (CFG):
  box         position of the picture inside the block (% of the block), as in Figma
  rateIdle    speed when the cursor is far (0.3)
  rateActive  speed on 2027 (1.5)
  reach       how far from 2027 the cursor starts to wake things up (0.45 = 45% of picture width)
  focus       the part that must stay visible, in pixels of the 2400x1350 picture
  margin      gap to the screen edge (12 px)
  minScale    how small the picture may get on mid widths (0.6 of Figma size)
  textSelector  blocks the picture must not slide under

To roll back, remove the <script> line.
