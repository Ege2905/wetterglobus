import { gemerkt } from "./gemerkt.ts";

/** Jeder Text steht zweisprachig an seiner Stelle: hier mit `t("Deutsch", "English")`, in `index.html` als `data-en`. */
export type Sprache = "de" | "en";

/** Die eigene Wahl geht vor. Sonst zählt die erste Sprache des Browsers, die es hier gibt, und wenn keine passt, Englisch. */
export function waehleSprache(gemerkt: string | null, browser: readonly string[]): Sprache {
  const kuerzel = [gemerkt ?? "", ...browser].map((s) => s.toLowerCase().split("-")[0]);
  return kuerzel.find((s): s is Sprache => s === "de" || s === "en") ?? "en";
}

/** Ohne Browser, also in Tests und Skripten, ist alles deutsch. */
export const sprache: Sprache = typeof document === "undefined" ? "de" : waehleSprache(gemerkt("sprache"), navigator.languages);

export const t = (deutsch: string, englisch: string) => (sprache === "de" ? deutsch : englisch);

/** Übersetzt, was fest in `index.html` steht. `data-en` ersetzt den Text, `data-en-title` und so weiter ein Attribut. */
export function uebersetzeSeite() {
  document.documentElement.lang = sprache;
  if (sprache === "de") return;
  for (const e of document.querySelectorAll<HTMLElement>("[data-en]")) e.textContent = e.dataset.en!;
  for (const name of ["title", "aria-label", "placeholder", "content", "href"])
    for (const e of document.querySelectorAll(`[data-en-${name}]`)) e.setAttribute(name, e.getAttribute(`data-en-${name}`)!);
}
