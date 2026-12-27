/** Jeder Text steht zweisprachig an seiner Stelle: hier mit `t("Deutsch", "English")`, in `index.html` als `data-en`. */
export type Sprache = "de" | "en";

const PLATZ = "sprache";

/** Die eigene Wahl geht vor. Sonst zählt die erste Sprache des Browsers, die es hier gibt, und wenn keine passt, Englisch. */
export function waehleSprache(gemerkt: string | null, browser: readonly string[]): Sprache {
  const kuerzel = [gemerkt ?? "", ...browser].map((s) => s.toLowerCase().split("-")[0]);
  return kuerzel.find((s): s is Sprache => s === "de" || s === "en") ?? "en";
}

/** Sind die Websitedaten im Browser gesperrt, wirft schon der Zugriff. Dann gilt die Sprache des Browsers. */
function gemerkteSprache(): string | null {
  try {
    return localStorage.getItem(PLATZ);
  } catch {
    return null;
  }
}

/** Ohne Browser, also in Tests und Skripten, ist alles deutsch. */
export const sprache: Sprache = typeof document === "undefined" ? "de" : waehleSprache(gemerkteSprache(), navigator.languages);

export const t = (deutsch: string, englisch: string) => (sprache === "de" ? deutsch : englisch);

/** Merkt sich die Wahl und lädt die Seite neu, damit wirklich jeder Text wechselt. */
export function wechsleSprache(neu: Sprache) {
  if (neu === sprache) return;
  try {
    localStorage.setItem(PLATZ, neu);
  } catch {
    return; // Ohne Speicher käme nach dem Neuladen wieder dieselbe Sprache.
  }
  location.reload();
}

/** Übersetzt, was fest in `index.html` steht. `data-en` ersetzt den Text, `data-en-title` und so weiter ein Attribut. */
export function uebersetzeSeite() {
  document.documentElement.lang = sprache;
  if (sprache === "de") return;
  for (const e of document.querySelectorAll<HTMLElement>("[data-en]")) e.textContent = e.dataset.en!;
  for (const name of ["title", "aria-label", "placeholder", "content", "href"])
    for (const e of document.querySelectorAll(`[data-en-${name}]`)) e.setAttribute(name, e.getAttribute(`data-en-${name}`)!);
}
