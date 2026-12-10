"""Crea le immagini delle storie in evidenza.

    python crea.py

- copertine.html -> "Storie in evidenza/Copertine/<Nome>.png"
- storie.html    -> "Storie in evidenza/Prime storie/<Nome>.png"   (testi da "Testi prime storie.txt")
Serve Playwright con Microsoft Edge (pip install playwright).
"""
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright

QUI = pathlib.Path(__file__).resolve().parent
BASE = QUI.parent

class Zitto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


H = functools.partial(Zitto, directory=str(BASE))
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
radice = f"http://127.0.0.1:{srv.server_address[1]}/sorgente/"

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")
    pg = b.new_page(viewport={"width": 1200, "height": 2000})
    for pagina, cartella, selettore in (("copertine.html", "Copertine", ".cop"), ("storie.html", "Prime storie", ".st")):
        out = BASE / cartella
        out.mkdir(exist_ok=True)
        pg.goto(radice + pagina)
        pg.wait_for_load_state("networkidle")
        pg.evaluate("window.pronto || true")
        pg.wait_for_timeout(400)
        for el in pg.query_selector_all(selettore):
            nome = el.get_attribute("data-nome")
            el.screenshot(path=str(out / f"{nome}.png"))
            print(cartella, "->", nome)
    b.close()
srv.shutdown()
