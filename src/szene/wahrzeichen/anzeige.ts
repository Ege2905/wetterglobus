import * as THREE from "three";
import type { Szenenwetter } from "../wetterlage.ts";

/** Muster für Werbung am Times Square: Die erfundene Marke Tavuro zeigt immer, was gerade zum Wetter passt. */

export type Motiv = "regen" | "kalt" | "sonne" | "trocken";

export function motivFuer({ regen, flocken, eis, kaelte, decke }: Szenenwetter, sonnenhoehe: number): Motiv {
  if (flocken > 0 || eis > 0) return "kalt";
  if (regen > 0) return "regen";
  if (kaelte > 0.8) return "kalt";
  // Nachts wirbt niemand für Sonnenbrillen.
  return decke < 0.55 && sonnenhoehe > 0 ? "sonne" : "trocken";
}

const GROSS = 1024;
/** Zwei Bilder nebeneinander: links für den Turm, rechts für die schmale Fahne. */
const formate = {
  turm: { x: 0, b: 599 },
  fahne: { x: 606, b: 398 },
};
export type Format = keyof typeof formate;
/** Der Ausschnitt eines Formats von 0 bis 1. */
export const ausschnitt = (format: Format) => ({ x: formate[format].x / GROSS, y: 0, b: formate[format].b / GROSS, h: 1 });

type Stift = CanvasRenderingContext2D;
type Entwurf = { oben: string; unten: string; zeilen: [string, string]; male: (s: Stift) => void };
const HELL = "#fff6e4";

/** Die Bilder sind um den Nullpunkt gemalt und etwa 200 Punkte breit. */
const entwuerfe: Record<Motiv, Entwurf> = {
  regen: { oben: "#0b2a8f", unten: "#041040", zeilen: ["LET IT", "POUR"], male: schirm },
  kalt: { oben: "#0e7f93", unten: "#04303f", zeilen: ["KEEP", "WARM"], male: muetze },
  sonne: { oben: "#ff9d1c", unten: "#e23a12", zeilen: ["HELLO", "SUN"], male: sonnenbrille },
  trocken: { oben: "#168a5b", unten: "#063c2c", zeilen: ["GO FOR", "A WALK"], male: schuh },
};

function schirm(s: Stift) {
  s.strokeStyle = HELL;
  s.lineWidth = 7;
  s.lineCap = "round";
  s.beginPath();
  s.moveTo(0, -84);
  s.lineTo(0, 74);
  s.arc(-15, 74, 15, 0, Math.PI);
  s.stroke();
  // Vier Bahnen von der Spitze bis zum gewellten Rand
  const farben = ["#e8a800", "#ffd02e", "#ffd02e", "#e8a800"];
  const rand = [-100, -48, 0, 48, 100];
  farben.forEach((farbe, i) => {
    const [a, b] = [rand[i], rand[i + 1]];
    s.fillStyle = farbe;
    s.beginPath();
    s.moveTo(0, -76);
    s.bezierCurveTo(a * 0.62, -74, a, -40, a, 10);
    s.quadraticCurveTo((a + b) / 2, -12, b, 10);
    s.bezierCurveTo(b, -40, b * 0.62, -74, 0, -76);
    s.fill();
  });
  s.fillStyle = "#7fb4ff";
  for (const [x, y] of [[-88, 50], [-58, 84], [48, 52], [84, 78], [-104, 100], [38, 104]]) {
    s.beginPath();
    s.moveTo(x, y - 17);
    s.bezierCurveTo(x + 10, y - 2, x + 8, y + 8, x, y + 8);
    s.bezierCurveTo(x - 8, y + 8, x - 10, y - 2, x, y - 17);
    s.fill();
  }
}

function muetze(s: Stift) {
  s.fillStyle = HELL;
  s.beginPath();
  s.arc(0, -84, 25, 0, 7);
  s.fill();
  s.save();
  s.beginPath();
  s.moveTo(-80, 40);
  s.bezierCurveTo(-80, -40, -46, -72, 0, -72);
  s.bezierCurveTo(46, -72, 80, -40, 80, 40);
  s.closePath();
  s.clip();
  s.fillStyle = "#e5322d";
  s.fillRect(-90, -80, 180, 130);
  // Gestricktes Zickzack
  s.strokeStyle = HELL;
  s.lineWidth = 9;
  for (const y of [-22, 8]) {
    s.beginPath();
    for (let i = 0; i <= 10; i++) s.lineTo(-90 + i * 18, y + (i % 2 ? -12 : 6));
    s.stroke();
  }
  s.restore();
  s.fillStyle = "#b51f22";
  s.beginPath();
  s.roundRect(-92, 34, 184, 46, 14);
  s.fill();
  s.strokeStyle = "#e5322d";
  s.lineWidth = 5;
  for (let x = -74; x <= 74; x += 18.5) { s.beginPath(); s.moveTo(x, 43); s.lineTo(x, 71); s.stroke(); }
}

