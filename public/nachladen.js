/* global addEventListener, document, history, location, navigator, setTimeout */
// Während Vercel eine neue Version umschaltet, passt die Seite kurz nicht zu ihren Dateien. Fehlt eine, lädt sie sich neu.
// Der Name dieser Datei bleibt immer gleich, deshalb ist sie auch dann da.
(() => {
  const PAUSEN = [1000, 2000, 4000, 8000];
  let laeuft = false;

  function ladeNeu() {
    if (laeuft || !navigator.onLine) return;
    // Der Zähler hängt am Eintrag im Verlauf. So überlebt er das Neuladen, ohne dass etwas im Browser gespeichert wird.
    const { nachladen: bisher } = history.state ?? {};
    const nummer = bisher && Date.now() - bisher.zeit < 60_000 ? bisher.nummer + 1 : 0;
    if (nummer >= PAUSEN.length) return; // Dann hilft Warten nicht, und die Seite zeigt, was da ist.
    laeuft = true;
    history.replaceState({ nachladen: { nummer, zeit: Date.now() + PAUSEN[nummer] } }, "");
    // Bis dahin bleibt es dunkel, statt die Seite ohne Gestaltung zu zeigen.
    document.documentElement.style.cssText = "visibility: hidden; background: #07080d";
    setTimeout(() => location.reload(), PAUSEN[nummer]);
  }

  // Fehler von <script> und <link> steigen nicht auf, deshalb wird schon auf dem Weg nach unten gehorcht.
  addEventListener("error", ({ target }) => {
    const adresse = target?.src ?? target?.href;
    if (typeof adresse === "string" && adresse.includes("/assets/")) ladeNeu();
  }, true);
  // Das meldet Vite, wenn ein später geladener Teil fehlt.
  addEventListener("vite:preloadError", ladeNeu);
})();
