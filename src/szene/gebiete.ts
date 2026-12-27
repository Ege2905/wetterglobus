import { liegtIn, type Land } from "./weltkarte.ts";

type Punkt = [number, number];

/** Ein Land oder ein Teil davon. Das ist es, was auf dem Globus unter der Maus leuchtet. */
export type Gebiet = {
  name: string;
  /** Name des ganzen Landes, zum Beispiel für die Städtesuche. */
  land: string;
  kasten: Land["kasten"];
  umriss: Punkt[][];
  flaechen: Punkt[][][];
  /** Liegt der Längengrad im Streifen dieses Teils? */
  imStreifen: (laenge: number) => boolean;
};

/** Sehr große Länder werden an zwei Längengraden geteilt, denn ein Mittelwert für alles sagt dort wenig aus. */
const schnitte: Record<string, [number, number]> = {
  Russland: [60, 105], // Ural, dann etwa der Baikalsee
  Kanada: [-102, -79],
  "Vereinigte Staaten": [-104, -87],
  China: [97, 112],
  Brasilien: [-56, -46],
  Australien: [129, 141],
};
const TEILE = ["West", "Zentral", "Ost"];

/** Alaska und Hawaii liegen weit weg vom Rest und haben ganz anderes Wetter. */
function abseits(land: string, [laenge, breite]: Punkt): string | null {
  if (land !== "Vereinigte Staaten") return null;
  if (breite > 50 && (laenge < -129 || laenge > 170)) return "Alaska";
  return breite < 30 && laenge < -150 ? "Hawaii" : null;
}

export function teileLand(land: Land): Gebiet[] {
  // Die Karte führt manche fernen Inselchen als eigenen Eintrag mit demselben Namen. Die bleiben ganz.
  const schnitt = land.kasten[2] - land.kasten[0] > 20 && schnitte[land.name];
  if (!schnitt) {
    const { name, kasten, flaechen } = land;
    return [{ name, land: name, kasten, umriss: flaechen.flat(), flaechen, imStreifen: () => true }];
  }
  // Russland reicht über die Datumsgrenze. Der Zipfel dahinter gehört zum Osten.
  const ostwaerts = (laenge: number) => (land.name === "Russland" && laenge < 0 ? laenge + 360 : laenge);
  const teilVon = (laenge: number) => schnitt.filter((grenze) => ostwaerts(laenge) >= grenze).length;

  const inseln = new Map<string, Punkt[][][]>();
  const festland: Punkt[][][] = [];
  for (const flaeche of land.flaechen) {
    const name = abseits(land.name, flaeche[0][0]);
    if (name) inseln.set(name, [...(inseln.get(name) ?? []), flaeche]);
    else festland.push(flaeche);
  }
  const gebiet = (name: string, flaechen: Punkt[][][], umriss: Punkt[][], imStreifen: Gebiet["imStreifen"]): Gebiet => ({
    name,
    land: land.name,
    kasten: kastenUm(umriss),
    umriss,
    flaechen,
    imStreifen,
  });
  return [
    ...TEILE.map((teil, nummer) =>
      gebiet(`${land.name} ${teil}`, festland, schneide(festland.flat(), schnitt, nummer, teilVon), (l) => teilVon(l) === nummer),
    ),
    ...[...inseln].map(([name, flaechen]) => gebiet(name, flaechen, flaechen.flat(), () => true)),
  ];
}

