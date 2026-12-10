/*
 * Impostazioni dell'app Staff.
 * Il MENU originale (voci, prezzi, varianti, ricette) è in shared/menu.json: si modifica dall'app (sezione Menu)
 * e le modifiche restano salvate sul dispositivo.
 * Il MENU CARTACEO (le pagine da stampare e la pagina dei clienti) è in shared/menu-carta.json.
 */
window.DEJAVU = {
  bar: {
    nome: "Déjà Vu",
    sottotitolo: "Draught Beer · Finest Cocktail",
    luogo: "Borgo Santa Caterina · Bergamo",
    logo: "../shared/logo-white.png",
    // foto che scorrono nella pagina iniziale
    foto: [
      "../shared/img/locale-1.jpg",
      "../shared/img/locale-2.jpg",
      "../shared/img/bar.jpg",
      "../shared/img/locale-3.jpg",
    ],
  },

  // «Visualizza menu»: il menu cartaceo si disegna da shared/menu-carta.json (si modifica dall'app).
  // «Pubblica online» lo salva su GitHub con la chiave inserita sul tablet; i clienti lo vedono con il QR code.
  // «Sincronizza online» (Modifica menu) salva allo stesso modo voci e ricette in shared/menu.json.
  github: { owner: "4Kumiho", repo: "Dejavu", branch: "main", menuCarta: "shared/menu-carta.json", menu: "shared/menu.json" },
  menuClienti: "https://4kumiho.github.io/Dejavu/menu/",

  // Indirizzo pubblico (GitHub Pages): l'app Android ci controlla se c'è un APK nuovo da scaricare
  online: "https://4kumiho.github.io/Dejavu/",
};