function sonnenbrille(s: Stift) {
  s.fillStyle = "#ffe071";
  s.beginPath();
  s.arc(0, -6, 84, 0, 7);
  s.fill();
  s.strokeStyle = s.fillStyle = "#1c1016";
  s.lineWidth = 11;
  s.lineCap = "round";
  s.beginPath();
  s.moveTo(-18, -14);
  s.quadraticCurveTo(0, -28, 18, -14);
  s.stroke();
  for (const seite of [-1, 1]) {
    s.beginPath();
    s.moveTo(seite * 12, -26);
    s.lineTo(seite * 104, -32);
    s.bezierCurveTo(seite * 106, 26, seite * 88, 40, seite * 58, 40);
    s.bezierCurveTo(seite * 26, 40, seite * 14, 18, seite * 12, -26);
    s.fill();
  }
  // Spiegelung in den Gläsern
  s.strokeStyle = "#ff7a3c";
  s.lineWidth = 8;
  for (const x of [-78, 36]) { s.beginPath(); s.moveTo(x, 12); s.lineTo(x + 26, -14); s.stroke(); }
}

function schuh(s: Stift) {
  s.fillStyle = "#ffcf3d";
  s.beginPath();
  s.moveTo(-96, -48);
  s.quadraticCurveTo(-70, -32, -36, -56);
  s.bezierCurveTo(-16, -20, 24, 2, 66, 8);
  s.quadraticCurveTo(104, 14, 102, 44);
  s.lineTo(-98, 44);
  s.quadraticCurveTo(-90, 0, -96, -48);
  s.fill();
  s.fillStyle = HELL;
  s.beginPath();
  s.roundRect(-104, 40, 212, 24, 12);
  s.fill();
  s.strokeStyle = "#0a4a35";
  s.lineWidth = 8;
  s.lineCap = "round";
  for (const [x, y] of [[-24, -34], [-6, -20], [14, -9]]) { s.beginPath(); s.moveTo(x, y); s.lineTo(x - 17, y + 20); s.stroke(); }
  s.beginPath();
  s.moveTo(-76, 24);
  s.quadraticCurveTo(-30, 30, 30, 18);
  s.stroke();
}

/** Die Bilder der Marke. Neu gemalt wird nur, wenn sich Motiv oder Temperatur ändern. */
export class Anzeige {
  readonly bild: THREE.CanvasTexture;
  private stift: Stift;
  private zuletzt = "";

  constructor() {
    const leinwand = document.createElement("canvas");
    leinwand.width = leinwand.height = GROSS;
    this.stift = leinwand.getContext("2d")!;
    this.bild = new THREE.CanvasTexture(leinwand);
    this.bild.colorSpace = THREE.SRGBColorSpace;
    this.bild.anisotropy = 8;
  }

  /** `grad` ist die Temperatur als Text. In der Beispielansicht ist er leer. */
  zeige(motiv: Motiv, grad: string) {
    if (this.zuletzt === motiv + grad) return;
    this.zuletzt = motiv + grad;
    for (const { x, b } of Object.values(formate)) {
      this.stift.save();
      this.stift.beginPath();
      this.stift.rect(x, 0, b, GROSS);
      this.stift.clip();
      this.stift.translate(x + b / 2, 0);
      maleFormat(this.stift, b, entwuerfe[motiv], grad);
      this.stift.restore();
    }
    this.bild.needsUpdate = true;
  }
}

function maleFormat(s: Stift, b: number, { oben, unten, zeilen, male }: Entwurf, grad: string) {
  const verlauf = s.createLinearGradient(0, 0, 0, GROSS);
  verlauf.addColorStop(0, oben);
  verlauf.addColorStop(1, unten);
  s.fillStyle = verlauf;
  s.fillRect(-b / 2, 0, b, GROSS);
  s.textAlign = "center";
  s.textBaseline = "alphabetic";
  /** Schreibt so groß, wie es in Breite und Höhe passt. */
  const schreibe = (text: string, y: number, hoechstens: number, breite = 0.84) => {
    s.font = '800 100px "Hanken Grotesk Variable", sans-serif';
    const gross = Math.min(hoechstens, (100 * b * breite) / s.measureText(text).width);
    s.font = s.font.replace("100px", `${gross}px`);
    s.fillText(text, 0, y);
  };
  s.fillStyle = HELL;
  schreibe("TAVURO", 128, 96, 0.76);
  if (grad) schreibe(grad, 300, 165);
  s.save();
  s.translate(0, grad ? 525 : 430);
  s.scale(b / 262, b / 262);
  male(s);
  s.restore();
  s.fillStyle = HELL;
  schreibe(zeilen[0], 830, 140);
  schreibe(zeilen[1], 965, 140);
}
