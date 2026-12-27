/** Der Flug zwischen Globus und Energie-Seite. Beide Seiten nutzen dieselben Klassen, die Farben stehen in `style.css`. */

const { classList } = document.documentElement;

/** Neuer Tab oder wenig Bewegung: Dann bleibt es ein normaler Link. */
export const willFliegen = (e: MouseEvent) =>
  !(e.ctrlKey || e.metaKey || e.shiftKey || matchMedia("(prefers-reduced-motion: reduce)").matches);

/** Fliegt in die Wolken und wechselt erst dort die Seite. */
export async function fliegeZu(adresse: string, flug: () => Promise<void>, blende = true) {
  classList.remove("anflug", "angekommen");
  if (blende) classList.add("taucht");
  // Bleibt das Bild stehen, geht es trotzdem weiter.
  await Promise.race([flug(), new Promise((weiter) => setTimeout(weiter, 5000))]);
  try {
    sessionStorage.setItem("anflug", "1");
  } catch {
    // Ohne Speicher erscheint die nächste Seite ohne Anflug.
  }
  location.href = adresse;
}

/** Kam man durch die Wolken hierher und sieht noch nichts? Die Klasse setzt das kleine Skript oben in der HTML-Datei. */
export const kommtAn = () => classList.contains("anflug") && !classList.contains("angekommen");

/** Die Wolken lichten sich, dann kommt die Schrift. */
export const zeigeInhalt = () => classList.add("angekommen");

/** „Zurück“ holt eine Seite so wieder, wie man sie verlassen hat, also mitten in den Wolken. */
export function beiRueckkehr(tu: () => void) {
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    classList.remove("taucht");
    tu();
  });
}
