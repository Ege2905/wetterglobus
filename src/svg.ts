type Merkmale = Record<string, string | number>;

export function svg<K extends keyof SVGElementTagNameMap>(
  name: K,
  merkmale: Merkmale = {},
  ...kinder: (Node | string)[]
): SVGElementTagNameMap[K] {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [schluessel, wert] of Object.entries(merkmale)) element.setAttribute(schluessel, String(wert));
  element.append(...kinder);
  return element;
}

export function html<K extends keyof HTMLElementTagNameMap>(
  name: K,
  merkmale: Merkmale = {},
  ...kinder: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(name);
  for (const [schluessel, wert] of Object.entries(merkmale)) element.setAttribute(schluessel, String(wert));
  element.append(...kinder);
  return element;
}

/** Runde Achsenwerte von 0 bis über den größten Wert, zum Beispiel 0, 20, 40, 60. */
export function achse(groesster: number, schritte: number): number[] {
  const roh = Math.max(groesster, 1) / schritte;
  const zehner = 10 ** Math.floor(Math.log10(roh));
  const schritt = [1, 2, 5, 10].find((f) => f * zehner >= roh)! * zehner;
  return Array.from({ length: Math.ceil(Math.max(groesster, 1) / schritt) + 1 }, (_, i) => i * schritt);
}

/** Zerlegt eine Liste an den Lücken in zusammenhängende Stücke [erste, letzte]. */
export function stuecke(liste: unknown[]): [number, number][] {
  const ergebnis: [number, number][] = [];
  liste.forEach((wert, i) => {
    if (wert === null) return;
    if (i > 0 && liste[i - 1] !== null) ergebnis.at(-1)![1] = i;
    else ergebnis.push([i, i]);
  });
  return ergebnis;
}
