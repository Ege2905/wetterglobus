import type { Wetterort } from "./daten/orte.ts";
import { html } from "./svg.ts";

/** Andere Namen, unter denen man eine Stadt suchen könnte. */
const auchBekanntAls: Record<string, string> = {
  "New York": "NYC USA Amerika Manhattan", "San Francisco": "USA Amerika Kalifornien", London: "England Großbritannien UK",
  München: "Munich", Köln: "Cologne", Westerland: "Sylt", Rom: "Rome Roma", Lissabon: "Lisbon", Wien: "Vienna", Prag: "Prague Praha",
  Warschau: "Warsaw", Kopenhagen: "Copenhagen", Athen: "Athens", Moskau: "Moscow", Kairo: "Cairo", Kapstadt: "Cape Town",
  Peking: "Beijing", Tokio: "Tokyo", Singapur: "Singapore", Dubai: "VAE Emirate", "Mexiko-Stadt": "Mexico City", Mumbai: "Bombay",
};

/** Klein, ohne Akzente: „Zürich“ wird „zurich“. */
const schlicht = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ß/g, "ss");
/** Umlaute findet man auch als ae, oe und ue. */
const umschrieben = (text: string) => schlicht(text.toLowerCase().normalize("NFC").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue"));
const beide = (text: string) => `${schlicht(text)} ${umschrieben(text)}`;

/** Passende Städte, die besten zuerst: Name, andere Namen, Land, Wahrzeichen. Ohne Eingabe kommen alle, das gewählte Land vorne. */
export function sucheStaedte<T extends Wetterort>(eingabe: string, orte: T[], land?: string, bild: (name: string) => string = () => ""): T[] {
  const frage = schlicht(eingabe.trim());
  const rang = (o: T): number => {
    if (!frage) return o.land === land ? 0 : 1;
    const felder = [o.name, auchBekanntAls[o.name] ?? "", o.land, bild(o.name)].map(beide);
    if (felder[0].startsWith(frage)) return 0;
    const amWortanfang = felder.findIndex((f) => ` ${f}`.replace(/-/g, " ").includes(` ${frage}`));
    if (amWortanfang >= 0) return 1 + amWortanfang;
    return felder[0].includes(frage) ? 5 : Infinity;
  };
  return orte
    .map((o) => ({ o, r: rang(o) }))
    .filter(({ r }) => r < Infinity)
    .sort((a, b) => a.r - b.r || a.o.name.localeCompare(b.o.name, "de"))
    .map(({ o }) => o);
}

type Auftrag<T> = { orte: () => T[]; land: () => string | undefined; bild: (name: string) => string; waehle: (ort: T) => void };

/** Verbindet das Suchfeld mit seiner Trefferliste. Bedienbar mit Maus, Finger und Tasten. */
export function verbindeSuche<T extends Wetterort>(feld: HTMLInputElement, liste: HTMLElement, { orte, land, bild, waehle }: Auftrag<T>) {
  let treffer: T[] = [];
  let aktiv = 0;

  const schliesse = () => {
    liste.hidden = true;
    feld.setAttribute("aria-expanded", "false");
    feld.removeAttribute("aria-activedescendant");
  };
  const markiere = (nummer: number) => {
    aktiv = nummer;
    [...liste.querySelectorAll("[role=option]")].forEach((e, i) => {
      e.setAttribute("aria-selected", String(i === aktiv));
      if (i === aktiv) e.scrollIntoView({ block: "nearest" });
    });
    if (treffer.length) feld.setAttribute("aria-activedescendant", `treffer-${aktiv}`);
    else feld.removeAttribute("aria-activedescendant");
  };
  const zeige = () => {
    treffer = sucheStaedte(feld.value, orte(), land(), bild);
    liste.replaceChildren(
      ...treffer.map((o, i) => html("li", { role: "option", id: `treffer-${i}`, "aria-selected": "false", "data-nummer": i }, o.name, html("span", {}, o.land))),
      ...(treffer.length ? [] : [html("li", { class: "leer", role: "presentation" }, "Keine Stadt gefunden")]),
    );
    liste.hidden = false;
    feld.setAttribute("aria-expanded", "true");
    markiere(0);
  };
  const nimm = (ort: T | undefined) => {
    if (!ort) return;
    feld.value = "";
    schliesse();
    feld.blur();
    waehle(ort);
  };

  feld.addEventListener("focus", zeige);
  feld.addEventListener("click", () => liste.hidden && zeige());
  feld.addEventListener("input", zeige);
  feld.addEventListener("blur", schliesse);
  feld.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (liste.hidden) zeige();
      else if (treffer.length) markiere((aktiv + (e.key === "ArrowDown" ? 1 : -1) + treffer.length) % treffer.length);
    } else if (e.key === "Enter" && !liste.hidden) nimm(treffer[aktiv]);
    else if (e.key === "Escape") schliesse();
  });
  // Sonst verliert das Feld beim Antippen den Fokus und die Liste ist zu, bevor der Klick ankommt.
  liste.addEventListener("pointerdown", (e) => e.pointerType === "mouse" && e.preventDefault());
  liste.addEventListener("mousedown", (e) => e.preventDefault());
  liste.addEventListener("click", (e) => {
    const zeile = (e.target as Element).closest<HTMLElement>("[data-nummer]");
    if (zeile) nimm(treffer[Number(zeile.dataset.nummer)]);
  });
}
