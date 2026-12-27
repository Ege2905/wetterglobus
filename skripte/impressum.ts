/**
 * Macht aus der Umgebungsvariable `IMPRESSUM_ANSCHRIFT` die Zeilen der Anschrift, getrennt durch Umbruch oder Komma.
 * Fehlt sie, kommt `undefined` heraus. Die Fehlermeldung nennt den Inhalt nicht, denn Bauprotokolle sind nicht für Adressen da.
 */
export function anschriftZeilen(roh: string | undefined): string[] | undefined {
  if (!roh?.trim()) return undefined;
  const zeilen = roh.split(/[\n,]/).map((zeile) => zeile.trim()).filter(Boolean);
  if (zeilen.length < 2) throw new Error("IMPRESSUM_ANSCHRIFT braucht Straße und Ort, getrennt durch ein Komma.");
  return zeilen;
}

/** Setzt die Anschrift in eine Seite ein. Ohne Anschrift verschwinden alle Verweise auf das Impressum. */
export function mitImpressum(seite: string, zeilen: string[] | undefined): string {
  if (!zeilen) return seite.replace(/<!--impressum-->.*?<!--\/impressum-->/gs, "");
  const sicher = zeilen.map((zeile) => zeile.replaceAll("&", "&amp;").replaceAll("<", "&lt;"));
  return seite.replace(/<!--\/?impressum-->/g, "").replace("<!--anschrift-->", () => sicher.join("<br />\n        "));
}
