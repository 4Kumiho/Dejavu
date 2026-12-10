/*
 * Menu cartaceo del Déjà Vu: disegna le pagine (1080×1080) a partire da menu-carta.json.
 * Usato dall'app staff (Visualizza menu, Modifica menu cartaceo) e dalla pagina per i clienti (menu/).
 *
 *   MenuCarta.base = "../shared/";          // dove sono img/menu-carta e fonts
 *   await MenuCarta.pronto();               // carica font e sfondi
 *   const c = await MenuCarta.disegna(pagina);   // <canvas>
 *   const blob = await MenuCarta.pdf(dati.pagine);
 */
(function () {
  "use strict";

  const LATO = 1080;
  const COLORI = {
    nero: "#151515", blu: "#0b3f9c", azzurro: "#2fb0ef", verde: "#62c447",
    arancio: "#f08c48", rosso: "#ee2f2f", bordeaux: "#ab2020", viola: "#7b3fb0",
  };
  const NOMI_COLORI = {
    nero: "Nero", blu: "Blu", azzurro: "Azzurro", verde: "Verde",
    arancio: "Arancio", rosso: "Rosso", bordeaux: "Bordeaux", viola: "Viola",
  };
  // grandezza (px a scala 1), font, peso, spazio sotto
  const STILI = {
    titolo2:  { nome: "Titolo a mano",  px: 70, mano: true, peso: 700, sotto: 6 },
    evidenza: { nome: "Nome in evidenza", px: 44, peso: 700, sotto: 0 },
    grande:   { nome: "Grande",  px: 38, peso: 400, sotto: 2 },
    normale:  { nome: "Normale", px: 28, peso: 400, sotto: 2 },
    piccolo:  { nome: "Piccolo", px: 21, peso: 400, sotto: 2 },
    nota:     { nome: "Nota (grassetto piccolo)", px: 19, peso: 700, sotto: 2 },
    spazio:   { nome: "Spazio vuoto", px: 20 },
  };
  const INTERLINEA = 1.28;
  const FONDO = 1060;          // il testo non scende sotto questa riga
  const SCALA_MIN = 0.5, SCALA_MAX = 1.3;
  const SPAZIO_MANO = 0.015;   // spazio tra le lettere dei titoli scritti a mano

  const MC = {
    base: "../shared/",
    LATO, COLORI, NOMI_COLORI, STILI,
    _pronto: null, _img: {},
  };

  function carica(src) {
    return new Promise((ok, ko) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => ko(new Error("Immagine non trovata: " + src));
      i.src = src;
    });
  }

  MC.pronto = function () {
    if (MC._pronto) return MC._pronto;
    MC._pronto = (async () => {
      const f1 = new FontFace("MCMont", `url(${MC.base}fonts/montserrat.woff2)`, { weight: "100 900" });
      const f2 = new FontFace("MCMano", `url(${MC.base}fonts/gaegu-700.woff2)`, { weight: "700" });
      const [a, b] = await Promise.all([f1.load(), f2.load()]);
      document.fonts.add(a); document.fonts.add(b);
      const [sfondo, apertura, chiusura] = await Promise.all(
        ["sfondo", "apertura", "chiusura"].map((n) => carica(`${MC.base}img/menu-carta/${n}.jpg`)));
      MC._img = { sfondo, apertura, chiusura };
    })();
    MC._pronto.catch(() => { MC._pronto = null; });
    return MC._pronto;
  };

  /* ---------- testo con **grassetto** ---------- */
  function pezzi(testo, grassetto) {
    const out = [];
    String(testo || "").split("**").forEach((t, i) => {
      if (t) out.push({ t, b: grassetto || i % 2 === 1 });
    });
    return out;
  }
  const fontDi = (st, b, px) => st.mano ? `700 ${px}px MCMano` : `${b ? 700 : st.peso} ${px}px MCMont`;

  function larghezza(ctx, st, pz, px) {
    let w = 0;
    for (const p of pz) { ctx.font = fontDi(st, p.b, px); w += ctx.measureText(p.t).width; }
    if (st.mano) w += pz.reduce((n, p) => n + p.t.length, 0) * px * SPAZIO_MANO;
    return w;
  }

  // metà della larghezza utile all'altezza y (i tre cerchi della pagina, con un po' di margine)
  function metaLarghezza(y) {
    let hw = 0;
    for (const cy of [-115, 540, 1195]) {
      const d = y - cy;
      if (Math.abs(d) < 380) hw = Math.max(hw, Math.sqrt(380 * 380 - d * d));
    }
    hw = Math.min(Math.max(hw + 45, 300), 380);
    if (y > 40 && y < 225) hw = Math.min(hw, 340);      // il logo in alto a sinistra
    return hw;
  }

  /* ---------- impaginazione ---------- */
  function righeDi(pagina) {
    const out = [];
    for (const r of pagina.righe || []) {
      const st = STILI[r.stile] || STILI.normale;
      if (r.stile === "spazio") { out.push({ spazio: true, st }); continue; }
      for (const riga of String(r.testo || "").split("\n")) {
        out.push({ st, pz: pezzi(riga, !!r.grassetto), colore: COLORI[r.colore] || COLORI.nero });
      }
    }
    return out;
  }

  function impagina(ctx, pagina) {
    const righe = righeDi(pagina);
    const titolo = String(pagina.titolo || "").split("\n").filter((t) => t.trim());
    const sotto = String(pagina.sottotitolo || "").trim();
    const stT = { mano: true, peso: 700 };

    // titolo: più grande possibile fino a 86 px, largo al massimo 600
    let pxT = 96;
    for (const t of titolo) {
      const w = larghezza(ctx, stT, [{ t, b: true }], 96);
      pxT = Math.min(pxT, Math.floor(96 * 560 / Math.max(w, 1)));
    }
    pxT = Math.max(pxT, 50);
    if (titolo.length > 1) pxT = Math.min(pxT, 66);
    let y = titolo.length > 1 ? 24 : 44;
    const testa = [];
    for (const t of titolo) {
      testa.push({ st: stT, pz: [{ t, b: true }], px: pxT, y: y + pxT * 0.95, colore: COLORI.nero, sp: SPAZIO_MANO });
      y += pxT * 1.08;
    }
    if (sotto) {
      const st = pagina.sottotitoloAMano ? { mano: true, peso: 700 } : STILI.grande;
      const px = pagina.sottotitoloAMano ? 50 : 30;
      y += 6;
      testa.push({ st, pz: pezzi(sotto, false), px, y: y + px * 0.9, colore: COLORI.nero });
      y += px * 1.25;
    }
    const inizio = y + 14;

    const prova = (s, extra) => {
      // extra: spazio in più da distribuire (righe e spazi vuoti)
      const nRighe = righe.filter((r) => !r.spazio).length || 1;
      const nSpazi = righe.filter((r) => r.spazio).length;
      const pesi = nRighe + nSpazi * 3;
      const perRiga = Math.min(extra / pesi, 10 * s), perSpazio = Math.min(extra * 3 / pesi, 36 * s);
      let yy = inizio, strette = 1;
      const pos = [];
      for (const r of righe) {
        if (r.spazio) { yy += r.st.px * s + perSpazio; continue; }
        const px = r.st.px * s;
        const h = px * INTERLINEA;
        const centro = yy + h / 2;
        const w = larghezza(ctx, r.st, r.pz, px);
        const max = metaLarghezza(centro) * 2;
        const k = w > max ? max / w : 1;
        strette = Math.min(strette, k);
        pos.push({ ...r, px: px * k, y: yy + h * 0.5 + px * k * 0.36, colore: r.colore, sp: r.st.mano ? SPAZIO_MANO : 0 });
        yy += h + (r.st.sotto || 0) * s + perRiga;
      }
      return { pos, fine: yy, strette };
    };

    // la grandezza più grande (fino a SCALA_MAX) che ci sta in altezza e in larghezza
    let s = SCALA_MAX, l = prova(s, 0);
    while (s > SCALA_MIN && (l.fine > FONDO || l.strette < 0.86)) {
      s = Math.max(SCALA_MIN, s - 0.02);
      l = prova(s, 0);
    }
    if (l.fine < FONDO) {                       // avanza spazio: allarga un po' e centra
      const extra = FONDO - l.fine;
      l = prova(s, extra);
      const resto = Math.max(0, FONDO - l.fine);
      l.pos.forEach((p) => (p.y += resto * 0.45));
    }
    return { righe: testa.concat(l.pos), scala: s, esce: l.fine > FONDO + 4 };
  }

  function scrivi(ctx, r) {
    const w = larghezza(ctx, r.st, r.pz, r.px);
    let x = LATO / 2 - w / 2;
    ctx.fillStyle = r.colore;
    ctx.textBaseline = "alphabetic";
    for (const p of r.pz) {
      ctx.font = fontDi(r.st, p.b, r.px);
      if ("letterSpacing" in ctx) ctx.letterSpacing = r.sp ? `${(r.px * r.sp).toFixed(1)}px` : "0px";
      ctx.fillText(p.t, x, r.y);
      if (r.st.mano) {            // il font a mano è sottile: lo ingrosso con un contorno
        ctx.strokeStyle = r.colore; ctx.lineWidth = r.px * 0.045; ctx.lineJoin = "round";
        ctx.strokeText(p.t, x, r.y);
      }
      x += ctx.measureText(p.t).width;
    }
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  }

  /* Disegna una pagina. Restituisce il canvas; canvas.info = { scala, esce } */
  MC.disegna = async function (pagina, canvas) {
    await MC.pronto();
    const c = canvas || document.createElement("canvas");
    c.width = LATO; c.height = LATO;
    const ctx = c.getContext("2d");
    if (pagina && pagina.immagine) {
      ctx.drawImage(MC._img[pagina.immagine] || MC._img.apertura, 0, 0, LATO, LATO);
      c.info = { scala: 1, esce: false };
      return c;
    }
    ctx.drawImage(MC._img.sfondo, 0, 0, LATO, LATO);
    const l = impagina(ctx, pagina || {});
    for (const r of l.righe) scrivi(ctx, r);
    c.info = { scala: l.scala, esce: l.esce };
    return c;
  };

  MC.blob = (canvas, tipo = "image/jpeg", q = 0.9) =>
    new Promise((ok) => canvas.toBlob(ok, tipo, q));

  /* ---------- PDF (una pagina quadrata per immagine JPEG, senza librerie) ---------- */
  MC.pdf = async function (pagine) {
    const jpeg = [];
    for (const p of pagine) {
      const b = await MC.blob(await MC.disegna(p), "image/jpeg", 0.9);
      jpeg.push(new Uint8Array(await b.arrayBuffer()));
    }
    const enc = new TextEncoder();
    const parti = [], offset = [];
    let pos = 0;
    const metti = (x) => { const u = typeof x === "string" ? enc.encode(x) : x; parti.push(u); pos += u.length; };
    const ogg = (n, corpo) => { offset[n] = pos; metti(`${n} 0 obj\n`); corpo(); metti("\nendobj\n"); };
    const PT = 595;   // 21 cm
    const n = jpeg.length;
    metti("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    ogg(1, () => metti("<< /Type /Catalog /Pages 2 0 R >>"));
    ogg(2, () => metti(`<< /Type /Pages /Count ${n} /Kids [${jpeg.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`));
    jpeg.forEach((j, i) => {
      const p = 3 + i * 3;
      ogg(p, () => metti(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PT} ${PT}] /Resources << /XObject << /Im${i} ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>`));
      const flusso = `q ${PT} 0 0 ${PT} 0 0 cm /Im${i} Do Q`;
      ogg(p + 1, () => metti(`<< /Length ${flusso.length} >>\nstream\n${flusso}\nendstream`));
      ogg(p + 2, () => {
        metti(`<< /Type /XObject /Subtype /Image /Width ${LATO} /Height ${LATO} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${j.length} >>\nstream\n`);
        metti(j); metti("\nendstream");
      });
    });
    const xref = pos, tot = 3 + n * 3;
    let t = `xref\n0 ${tot}\n0000000000 65535 f \n`;
    for (let k = 1; k < tot; k++) t += `${String(offset[k]).padStart(10, "0")} 00000 n \n`;
    metti(t + `trailer\n<< /Size ${tot} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parti, { type: "application/pdf" });
  };

  /* ---------- controllo dei dati ---------- */
  MC.valido = (d) => !!(d && Array.isArray(d.pagine) && d.pagine.length &&
    d.pagine.every((p) => p && (p.immagine || Array.isArray(p.righe))));

  window.MenuCarta = MC;
})();
