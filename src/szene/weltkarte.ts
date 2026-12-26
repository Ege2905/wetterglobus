import { feature, mesh } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import { weltgrenzen, type Weltstand } from "../daten/orte.ts";

type Ring = [number, number][];
export type Land = { name: string; flaechen: Ring[][]; kasten: [number, number, number, number] };
export type Punktwetter = { wolken: number; niederschlag: number; temperatur: number; windtempo: number; windrichtung: number };

export type Bildpunkte = { breite: number; hoehe: number; daten: Uint8ClampedArray };

/** Liegt ein Punkt in einer Fläche? Gezählt wird, wie oft ein Strahl nach Osten den Rand kreuzt. */
export function istInnen([laenge, breite]: [number, number], ringe: Ring[]): boolean {
  let innen = false;
  for (const ring of ringe)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [[ax, ay], [bx, by]] = [ring[i], ring[j]];
      if (ay > breite !== by > breite && laenge < ((bx - ax) * (breite - ay)) / (by - ay) + ax) innen = !innen;
    }
  return innen;
}

export function findeLand(laender: Land[], laenge: number, breite: number): Land | null {
  return (
    laender.find(
      ({ kasten: [w, s, o, n], flaechen }) =>
        laenge >= w && laenge <= o && breite >= s && breite <= n && flaechen.some((f) => istInnen([laenge, breite], f)),
    ) ?? null
  );
}

export function leseLaender(topologie: Topology): Land[] {
  const sammlung = topologie.objects.laender as GeometryCollection<{ name: string }>;
  return feature(topologie, sammlung).features.flatMap(({ geometry: g, properties }) => {
    const flaechen = (g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []) as Ring[][];
    if (!flaechen.length) return [];
    const alle = flaechen.flatMap((f) => f[0]);
    const grenze = (k: 0 | 1, wahl: (a: number, b: number) => number) => alle.reduce((w, p) => wahl(w, p[k]), alle[0][k]);
    return [{
      name: properties.name,
      flaechen,
      kasten: [grenze(0, Math.min), grenze(1, Math.min), grenze(0, Math.max), grenze(1, Math.max)] as Land["kasten"],
    }];
  });
}

/** Liest einen Wert zwischen vier Bildpunkten. Links ist 180° West, oben der Nordpol. */
export function lies(bild: Bildpunkte, kanal: number, laenge: number, breite: number): number {
  const x = ((((laenge + 180) / 360) * bild.breite) % bild.breite + bild.breite) % bild.breite;
  const y = Math.max(0, Math.min(bild.hoehe - 1, ((90 - breite) / 180) * (bild.hoehe - 1)));
  const [x0, y0] = [Math.floor(x), Math.min(bild.hoehe - 2, Math.floor(y))];
  const [fx, fy] = [x - x0, y - y0];
  const wert = (i: number, k: number) => bild.daten[((y0 + k) * bild.breite + ((x0 + i) % bild.breite)) * 4 + kanal];
  return ((wert(0, 0) * (1 - fx) + wert(1, 0) * fx) * (1 - fy) + (wert(0, 1) * (1 - fx) + wert(1, 1) * fx) * fy) / 255;
}

const windwert = (byte: number) => (byte - 0.5) * 2 * weltgrenzen.wind;

export class Weltkarte {
  readonly stand: Weltstand;
  readonly laender: Land[];
  /** Grenzlinien als Folgen von Längen- und Breitengrad. */
  readonly grenzen: Ring[];
  readonly himmel: Bildpunkte;
  readonly wind: Bildpunkte;

  private constructor(stand: Weltstand, laender: Land[], grenzen: Ring[], himmel: Bildpunkte, wind: Bildpunkte) {
    this.stand = stand;
    this.laender = laender;
    this.grenzen = grenzen;
    this.himmel = himmel;
    this.wind = wind;
  }

  static async lade(): Promise<Weltkarte> {
    const json = async (name: string) => {
      const antwort = await fetch(`./wetter/${name}`, { cache: "no-cache" });
      if (!antwort.ok) throw new Error(`${name}: Status ${antwort.status}`);
      return (await antwort.json()) as unknown;
    };
    const [stand, topologie, himmel, wind] = await Promise.all([
      json("welt.json") as Promise<Weltstand>,
      json("laender.json") as Promise<Topology>,
      bildpunkte("welt-himmel.png"),
      bildpunkte("welt-wind.png"),
    ]);
    const sammlung = topologie.objects.laender as GeometryCollection<{ name: string }>;
    return new Weltkarte(stand, leseLaender(topologie), mesh(topologie, sammlung).coordinates as Ring[], himmel, wind);
  }

  istLand(laenge: number, breite: number): boolean {
    return findeLand(this.laender, laenge, breite) !== null;
  }

  windBei(laenge: number, breite: number): [ost: number, nord: number] {
    return [windwert(lies(this.wind, 0, laenge, breite)), windwert(lies(this.wind, 1, laenge, breite))];
  }

  wetterBei(laenge: number, breite: number): Punktwetter {
    const [ost, nord] = this.windBei(laenge, breite);
    const [kalt, warm] = weltgrenzen.temperatur;
    return {
      wolken: lies(this.himmel, 0, laenge, breite),
      niederschlag: lies(this.himmel, 1, laenge, breite) ** 2 * weltgrenzen.niederschlag,
      temperatur: kalt + lies(this.himmel, 2, laenge, breite) * (warm - kalt),
      windtempo: Math.hypot(ost, nord),
      // Beim Wind nennt man die Richtung, aus der er kommt.
      windrichtung: ((Math.atan2(-ost, -nord) * 180) / Math.PI + 360) % 360,
    };
  }
}

async function bildpunkte(name: string): Promise<Bildpunkte> {
  const antwort = await fetch(`./wetter/${name}`, { cache: "no-cache" });
  if (!antwort.ok) throw new Error(`${name}: Status ${antwort.status}`);
  // Ohne Farbanpassung, denn die Farben sind hier Messwerte.
  const bild = await createImageBitmap(await antwort.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const leinwand = new OffscreenCanvas(bild.width, bild.height);
  const stift = leinwand.getContext("2d", { willReadFrequently: true })!;
  stift.drawImage(bild, 0, 0);
  return { breite: bild.width, hoehe: bild.height, daten: stift.getImageData(0, 0, bild.width, bild.height).data };
}

const HIMMELSRICHTUNGEN = ["Nord", "Nordost", "Ost", "Südost", "Süd", "Südwest", "West", "Nordwest"];
export const himmelsrichtung = (grad: number) => HIMMELSRICHTUNGEN[Math.round(grad / 45) % 8];
