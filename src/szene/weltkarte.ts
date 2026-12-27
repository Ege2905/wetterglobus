import { t } from "../sprache.ts";
import { feature, mesh } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import { weltdatei, weltgrenzen, type Weltstand, type Weltverzeichnis } from "../daten/orte.ts";
import { rasterIn, teileLand, type Gebiet } from "./gebiete.ts";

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

/** Länder über der Datumsgrenze laufen bis über 180° weiter. Deshalb zählt jeder Punkt auch eine Runde später. */
export const liegtIn = ({ kasten: [w, s, o, n], flaechen }: Pick<Land, "kasten" | "flaechen">, laenge: number, breite: number) =>
  breite >= s &&
  breite <= n &&
  [laenge, laenge + 360].some((l) => l >= w && l <= o && flaechen.some((f) => istInnen([l, breite], f)));

export const findeLand = (laender: Land[], laenge: number, breite: number): Land | null =>
  laender.find((land) => liegtIn(land, laenge, breite)) ?? null;

/** Springt eine Grenze von 180° auf −180°, zählt sie hier einfach weiter. Sonst stimmt „innen“ und „außen“ nicht. */
function ohneSprung(ring: Ring): Ring {
  let runde = 0;
  const glatt = ring.map(([l, b], i): [number, number] => {
    const schritt = i ? l - ring[i - 1][0] : 0;
    if (Math.abs(schritt) > 180) runde -= Math.sign(schritt) * 360;
    return [l + runde, b];
  });
  if (runde) return ring; // Die Antarktis geht einmal ganz herum.
  const versatz = glatt.some(([l]) => l < -180.01) ? 360 : 0;
  return versatz ? glatt.map(([l, b]) => [l + versatz, b]) : glatt;
}

export function leseLaender(topologie: Topology): Land[] {
  const sammlung = topologie.objects.laender as GeometryCollection<{ name: string }>;
  return feature(topologie, sammlung).features.flatMap(({ geometry: g, properties }) => {
    const roh = (g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []) as Ring[][];
    const flaechen = roh.map((f) => f.map(ohneSprung));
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

/** Der Zeitpunkt, der am nächsten an `jetzt` liegt. */
export const passendeZeit = (zeiten: number[], jetzt: number) => zeiten.reduce((a, b) => (Math.abs(b - jetzt) < Math.abs(a - jetzt) ? b : a));

async function holeStand(): Promise<Weltstand> {
  const { zeiten, lauf } = (await holeDatei("welt.json")) as Weltverzeichnis;
  return { zeit: passendeZeit(zeiten, Date.now() / 1000), lauf };
}

const holeBilder = (zeit: number) => Promise.all([bildpunkte(weltdatei("himmel", zeit)), bildpunkte(weltdatei("wind", zeit))]);

export class Weltkarte {
  stand: Weltstand;
  readonly laender: Land[];
  /** Alle Länder, die ganz großen in Teilen. */
  readonly gebiete: Gebiet[];
  private mittelwerte = new Map<Gebiet, Punktwetter | null>();
  /** Grenzlinien als Folgen von Längen- und Breitengrad. */
  readonly grenzen: Ring[];
  himmel: Bildpunkte;
  wind: Bildpunkte;

  private constructor(stand: Weltstand, laender: Land[], grenzen: Ring[], himmel: Bildpunkte, wind: Bildpunkte) {
    this.stand = stand;
    this.laender = laender;
    this.gebiete = laender.flatMap(teileLand);
    this.grenzen = grenzen;
    this.himmel = himmel;
    this.wind = wind;
  }

  static async lade(): Promise<Weltkarte> {
    const [[stand, [himmel, wind]], topologie] = await Promise.all([
      holeStand().then(async (s) => [s, await holeBilder(s.zeit)] as const),
      holeDatei("laender.json") as Promise<Topology>,
    ]);
    const sammlung = topologie.objects.laender as GeometryCollection<{ name: string }>;
    return new Weltkarte(stand, leseLaender(topologie), mesh(topologie, sammlung).coordinates as Ring[], himmel, wind);
  }

  /** Sieht nach, ob inzwischen eine andere Karte besser zur Uhrzeit passt. Meldet, ob sich etwas geändert hat. */
  async frischeAuf(): Promise<boolean> {
    const stand = await holeStand();
    if (stand.zeit === this.stand.zeit && stand.lauf === this.stand.lauf) return false;
    [this.himmel, this.wind] = await holeBilder(stand.zeit);
    this.stand = stand;
    this.mittelwerte.clear();
    return true;
  }

  istLand(laenge: number, breite: number): boolean {
    return findeLand(this.laender, laenge, breite) !== null;
  }

  windBei(laenge: number, breite: number): [ost: number, nord: number] {
    return [windwert(lies(this.wind, 0, laenge, breite)), windwert(lies(this.wind, 1, laenge, breite))];
  }

  wetterBei(laenge: number, breite: number): Punktwetter {
    return this.mittel([[laenge, breite]]);
  }

  /** Durchschnitt im ganzen Gebiet. `null`, wenn es zu klein für die Karte ist. */
  wetterIn(gebiet: Gebiet): Punktwetter | null {
    let wetter = this.mittelwerte.get(gebiet);
    if (wetter === undefined) {
      const punkte = rasterIn(gebiet);
      wetter = punkte.length ? this.mittel(punkte) : null;
      this.mittelwerte.set(gebiet, wetter);
    }
    return wetter;
  }

  private mittel(punkte: [number, number][]): Punktwetter {
    const [kalt, warm] = weltgrenzen.temperatur;
    const summe = { wolken: 0, niederschlag: 0, temperatur: 0, windtempo: 0, ost: 0, nord: 0, gewicht: 0 };
    for (const [laenge, breite] of punkte) {
      const [ost, nord] = this.windBei(laenge, breite);
      // Zu den Polen hin rücken die Längengrade zusammen, dort steht ein Punkt für weniger Fläche.
      const gewicht = Math.cos((breite * Math.PI) / 180);
      summe.gewicht += gewicht;
      summe.wolken += gewicht * lies(this.himmel, 0, laenge, breite);
      summe.niederschlag += gewicht * lies(this.himmel, 1, laenge, breite) ** 2 * weltgrenzen.niederschlag;
      summe.temperatur += gewicht * (kalt + lies(this.himmel, 2, laenge, breite) * (warm - kalt));
      summe.windtempo += gewicht * Math.hypot(ost, nord);
      summe.ost += gewicht * ost;
      summe.nord += gewicht * nord;
    }
    const { gewicht } = summe;
    return {
      wolken: summe.wolken / gewicht,
      niederschlag: summe.niederschlag / gewicht,
      temperatur: summe.temperatur / gewicht,
      windtempo: summe.windtempo / gewicht,
      // Beim Wind nennt man die Richtung, aus der er kommt.
      windrichtung: ((Math.atan2(-summe.ost, -summe.nord) * 180) / Math.PI + 360) % 360,
    };
  }
}

async function holeDatei(name: string): Promise<unknown> {
  const antwort = await fetch(`./wetter/${name}`, { cache: "no-cache" });
  if (!antwort.ok) throw new Error(`${name}: Status ${antwort.status}`);
  return antwort.json();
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

const HIMMELSRICHTUNGEN = [
  t("Nord", "the north"), t("Nordost", "the northeast"), t("Ost", "the east"), t("Südost", "the southeast"),
  t("Süd", "the south"), t("Südwest", "the southwest"), t("West", "the west"), t("Nordwest", "the northwest"),
];
export const himmelsrichtung = (grad: number) => HIMMELSRICHTUNGEN[Math.round(grad / 45) % 8];
