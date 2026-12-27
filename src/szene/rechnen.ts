/** Anteil von 0 bis 1, den `wert` auf dem Weg von `a` nach `b` geschafft hat. */
export function strecke(wert: number, a: number, b: number): number {
  return Math.max(0, Math.min(1, (wert - a) / (b - a)));
}

/** Weicher Anfang und weiches Ende. */
export const weich = (t: number) => t * t * (3 - 2 * t);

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