/** Umriss eines Teils: die Grenze des Landes in diesem Streifen und dazu die Schnittlinien. */
function schneide(ringe: Punkt[][], schnitt: [number, number], nummer: number, teilVon: (laenge: number) => number): Punkt[][] {
  const umriss: Punkt[][] = [];
  const treffer = new Map<number, number[]>(schnitt.map((grenze) => [grenze, []]));
  for (const ring of ringe) {
    let zug: Punkt[] = [];
    const beende = () => {
      if (zug.length > 1) umriss.push(zug);
      zug = [];
    };
    for (let i = 1; i < ring.length; i++) {
      const [a, b] = [ring[i - 1], ring[i]];
      // Eine Kante kann beide Schnitte kreuzen. Dann zerfällt sie in drei Stücke.
      const ecken: Punkt[] = [a];
      if (Math.abs(a[0] - b[0]) < 180)
        for (const grenze of a[0] < b[0] ? schnitt : [...schnitt].reverse())
          if (a[0] < grenze !== b[0] < grenze) {
            const breite = a[1] + ((b[1] - a[1]) * (grenze - a[0])) / (b[0] - a[0]);
            ecken.push([grenze, breite]);
            treffer.get(grenze)!.push(breite);
          }
      ecken.push(b);
      for (let k = 1; k < ecken.length; k++) {
        if (teilVon((ecken[k - 1][0] + ecken[k][0]) / 2) !== nummer) beende();
        else if (zug.length) zug.push(ecken[k]);
        else zug = [ecken[k - 1], ecken[k]];
      }
    }
    beende();
  }
  // Nach Breite sortiert, liegt zwischen dem ersten und zweiten Treffer Land, zwischen dem zweiten und dritten nicht, und so weiter.
  for (const grenze of [schnitt[nummer - 1], schnitt[nummer]]) {
    const breiten = [...(treffer.get(grenze) ?? [])].sort((a, b) => a - b);
    for (let i = 0; i + 1 < breiten.length; i += 2) umriss.push(meridian(grenze, breiten[i], breiten[i + 1]));
  }
  return umriss;
}

/** In kleinen Schritten, sonst liefe die Linie durch die Kugel statt darüber. */
function meridian(laenge: number, von: number, bis: number): Punkt[] {
  const schritte = Math.max(1, Math.ceil(bis - von));
  return Array.from({ length: schritte + 1 }, (_, i) => [laenge, von + ((bis - von) * i) / schritte]);
}

function kastenUm(linien: Punkt[][]): Land["kasten"] {
  const kasten: Land["kasten"] = [Infinity, 90, -Infinity, -90];
  for (const [l, b] of linien.flat()) {
    kasten[0] = Math.min(kasten[0], l);
    kasten[1] = Math.min(kasten[1], b);
    kasten[2] = Math.max(kasten[2], l);
    kasten[3] = Math.max(kasten[3], b);
  }
  return kasten;
}

export const enthaelt = (gebiet: Gebiet, laenge: number, breite: number) =>
  gebiet.imStreifen(laenge) && liegtIn(gebiet, laenge, breite);

export function findeGebiet(gebiete: Gebiet[], laenge: number, breite: number): Gebiet | null {
  return gebiete.find((gebiet) => enthaelt(gebiet, laenge, breite)) ?? null;
}

/**
 * Punkte in gleichmäßigem Abstand im Gebiet. Bei winzigen Ländern kann die Liste leer sein.
 * Jede Zeile wird nur einmal mit den Grenzen verglichen. Für jeden Punkt einzeln würde Russland spürbar ruckeln.
 */
export function rasterIn({ kasten: [w, s, o, n], flaechen, imStreifen }: Gebiet): Punkt[] {
  const abstand = Math.max(0.1, Math.min(1.5, Math.min(o - w, n - s) / 12));
  const punkte: Punkt[] = [];
  const ringe = flaechen.flat();
  for (let b = s + abstand / 2; b < n; b += abstand) {
    const kreuzungen: number[] = [];
    for (const ring of ringe)
      for (let i = 1; i < ring.length; i++) {
        const [[ax, ay], [bx, by]] = [ring[i - 1], ring[i]];
        if (ay > b !== by > b) kreuzungen.push(ax + ((bx - ax) * (b - ay)) / (by - ay));
      }
    kreuzungen.sort((a, b) => a - b);
    let vorbei = 0;
    for (let l = w + abstand / 2; l < o; l += abstand) {
      while (kreuzungen[vorbei] < l) vorbei++;
      // Nach einer ungeraden Zahl von Grenzen ist man im Land.
      if (vorbei % 2 && imStreifen(l)) punkte.push([l, b]);
    }
  }
  return punkte;
}
