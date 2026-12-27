/** Was jemand im Menü selbst wählt, merkt sich der Browser. Sind die Websitedaten dort gesperrt, wirft schon der Zugriff. */
type Platz = "sprache" | "einheiten";

export function gemerkt(platz: Platz): string | null {
  try {
    return localStorage.getItem(platz);
  } catch {
    return null;
  }
}

/** Merkt sich die Wahl und lädt die Seite neu, damit wirklich jeder Text wechselt. */
export function merke(platz: Platz, wert: string) {
  try {
    localStorage.setItem(platz, wert);
  } catch {
    return; // Ohne Speicher käme nach dem Neuladen wieder dasselbe.
  }
  location.reload();
}
