# Builds index.html from src.html: inlines the A2 edge-light SVG and the Dell EMC logo from ../a2/index.html
import re, pathlib
here = pathlib.Path(__file__).parent
a2 = (here / '../a2/index.html').read_text()
edges = re.search(r'<svg aria-hidden="true" class="edges".*?</svg>', a2, re.S).group(0)
logo = re.search(r'<svg aria-label="Dell EMC" class="logo".*?</svg>', a2, re.S).group(0)
src = (here / 'src.html').read_text()
(here / 'index.html').write_text(src.replace('<!--EDGES-->', edges).replace('<!--LOGO-->', logo))
