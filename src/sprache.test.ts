import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bilder, laender, staedte } from "./daten/englisch.ts";
import { codetexte } from "./daten/lage.ts";
import { wetterorte } from "./daten/orte.ts";
import { fuelle, sprachen, waehleSprache, woerterbuecher } from "./sprache.ts";
import { bauplaene } from "./szene/wahrzeichen/index.ts";

const lies = (pfad: string) => readFileSync(new URL(`../${pfad}`, import.meta.url), "utf8");

it("nimmt die eigene Wahl vor der Sprache des Browsers", () => {
  expect(waehleSprache("en", ["de-DE"])).toBe("en");
  expect(waehleSprache("quatsch", ["de-DE"])).toBe("de");
});

it("nimmt die erste Sprache des Browsers, die es gibt, sonst Englisch", () => {
  expect(waehleSprache(null, ["de-AT", "en"])).toBe("de");
  expect(waehleSprache(null, ["nl-NL", "de", "en"])).toBe("de");
  expect(waehleSprache(null, ["zh-Hant-TW", "en"])).toBe("zh");
  expect(waehleSprache(null, ["nl-NL", "sv"])).toBe("en");
  expect(waehleSprache(null, [])).toBe("en");
});

it("setzt Werte an die Stelle, an der sie in der Sprache stehen", () => {
  expect(fuelle("{0} aus {1}", ["22 km/h", "Südwest"])).toBe("22 km/h aus Südwest");
  expect(fuelle("{1}の風 {0}", ["22 km/h", "南西"])).toBe("南西の風 22 km/h");
});

/** Alle englischen Texte aus Code und `index.html`. Sie sind die Stichwörter der Wörterbücher. */
const stichwoerter = new Set(codetexte.map(([, , englisch]) => englisch));
for (const [, art, text] of lies("index.html").matchAll(/data-en(-[a-z-]+)?="([^"]*)"/g)) if (art !== "-href" && text !== "GLBES") stichwoerter.add(text);
for (const ordner of ["src", "src/daten", "src/szene"])
  for (const datei of readdirSync(new URL(`../${ordner}`, import.meta.url)).filter((name) => /\.ts$/.test(name) && !/test|^sprache/.test(name)))
    for (const [, text] of lies(`${ordner}/${datei}`).matchAll(/\bt\(\s*"[^"]*",\s*"([^"]+)"/g)) stichwoerter.add(text);

describe.each(Object.keys(sprachen).filter((s) => s !== "de" && s !== "en") as (keyof typeof sprachen)[])("Wörterbuch %s", (s) => {
  it("hat jeden Text, mit denselben Platzhaltern, und nichts Überflüssiges", async () => {
    const { texte } = await woerterbuecher[s]!();
    expect([...stichwoerter].filter((wort) => !texte[wort]?.trim())).toEqual([]);
    expect(Object.keys(texte).filter((wort) => !stichwoerter.has(wort))).toEqual([]);
    const platzhalter = (text: string) => (text.match(/\{\d\}/g) ?? []).sort().join();
    expect(Object.entries(texte).filter(([wort, text]) => platzhalter(wort) !== platzhalter(text))).toEqual([]);
  });

  it("nennt jede Stadt und jedes Land", async () => {
    const { namen } = await woerterbuecher[s]!();
    expect(wetterorte.filter(({ name, land }) => !namen.staedte[name] || !namen.laender[land])).toEqual([]);
  });
});

it("übersetzt nur Städte, Länder und Bilder, die es gibt", () => {
  const karte = JSON.parse(lies("public/wetter/laender.json")) as { objects: { laender: { geometries: { properties: { name: string } }[] } } };
  const bekannt = new Set([...karte.objects.laender.geometries.map((g) => g.properties.name), ...wetterorte.map((o) => o.land)]);
  const namen = new Set(wetterorte.map((o) => o.name));
  expect(Object.keys(laender).filter((name) => !bekannt.has(name))).toEqual([]);
  expect([...Object.keys(staedte), ...Object.keys(bilder)].filter((name) => !namen.has(name))).toEqual([]);
});

it("hat zu jeder Stadt eine englische Bildbeschreibung", () => {
  const deutsch = wetterorte.filter(({ name }) => !(name in bilder) && / (und|mit|vor|am|im|über|auf|der|des) |[äöüß]/.test(bauplaene[name].bild));
  expect(deutsch.map((o) => o.name)).toEqual([]);
});

it("hat zu jedem festen Text der Startseite eine englische Fassung", () => {
  const ohne = [...lies("index.html").matchAll(/<(?:span|h1|h2|button|summary|label|title)\b([^>]*)>\s*([A-Za-zÄÖÜäöü])/g)].filter(([, merkmale]) => !/data-en=|lang=/.test(merkmale));
  expect(ohne.map(([text]) => text)).toEqual([]);
  for (const [text, name] of lies("index.html").matchAll(/<[^>]*?\s(title|placeholder|aria-label)="[^>]*>/g)) expect(text).toContain(`data-en-${name}=`);
});
