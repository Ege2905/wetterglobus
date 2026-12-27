import { gemerkt } from "./gemerkt.ts";

/** Alle Sprachen der Seite, so wie sie sich selbst nennen, und wie der Browser Datum und Zahlen darin schreibt. */
export const sprachen = {
  de: { name: "Deutsch", gebiet: "de-DE" },
  en: { name: "English", gebiet: "en-GB" },
  es: { name: "Español", gebiet: "es-ES" },
  fr: { name: "Français", gebiet: "fr-FR" },
  pt: { name: "Português", gebiet: "pt-BR" },
  tr: { name: "Türkçe", gebiet: "tr-TR" },
  ru: { name: "Русский", gebiet: "ru-RU" },
  ar: { name: "العربية", gebiet: "ar-u-ca-gregory-nu-latn" },
  hi: { name: "हिन्दी", gebiet: "hi-IN-u-nu-latn" },
  zh: { name: "中文", gebiet: "zh-CN" },
  ja: { name: "日本語", gebiet: "ja-JP" },
  ko: { name: "한국어", gebiet: "ko-KR" },
} as const;
export type Sprache = keyof typeof sprachen;

export type Woerterbuch = { texte: Record<string, string>; namen: { staedte: Record<string, string>; laender: Record<string, string> } };
/** Deutsch und Englisch stehen direkt im Code. Jede andere Sprache ist eine eigene Datei, geladen wird nur die gewählte. */
export const woerterbuecher: Partial<Record<Sprache, () => Promise<Woerterbuch>>> = {
  es: () => import("./sprachen/es.ts"),
  fr: () => import("./sprachen/fr.ts"),
  pt: () => import("./sprachen/pt.ts"),
  tr: () => import("./sprachen/tr.ts"),
  ru: () => import("./sprachen/ru.ts"),
  ar: () => import("./sprachen/ar.ts"),
  hi: () => import("./sprachen/hi.ts"),
  zh: () => import("./sprachen/zh.ts"),
  ja: () => import("./sprachen/ja.ts"),
  ko: () => import("./sprachen/ko.ts"),
};

/** Die eigene Wahl geht vor. Sonst zählt die erste Sprache des Browsers, die es hier gibt, und wenn keine passt, Englisch. */
export function waehleSprache(gemerkt: string | null, browser: readonly string[]): Sprache {
  const kuerzel = [gemerkt ?? "", ...browser].map((s) => s.toLowerCase().split("-")[0]);
  return kuerzel.find((s): s is Sprache => Object.hasOwn(sprachen, s)) ?? "en";
}

/** Ohne Browser, also in Tests und Skripten, ist alles deutsch. */
export const sprache: Sprache = typeof document === "undefined" ? "de" : waehleSprache(gemerkt("sprache"), navigator.languages);
export const gebiet = sprachen[sprache].gebiet;

/** Klappt das Laden nicht, ist die Seite englisch. */
export const woerterbuch =
  (await woerterbuecher[sprache]?.().catch((fehler: unknown) => {
    console.warn("Keine Übersetzung.", fehler);
    return null;
  })) ?? null;

/** Setzt Werte ein: Aus „{0} aus {1}“ wird „22 km/h aus Südwest“. */
export const fuelle = (text: string, werte: string[]) => text.replace(/\{(\d)\}/g, (_, nummer) => werte[Number(nummer)] ?? "");

/** Auf Arabisch würden Werte wie „22 km/h“ sonst umgedreht. Die zwei unsichtbaren Zeichen halten sie zusammen. */
const gerahmt = (wert: string) => (sprache === "ar" ? `\u2068${wert}\u2069` : wert);

/** Der englische Text ist zugleich das Stichwort im Wörterbuch. */
export const t = (deutsch: string, englisch: string, ...werte: string[]) =>
  fuelle(sprache === "de" ? deutsch : (woerterbuch?.texte[englisch] ?? englisch), werte.map(gerahmt));

/** Übersetzt, was fest in `index.html` steht. `data-en` ersetzt den Text, `data-en-title` und so weiter ein Attribut. */
export function uebersetzeSeite() {
  document.documentElement.lang = sprache === "zh" ? "zh-CN" : sprache;
  if (sprache === "de") return;
  for (const e of document.querySelectorAll<HTMLElement>("[data-en]")) e.textContent = t("", e.dataset.en!);
  for (const name of ["title", "aria-label", "placeholder", "content", "href"])
    for (const e of document.querySelectorAll(`[data-en-${name}]`)) e.setAttribute(name, t("", e.getAttribute(`data-en-${name}`)!));
}
