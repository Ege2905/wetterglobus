import type { Ort } from "./orte.ts";

type Punkt = Pick<Ort, "breite" | "laenge">;

/** Rundet auf 0,05 Grad. Das sind höchstens 4 Kilometer daneben: genau genug fürs Wetter, zu ungenau für eine Adresse. */
export const runde = ({ breite, laenge }: Punkt): Punkt => {
  const grob = (grad: number) => Math.round(grad * 20) / 20;
  return { breite: grob(breite), laenge: grob(laenge) };
};

/** Entfernung in Kilometern auf der Erdkugel. */
export function entfernung(a: Punkt, b: Punkt): number {
  const rad = Math.PI / 180;
  const halb = (grad: number) => Math.sin((grad * rad) / 2) ** 2;
  const h = halb(b.breite - a.breite) + Math.cos(a.breite * rad) * Math.cos(b.breite * rad) * halb(b.laenge - a.laenge);
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export const naechster = <T extends Punkt>(punkt: Punkt, orte: T[]): T =>
  orte.reduce((a, b) => (entfernung(punkt, b) < entfernung(punkt, a) ? b : a));

/** Fragt den Browser nach dem Standort. Der fragt vorher um Erlaubnis. Weiter geht es nur mit dem gerundeten Punkt. */
export const holeStandort = () =>
  new Promise<Punkt>((fertig, fehler) => {
    if (!navigator.geolocation) return fehler(new Error("Kein Standort in diesem Browser"));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => fertig(runde({ breite: coords.latitude, laenge: coords.longitude })),
      fehler,
      { timeout: 15_000, maximumAge: 10 * 60_000 },
    );
  });
