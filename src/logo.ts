/** Das Logo: Der Planet steht still, „GLBES“ dreht sich als Ring darum. Alle Längen in Planetenradien. */
import { BUCHSTABEN, WORTBREITE } from "./logowort.ts";

const WOERTER = 4; // So oft steht das Wort auf dem Ring.
const RADIUS = 1.6;
const SCHRIFT = 0.6; // Höhe der Buchstaben
const ABSTAND = 5.5; // Von hier schaut man auf den Planeten. Näher heißt stärkere Perspektive.
const VON_OBEN = (18 * Math.PI) / 180;
const KIPPUNG = (-18 * Math.PI) / 180;
const UMDREHUNG = 26; // Sekunden
/** Ausschnitt um das Logo: Breite, Höhe und wie weit unter dem oberen Rand die Mitte des Planeten liegt. */
const [BREITE, HOEHE, MITTE] = [3.5, 2.34, 1.06];

const SCHRITT = (2 * Math.PI) / WOERTER;
const JE_EINHEIT = (SCHRITT * 0.87) / WORTBREITE; // Der Rest ist die Lücke zwischen zwei Wörtern.

/** Wo eine Stelle des Rings im Bild liegt. `winkel` 0 ist vorne, `v` geht von -0.5 (oben) bis 0.5 (unten). */
export function ringpunkt(winkel: number, v: number): [number, number] {
  const tief = RADIUS * Math.cos(winkel);
  const hoch = -v * SCHRIFT;
  // Was näher ist, erscheint größer.
  const nah = ABSTAND / (ABSTAND - tief * Math.cos(VON_OBEN) - hoch * Math.sin(VON_OBEN));
  const x = RADIUS * Math.sin(winkel) * nah;
  const y = (tief * Math.sin(VON_OBEN) - hoch * Math.cos(VON_OBEN)) * nah;
  return [x * Math.cos(KIPPUNG) - y * Math.sin(KIPPUNG), x * Math.sin(KIPPUNG) + y * Math.cos(KIPPUNG)];
}

/** Alle Buchstaben mit dem Winkel ihrer Mitte. */
const ring = Array.from({ length: WOERTER }, (_, wort) =>
  BUCHSTABEN.map((ringe) => {
    const breiten = ringe[0].filter((_, i) => i % 2 === 0);
    return { ringe, start: wort * SCHRITT, mitte: wort * SCHRITT + ((Math.min(...breiten) + Math.max(...breiten)) / 2) * JE_EINHEIT };
  }),
).flat();

export function zeichneLogo(stift: CanvasRenderingContext2D, drehung: number, farbe: string) {
  const { width, height } = stift.canvas;
  const r = width / BREITE;
  const [mx, my] = [width / 2, MITTE * r];
  const vorn = new Path2D();
  const hinten: [Path2D, number][] = [];
  for (const { ringe, start, mitte } of ring) {
    const vorne = Math.cos(mitte + drehung);
    let ziel = vorn;
    if (vorne <= 0) {
      // Hinter dem Planeten verblasst jeder Buchstabe nach und nach.
      const weg = Math.min(1, -vorne / 0.4);
      ziel = new Path2D();
      hinten.push([ziel, 1 - 0.6 * weg * weg * (3 - 2 * weg)]);
    }
    for (const umriss of ringe) {
      for (let i = 0; i < umriss.length; i += 2) {
        const [x, y] = ringpunkt(start + umriss[i] * JE_EINHEIT + drehung, umriss[i + 1]);
        if (i) ziel.lineTo(mx + x * r, my + y * r);
        else ziel.moveTo(mx + x * r, my + y * r);
      }
      ziel.closePath();
    }
  }

  stift.clearRect(0, 0, width, height);
  stift.fillStyle = farbe;
  // 1. Hinterer Teil: nur neben dem Planeten zu sehen.
  stift.save();
  const daneben = new Path2D();
  daneben.rect(0, 0, width, height);
  daneben.arc(mx, my, r * 1.045, 0, 7);
  stift.clip(daneben, "evenodd");
  for (const [buchstabe, deckt] of hinten) {
    stift.globalAlpha = deckt;
    stift.fill(buchstabe, "evenodd");
  }
  // 2. Feiner Abstand um die vorderen Buchstaben, damit sich vorn und hinten nicht vermischen.
  stift.globalAlpha = 1;
  stift.globalCompositeOperation = "destination-out";
  stift.lineWidth = r * 0.07;
  stift.lineJoin = "round";
  stift.fill(vorn);
  stift.stroke(vorn);
  stift.restore();
  // 3. Planet, darüber die vorderen Buchstaben. „xor“ kehrt sie vor dem Planeten um.
  const planet = new Path2D();
  planet.arc(mx, my, r, 0, 7);
  stift.fill(planet);
  stift.save();
  stift.globalCompositeOperation = "xor";
  stift.fill(vorn, "evenodd");
  stift.restore();
}

/** Lässt das Logo laufen, solange `sichtbar` ja sagt. Wer wenig Bewegung will, sieht es still. */
export function starteLogo(leinwand: HTMLCanvasElement, sichtbar: () => boolean) {
  const stift = leinwand.getContext("2d");
  if (!stift) return;
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  let drehung = 0;
  let zuletzt = 0;
  const zeichne = () => zeichneLogo(stift, drehung, getComputedStyle(leinwand).color);
  new ResizeObserver(() => {
    const breite = Math.round(leinwand.clientWidth * Math.min(3, devicePixelRatio || 1));
    if (!breite) return;
    leinwand.width = breite;
    leinwand.height = Math.round((breite * HOEHE) / BREITE);
    zeichne();
  }).observe(leinwand);
  const laufe = (jetzt: number) => {
    requestAnimationFrame(laufe);
    const vergangen = jetzt - zuletzt;
    if (vergangen < 30) return; // Gut 30 Bilder in der Sekunde reichen und schonen den Akku.
    zuletzt = jetzt;
    if (ruhig.matches || !leinwand.clientWidth || !sichtbar()) return;
    drehung = (drehung - (Math.min(vergangen, 100) / 1000 / UMDREHUNG) * 2 * Math.PI) % (2 * Math.PI);
    zeichne();
  };
  requestAnimationFrame(laufe);
}
