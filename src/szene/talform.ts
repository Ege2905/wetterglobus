/** Form des Tals auf der Wetterseite: vorne ein Ufer, in der Mitte ein See, dahinter Hügel oder Berge. */
export const SEE = { z: -235, radius: 205, streckung: 1.35 };
/** So hoch liegt der Platz, auf dem die Kamera steht, über dem See. */
export const UFERHOEHE = 4.2;

/** Was vor der Kamera liegt: See, Land, gepflasterter Platz oder offenes Meer. */
export type Grund = "see" | "land" | "platz" | "meer";
/** Ohne See ist die Mulde bis zu dieser Höhe aufgefüllt. */
export const LANDHOEHE = 4.05;
/**
 * Wie der Boden direkt vor der Kamera geformt ist: wie gewachsen, als breiter flacher Strand
 * oder eben für Straßen und Plätze. Bei "kai" ragt die Ebene bis zu einer Mauer ins Wasser.
 */
export type Vorne = "natur" | "strand" | "eben" | "kai";

const glatt = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function streu(x: number, z: number) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Weiches Rauschen von 0 bis 1. */
function rausche(x: number, z: number) {
  const [ix, iz] = [Math.floor(x), Math.floor(z)];
  const [fx, fz] = [x - ix, z - iz].map((f) => f * f * (3 - 2 * f));
  const oben = streu(ix, iz) * (1 - fx) + streu(ix + 1, iz) * fx;
  const unten = streu(ix, iz + 1) * (1 - fx) + streu(ix + 1, iz + 1) * fx;
  return oben * (1 - fz) + unten * fz;
}

/** Mehrere Größen übereinander. Mit `grat` entstehen scharfe Kämme wie bei Bergen. */
function schichten(x: number, z: number, anzahl: number, grat = false) {
  let [summe, staerke, gesamt, gewicht] = [0, 1, 0, 1];
  for (let i = 0; i < anzahl; i++) {
    let wert = rausche(x, z);
    if (grat) {
      wert = (1 - Math.abs(wert * 2 - 1)) ** 2 * gewicht;
      gewicht = Math.min(1, wert * 1.8);
    }
    summe += wert * staerke;
    gesamt += staerke;
    staerke *= 0.5;
    [x, z] = [x * 1.62 - z * 1.18 + 7.3, x * 1.18 + z * 1.62 + 3.1];
  }
  return summe / gesamt;
}

/** Der Weg zum See schlängelt sich leicht. */
export const wegmitte = (z: number) => Math.sin(z * 0.11) * 1.1;

/** Abstand vom See, 1 ist das Ufer. */
export function seeabstand(x: number, z: number) {
  return Math.hypot(x / SEE.streckung, z - SEE.z) / SEE.radius + (schichten(x * 0.011, z * 0.011, 2) - 0.5) * 0.16 * glatt(12, 60, Math.hypot(x, z));
}

/** Höhe des Bodens. `berge` geht von 0 (flaches Land, damit man die Stadt sieht) bis 1 (Hochgebirge dahinter). */
export function talhoehe(x: number, z: number, berge: number): number {
  const e = seeabstand(x, z);
  if (e < 1) return -5 * glatt(1, 0.8, e) - 0.05;
  const weite = Math.hypot(x, z);
  const platz = glatt(9, 40, weite); // Um die Kamera ist der Boden fast eben.
  const ufer = UFERHOEHE * glatt(1, 1.13, e);
  const buckel = (schichten(x * 0.045, z * 0.045, 3) - 0.5) * 3 * platz * glatt(1, 1.1, e);
  const weg = -0.12 * Math.exp(-(((x - wegmitte(z)) / 1.3) ** 2)) * glatt(1, 1.05, e);
  const huegel = glatt(1.3, 5.5, e) * (3 + 12 * schichten(x * 0.0022, z * 0.0022, 4)) - glatt(1.3, 2, e);
  const gebirge = berge > 0 ? glatt(1000, 2700, weite) * (120 + 1150 * schichten(x * 0.00085 + 4.2, z * 0.00085, 7, true)) : 0;
  return ufer + buckel + weg + Math.max(0, huegel) + gebirge * berge;
}

/** Wie weit ein Ort vom flachen Land entfernt ist: 0 mitten darin, 1 im Hügelland. */
const huegelland = (x: number, z: number) => glatt(1.3, 1.5, Math.hypot(x / SEE.streckung, z - SEE.z) / SEE.radius);

/** Flacher Strand: Vorne liegt eine Düne, das Wasser beginnt rund 50 Meter vor der Kamera. */
export function strandhoehe(x: number, z: number): number {
  const d = z + 52 - 4.5 * Math.sin(x * 0.034 + 1) - 1.8 * Math.sin(x * 0.11);
  if (d < 0) return Math.max(-5, d * 0.07);
  const t = Math.min(1, d / 56);
  return LANDHOEHE * (0.42 * t + 0.58 * t * t * (3 - 2 * t));
}
/** Dieselbe Rechnung für die Grafikkarte. */
export const strandform = /* glsl */ `
float strandhoehe(vec2 p) {
  float d = p.y + 52.0 - 4.5 * sin(p.x * 0.034 + 1.0) - 1.8 * sin(p.x * 0.11);
  float t = clamp(d / 56.0, 0.0, 1.0);
  return d < 0.0 ? max(-5.0, d * 0.07) : ${LANDHOEHE} * (0.42 * t + 0.58 * t * t * (3.0 - 2.0 * t));
}
`;

/** Höhe des Bodens, auf dem Menschen und Tiere gehen. */
export function gehhoehe(x: number, z: number, grund: Grund, vorne: Vorne): number {
  if (vorne === "strand") return strandhoehe(x, z);
  if (vorne !== "natur") return LANDHOEHE;
  return standhoehe(x, z, grund);
}

/** Höhe, auf der Gebäude stehen. Im Meer ist das der Wasserspiegel. */
export function standhoehe(x: number, z: number, grund: Grund): number {
  if (grund === "meer" && z < -30) return 0;
  const tal = talhoehe(x, z, 0);
  return grund === "land" || grund === "platz" ? LANDHOEHE + (Math.max(tal, LANDHOEHE) - LANDHOEHE) * huegelland(x, z) : tal;
}
