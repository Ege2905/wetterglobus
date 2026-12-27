import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { anschriftZeilen, mitImpressum } from "../skripte/impressum.ts";

const lies = (pfad: string) => readFileSync(new URL(`../${pfad}`, import.meta.url), "utf8");
const verweisend = ["index.html", "datenschutz/index.html", "lizenzen/index.html", "en/privacy/index.html", "en/licenses/index.html"];

describe("Impressum", () => {
  it("trennt die Anschrift an Komma und Umbruch", () => {
    expect(anschriftZeilen("Musterweg 1, 12345 Musterstadt")).toEqual(["Musterweg 1", "12345 Musterstadt"]);
    expect(anschriftZeilen("Musterweg 1\r\n12345 Musterstadt\n")).toEqual(["Musterweg 1", "12345 Musterstadt"]);
  });

  it("erkennt eine fehlende Anschrift", () => {
    expect(anschriftZeilen(undefined)).toBeUndefined();
    expect(anschriftZeilen("  ")).toBeUndefined();
  });

  it("verrät eine unvollständige Anschrift nicht im Bauprotokoll", () => {
    expect(() => anschriftZeilen("Geheimweg 1")).toThrow(/^(?!.*Geheimweg).*Komma/);
  });

  it("setzt die Anschrift als reinen Text ein", () => {
    const seite = mitImpressum(lies("impressum/index.html"), ["<b>Weg</b> $& 1", "12345 Musterstadt"]);
    expect(seite).toContain("&lt;b>Weg&lt;/b> $&amp; 1<br />");
    expect(seite).not.toContain("<!--anschrift-->");
  });

  it.each(verweisend)("verweist in %s nur mit Anschrift auf das Impressum", (pfad) => {
    expect(mitImpressum(lies(pfad), ["Musterweg 1", "12345 Musterstadt"])).toMatch(/href="[./]+\/(impressum|legal-notice)\/"/);
    expect(mitImpressum(lies(pfad), undefined)).not.toMatch(/impressum|legal-notice/i);
  });

  it.each(["impressum/index.html", "en/legal-notice/index.html"])("nennt in %s die Anschrift und bittet Suchmaschinen, sie nicht aufzunehmen", (pfad) => {
    expect(lies(pfad)).toContain("<!--anschrift-->");
    expect(lies(pfad)).toContain('name="robots" content="noindex');
  });
});
