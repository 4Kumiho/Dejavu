// Parti comuni a copertine.html e storie.html: icone, grana di sfondo, doppio anello del logo.

function stella(cx, cy, R, r) {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r : R;
    d += (i ? "L" : "M") + (cx + k * Math.cos(a)).toFixed(2) + " " + (cy + k * Math.sin(a)).toFixed(2) + " ";
  }
  return d + "Z";
}

function pallone() {
  const p = (r, a) => [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
  const ang = (i) => -Math.PI / 2 + i * 2 * Math.PI / 5;
  let pent = "", raggi = "", bordo = "";
  for (let i = 0; i < 5; i++) {
    const [x, y] = p(13, ang(i));
    pent += (i ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2) + " ";
    const [x2, y2] = p(25, ang(i));
    raggi += `<path d="M${x} ${y} L${x2} ${y2}"/>`;
    const [a1, b1] = p(36, ang(i) - 0.42), [a2, b2] = p(36, ang(i) + 0.42);
    bordo += `<path d="M${a1} ${b1} L${x2} ${y2} L${a2} ${b2}"/>`;
  }
  return `<circle cx="50" cy="50" r="36"/><path class="pieno" d="${pent}Z"/>${raggi}${bordo}`;
}

// un calice da vino, base in (10,47) nelle sue coordinate
const CALICE = `<path d="M0 0 H20 L19 14 C18 26 2 26 1 14 Z"/><path d="M1 10 H19"/><path d="M10 25 V46"/><path d="M3 47 H17"/>`;

const ICONE = {
  "menu-e-orari": `
    <path d="M50 28 C40 21 24 21 13 25 V80 C24 76 40 76 50 83 C60 76 76 76 87 80 V25 C76 21 60 21 50 28 Z"/>
    <path d="M50 28 V83"/>
    <path d="M22 39 H41"/><path d="M22 49 H41"/><path d="M22 59 H36"/>
    <path d="M59 39 H78"/><path d="M59 49 H78"/><path d="M64 59 H78"/>`,
  "eventi": `
    <rect x="15" y="22" width="70" height="64" rx="8"/>
    <path d="M15 38 H85"/><path d="M32 14 V28"/><path d="M68 14 V28"/>
    <path class="pieno" d="${stella(50, 63, 15, 6.5)}"/>`,
  "clienti": `
    <g transform="translate(16 30) rotate(14 10 47)">${CALICE}</g>
    <g transform="translate(64 30) rotate(-14 10 47)">${CALICE}</g>
    <path d="M50 12 V22"/><path d="M40 16 L44 23"/><path d="M60 16 L56 23"/>`,
  "atalanta": pallone(),
  "il-locale": `
    <path d="M13 36 L22 17 H78 L87 36 Z"/>
    <path d="M13 36 a9.25 9.25 0 0 0 18.5 0 a9.25 9.25 0 0 0 18.5 0 a9.25 9.25 0 0 0 18.5 0 a9.25 9.25 0 0 0 18.5 0"/>
    <path d="M38 17 L35 36"/><path d="M62 17 L65 36"/><path d="M50 17 V36"/>
    <path d="M20 47 V86 H80 V47"/>
    <rect x="29" y="59" width="17" height="27" rx="2"/><rect x="54" y="57" width="18" height="15" rx="2"/>`,
  "drinks": `
    <path d="M16 22 H84 L50 57 Z"/><path d="M28 34 H72"/>
    <path d="M50 57 V84"/><path d="M33 86 H67"/>
    <path d="M71 6 L47 40"/><circle cx="54" cy="30" r="6"/>`,
};

const NOMI = {
  "menu-e-orari": "Menu e orari", "eventi": "Eventi", "clienti": "Clienti",
  "atalanta": "Atalanta", "il-locale": "Il Locale", "drinks": "Drinks",
};

const GRANA = `<svg class="grana" viewBox="0 0 1080 1920" preserveAspectRatio="none">
  <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="5" seed="7"/>
    <feColorMatrix values="0 0 0 0 .5  0 0 0 0 .8  0 0 0 0 .9  0 0 0 1.4 -.45"/></filter>
  <rect width="1080" height="1920" filter="url(#g)"/></svg>`;

const ANELLO = `<svg viewBox="0 0 900 900">
  <circle cx="450" cy="450" r="440" fill="rgba(5,22,27,.55)" stroke="#52c2da" stroke-width="9"/>
  <circle cx="450" cy="450" r="418" fill="none" stroke="#52c2da" stroke-width="3.5"/></svg>`;

const icona = (id) => `<svg viewBox="0 0 100 100">${ICONE[id]}</svg>`;
