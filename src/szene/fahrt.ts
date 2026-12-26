/**
 * Die Kamerafahrt. `stelle` läuft beim Scrollen von 0 bis 4:
 * 0 über den Wolken, 1 bis 2 Windrad, 2 bis 3 Solarfeld, 3 bis 4 Panorama.
 */
export type Pose = {
  ort: [number, number, number];
  ziel: [number, number, number];
  /** Höhe und Richtung der Sonne in Grad. Richtung 0 liegt genau vor der Kamera. */
  sonne: number;
  richtung: number;
  /** Wie dicht die Wolken sind, von 0 bis 1. */
  decke: number;
};

type Halt = [stelle: number, pose: Pose];

const halte: Halt[] = [
  [0, { ort: [-60, 505, 700], ziel: [-20, 452, -300], sonne: 4, richtung: 19, decke: 0.64 }],
  [0.45, { ort: [-40, 455, 560], ziel: [-10, 350, -200], sonne: 5, richtung: 10, decke: 0.67 }],
  [0.75, { ort: [-10, 330, 400], ziel: [0, 200, -60], sonne: 7, richtung: -8, decke: 0.7 }],
  [1, { ort: [40, 190, 280], ziel: [0, 112, 0], sonne: 9, richtung: -22, decke: 0.62 }],
  [1.3, { ort: [62, 74, 172], ziel: [0, 100, 0], sonne: 11, richtung: -28, decke: 0.55 }],
  [1.8, { ort: [-34, 46, 168], ziel: [0, 98, 0], sonne: 12, richtung: -26, decke: 0.5 }],
  [2, { ort: [180, 74, 150], ziel: [330, 34, -200], sonne: 11, richtung: -12, decke: 0.44 }],
  [2.3, { ort: [398, 34, 34], ziel: [414, 12, -110], sonne: 6, richtung: -3, decke: 0.4 }],
  [2.8, { ort: [430, 24, -30], ziel: [424, 3, -180], sonne: 11, richtung: -2, decke: 0.34 }],
  [3, { ort: [420, 88, 130], ziel: [440, 60, -500], sonne: 5, richtung: 4, decke: 0.4 }],
  [3.3, { ort: [250, 150, 430], ziel: [420, 88, -700], sonne: -4, richtung: 6, decke: 0.46 }],
  [4, { ort: [210, 176, 520], ziel: [420, 100, -700], sonne: -6, richtung: 7, decke: 0.46 }],
];

const alsZahlen = (p: Pose) => [...p.ort, ...p.ziel, p.sonne, p.richtung, p.decke];

/** Verbindet die Haltepunkte mit weichen Kurven (kubisch nach Hermite), damit nichts ruckt. */
export function poseAn(stelle: number): Pose {
  const s = Math.max(halte[0][0], Math.min(halte.at(-1)![0], stelle));
  const i = Math.max(0, Math.min(halte.length - 2, halte.findLastIndex(([h]) => h <= s)));
  const werte = (n: number) => alsZahlen(halte[Math.max(0, Math.min(halte.length - 1, n))][1]);
  const zeit = (n: number) => halte[Math.max(0, Math.min(halte.length - 1, n))][0];
  const breite = zeit(i + 1) - zeit(i);
  const t = (s - zeit(i)) / breite;
  const steigung = (n: number, k: number) => {
    const spanne = zeit(n + 1) - zeit(n - 1);
    return ((werte(n + 1)[k] - werte(n - 1)[k]) / spanne) * breite;
  };
  const a = werte(i);
  const b = werte(i + 1);
  const z = a.map((_, k) => {
    const [t2, t3] = [t * t, t * t * t];
    return (
      (2 * t3 - 3 * t2 + 1) * a[k] +
      (t3 - 2 * t2 + t) * steigung(i, k) +
      (3 * t2 - 2 * t3) * b[k] +
      (t3 - t2) * steigung(i + 1, k)
    );
  });
  return { ort: [z[0], z[1], z[2]], ziel: [z[3], z[4], z[5]], sonne: z[6], richtung: z[7], decke: z[8] };
}

/** Anteil von 0 bis 1, den `wert` auf dem Weg von `a` nach `b` geschafft hat. */
export function strecke(wert: number, a: number, b: number): number {
  return Math.max(0, Math.min(1, (wert - a) / (b - a)));
}

/** Weicher Anfang und weiches Ende. */
export const weich = (t: number) => t * t * (3 - 2 * t);

/** Höhe der Sonne über der Mitte Deutschlands in Grad, nachts negativ. */
export const sonnenhoehe = (zeit: number) => sonnenstand(zeit, 51.2, 10.4).hoehe;

/** Höhe und Himmelsrichtung der Sonne in Grad. 0 ist Süden, negativ ist Osten, positiv Westen. */
export function sonnenstand(zeit: number, breite: number, laenge: number): { hoehe: number; richtung: number } {
  const tage = zeit / 86_400 - 10_957.5; // Tage seit dem 1. Januar 2000, 12 Uhr
  const grad = Math.PI / 180;
  const mittel = (280.46 + 0.9856474 * tage) * grad;
  const anomalie = (357.528 + 0.9856003 * tage) * grad;
  const bahn = mittel + (1.915 * Math.sin(anomalie) + 0.02 * Math.sin(2 * anomalie)) * grad;
  const schiefe = 23.44 * grad;
  const deklination = Math.asin(Math.sin(schiefe) * Math.sin(bahn));
  const aufstieg = Math.atan2(Math.cos(schiefe) * Math.sin(bahn), Math.cos(bahn));
  const sternzeit = (280.46062 + 360.98564737 * tage + laenge) * grad;
  const stunde = sternzeit - aufstieg;
  const [b, d] = [breite * grad, deklination];
  const hoehe = Math.asin(Math.sin(b) * Math.sin(d) + Math.cos(b) * Math.cos(d) * Math.cos(stunde));
  const richtung = Math.atan2(Math.sin(stunde), Math.cos(stunde) * Math.sin(b) - Math.tan(d) * Math.cos(b));
  return { hoehe: hoehe / grad, richtung: richtung / grad };
}

/** Umdrehungen pro Minute. Unter 2,5 m/s steht ein Windrad, ab etwa 12 m/s dreht es voll. */
export const drehzahl = (wind: number) => 15 * weich(strecke(wind, 2, 12.5));
