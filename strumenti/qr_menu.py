"""Crea il QR code del menu per i clienti e il cartoncino da tavolo da stampare.

    python strumenti/qr_menu.py

Escono:
- shared/img/menu-carta/qr-menu.png        (solo il QR, per stampe e grafiche)
- shared/img/menu-carta/qr-cartoncino.png  (cartoncino A6 verticale, 300 dpi)
L'indirizzo non cambia mai (https://4kumiho.github.io/Dejavu/menu/), quindi basta farlo una volta.
Serve: pip install segno playwright (con Microsoft Edge).
"""
import base64, io, pathlib
import segno
from playwright.sync_api import sync_playwright

URL = "https://4kumiho.github.io/Dejavu/menu/"
RADICE = pathlib.Path(__file__).resolve().parent.parent
OUT = RADICE / "shared" / "img" / "menu-carta"

qr = segno.make(URL, error="q")
qr.save(str(OUT / "qr-menu.png"), scale=24, border=3, dark="#0b2d35", light="#ffffff")

svg = io.BytesIO()
qr.save(svg, kind="svg", scale=10, border=0, dark="#0b2d35", light=None, xmldecl=False, svgns=True)
svg64 = base64.b64encode(svg.getvalue()).decode()
logo64 = base64.b64encode((RADICE / "shared" / "logo-white.png").read_bytes()).decode()
dati = lambda f: "data:font/woff2;base64," + base64.b64encode((RADICE / "shared" / "fonts" / f).read_bytes()).decode()
font, mont = dati("gaegu-700.woff2"), dati("montserrat.woff2")

HTML = f"""<!doctype html><meta charset="utf-8"><style>
@font-face {{ font-family: Mano; src: url({font}); }}
@font-face {{ font-family: M; src: url({mont}); font-weight: 100 900; }}
body {{ margin: 0; }}
.c {{ width: 1240px; height: 1748px; box-sizing: border-box; position: relative; overflow: hidden;
     display: flex; flex-direction: column; align-items: center; font-family: M; color: #e6f4f8;
     background: radial-gradient(circle at 50% 40%, #145260 0%, #0b2d35 45%, #061c22 80%, #04141a 100%); }}
.bordo {{ position: absolute; inset: 44px; border: 5px solid #52c2da; border-radius: 34px; }}
.bordo::after {{ content: ""; position: absolute; inset: 14px; border: 2px solid #52c2da; border-radius: 24px; }}
.logo {{ margin-top: 120px; width: 480px; height: 480px; background: #52c2da;
        -webkit-mask: url(data:image/png;base64,{logo64}) center / contain no-repeat; }}
h1 {{ font-family: Mano; font-weight: 700; font-size: 150px; margin: 0; color: #fff; letter-spacing: 2px;
      -webkit-text-stroke: 5px #fff; }}
.qr {{ margin-top: 40px; background: #fff; border-radius: 36px; padding: 44px; box-shadow: 0 20px 60px rgba(0,0,0,.45); }}
.qr img {{ display: block; width: 520px; height: 520px; }}
p {{ margin: 40px 0 0; font-size: 46px; font-weight: 600; text-align: center; line-height: 1.3; }}
small {{ display: block; margin-top: 18px; font-size: 28px; font-weight: 500; letter-spacing: .12em; color: #52c2da; }}
</style><div class="c"><div class="bordo"></div><div class="logo"></div><h1>Il menu</h1>
<div class="qr"><img src="data:image/svg+xml;base64,{svg64}"></div>
<p>Inquadra il codice<br>con la fotocamera</p><small>BORGO SANTA CATERINA · BERGAMO</small></div>"""

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")
    pg = b.new_page(viewport={"width": 1240, "height": 1748})
    pg.set_content(HTML)
    pg.evaluate("document.fonts.ready.then(() => true)")
    pg.wait_for_timeout(300)
    pg.locator(".c").screenshot(path=str(OUT / "qr-cartoncino.png"))
    b.close()
print("ok:", OUT / "qr-menu.png", OUT / "qr-cartoncino.png")
