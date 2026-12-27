import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { bilder, laender, staedte } from "./daten/englisch.ts";
import { wetterorte } from "./daten/orte.ts";
import { waehleSprache } from "./sprache.ts";
import { bauplaene } from "./szene/wahrzeichen/index.ts";

const lies = (pfad: string) => readFileSync(new URL(`../${pfad}`, import.meta.url), "utf8");

it("nimmt die eigene Wahl vor der Sprache des Browsers", () => {
  expect(waehleSprache("en", ["de-DE"])).toBe("en");
  expect(waehleSprache("quatsch", ["de-DE"])).toBe("de");
});

it("nimmt die erste Sprache des Browsers, die es gibt, sonst Englisch", () => {
  expect(waehleSprache(null, ["de-AT", "en"])).toBe("de");
  expect(waehleSprache(null, ["fr-FR", "de", "en"])).toBe("de");
  expect(waehleSprache(null, ["fr-FR", "ja"])).toBe("en");
  expect(waehleSprache(null, [])).toBe("en");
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
