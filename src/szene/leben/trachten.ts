import type { Farbe } from "./form.ts";
import { kleidung, stuecke, type Stueck } from "./figur.ts";

const farben = {
  bunt: [[0.46, 0.05, 0.04], [0.04, 0.13, 0.36], [0.5, 0.33, 0.04], [0.06, 0.24, 0.12], [0.42, 0.14, 0.24], [0.05, 0.28, 0.32], [0.52, 0.5, 0.46], [0.5, 0.2, 0.05], [0.25, 0.1, 0.32]],
  ruhig: [[0.05, 0.07, 0.12], [0.16, 0.16, 0.17], [0.32, 0.29, 0.24], [0.44, 0.43, 0.4], [0.1, 0.13, 0.09], [0.24, 0.08, 0.06], [0.1, 0.2, 0.32], [0.03, 0.03, 0.035], [0.3, 0.22, 0.14]],
  dunkel: [[0.02, 0.02, 0.024], [0.035, 0.04, 0.06], [0.07, 0.07, 0.075], [0.06, 0.045, 0.035]],
  schwarz: [[0.012, 0.012, 0.014], [0.018, 0.018, 0.022]],
  weiss: [[0.56, 0.55, 0.52], [0.6, 0.59, 0.56], [0.5, 0.47, 0.41]],
  pastell: [[0.5, 0.36, 0.37], [0.34, 0.43, 0.5], [0.5, 0.46, 0.32], [0.38, 0.47, 0.38], [0.44, 0.38, 0.5], [0.55, 0.53, 0.5]],
  jeans: [[0.05, 0.085, 0.16], [0.09, 0.14, 0.23], [0.03, 0.045, 0.08], [0.16, 0.22, 0.31]],
  erde: [[0.26, 0.17, 0.09], [0.34, 0.26, 0.16], [0.17, 0.1, 0.06], [0.4, 0.33, 0.22], [0.2, 0.18, 0.11]],
  sari: [[0.56, 0.05, 0.12], [0.58, 0.28, 0.02], [0.5, 0.03, 0.28], [0.02, 0.28, 0.26], [0.1, 0.12, 0.46], [0.56, 0.42, 0.04], [0.06, 0.3, 0.08], [0.36, 0.05, 0.34]],
  wachs: [[0.56, 0.3, 0.02], [0.04, 0.2, 0.42], [0.5, 0.07, 0.03], [0.04, 0.3, 0.18], [0.44, 0.06, 0.26], [0.54, 0.46, 0.06], [0.2, 0.06, 0.32]],
  indigo: [[0.03, 0.05, 0.19], [0.05, 0.1, 0.3], [0.02, 0.03, 0.09]],
  rot: [[0.46, 0.03, 0.03], [0.4, 0.05, 0.08], [0.5, 0.1, 0.03]],
  moench: [[0.56, 0.22, 0.02], [0.52, 0.17, 0.02]],
} satisfies Record<string, Farbe[]>;
type Palette = keyof typeof farben;

/** Ein Anzug: Gewicht, Stücke, Farben für oben, unten und Beiwerk. `m`, `f` oder `a` für alle. */
type Anzug = [gewicht: number, wer: "m" | "f" | "a", stuecke: Stueck[], oben: Palette, unten: Palette, zier: Palette];

const heute: Anzug[] = [
  [4, "a", ["kurzarm"], "bunt", "jeans", "bunt"], [3, "a", [], "ruhig", "jeans", "ruhig"], [2, "a", ["kurzarm", "kurz"], "bunt", "ruhig", "bunt"],
  [2, "f", ["rock", "kurzarm"], "ruhig", "bunt", "bunt"], [1.5, "f", ["rock", "kurzarm", "muster"], "pastell", "pastell", "bunt"], [2, "m", [], "dunkel", "dunkel", "ruhig"],
];
const buero: Anzug[] = [[3, "m", [], "dunkel", "dunkel", "rot"], [2, "f", ["rock"], "dunkel", "dunkel", "ruhig"], [2, "f", ["mantel"], "ruhig", "dunkel", "ruhig"], [2, "m", [], "weiss", "dunkel", "ruhig"]];
const sommer: Anzug[] = [[5, "a", ["kurzarm", "kurz"], "bunt", "ruhig", "bunt"], [3, "f", ["rock", "kurzarm", "muster"], "bunt", "bunt", "bunt"], [2, "a", ["kurzarm", "kurz", "kappe"], "pastell", "jeans", "bunt"], [2, "a", ["kurzarm", "hut"], "pastell", "ruhig", "erde"], [2, "m", ["kurzarm", "kurz", "muster"], "bunt", "ruhig", "bunt"]];
export const wandern: Anzug[] = [[4, "a", ["rucksack"], "bunt", "ruhig", "bunt"], [3, "a", ["rucksack", "kappe", "kurzarm"], "bunt", "erde", "bunt"], [2, "a", ["rucksack", "hut"], "ruhig", "erde", "erde"], [2, "a", ["kurzarm", "kurz", "rucksack"], "bunt", "erde", "bunt"]];

type Haut = "hell" | "oliv" | "braun" | "dunkel" | "asien";
const haeute: Record<Haut, Farbe[]> = {
  hell: [[0.56, 0.36, 0.27], [0.5, 0.31, 0.22], [0.6, 0.41, 0.32]],
  oliv: [[0.42, 0.25, 0.16], [0.46, 0.28, 0.19], [0.36, 0.2, 0.12]],
  braun: [[0.24, 0.12, 0.065], [0.3, 0.16, 0.09], [0.19, 0.09, 0.05]],
  dunkel: [[0.085, 0.043, 0.026], [0.12, 0.062, 0.037], [0.06, 0.031, 0.021]],
  asien: [[0.5, 0.32, 0.2], [0.44, 0.27, 0.16], [0.54, 0.36, 0.24]],
};
const haare: Record<"hell" | "dunkel", Farbe[]> = {
  hell: [[0.05, 0.026, 0.013], [0.13, 0.07, 0.03], [0.3, 0.19, 0.08], [0.02, 0.014, 0.01], [0.2, 0.06, 0.02], [0.3, 0.29, 0.28]],
  dunkel: [[0.01, 0.008, 0.007], [0.014, 0.01, 0.008], [0.02, 0.013, 0.01], [0.2, 0.19, 0.18]],
};

type Tracht = { haut: Partial<Record<Haut, number>>; heute: number; eigen?: Anzug[]; heutig?: Anzug[]; bart?: number; hell?: boolean; kopftuch?: number };

export const trachten = {
  europa: { haut: { hell: 8, oliv: 2, dunkel: 1, asien: 1 }, heute: 1, heutig: [...heute, ...buero], hell: true, bart: 0.25 },
  sueden: { haut: { hell: 4, oliv: 6, dunkel: 1 }, heute: 1, heutig: [...heute, ...sommer], bart: 0.25 },
  balkan: { haut: { hell: 6, oliv: 4 }, heute: 1, bart: 0.25, hell: true },
  tuerkei: { haut: { hell: 3, oliv: 7 }, heute: 1, bart: 0.4, kopftuch: 0.35 },
  levante: { haut: { oliv: 8, hell: 2, braun: 1 }, heute: 0.75, bart: 0.5, kopftuch: 0.6, eigen: [[2, "m", ["gewand", "tuch"], "weiss", "weiss", "weiss"], [2, "f", ["gewand", "tuch"], "schwarz", "schwarz", "bunt"], [2, "f", ["gewand", "tuch"], "ruhig", "ruhig", "pastell"]] },
  golf: { haut: { oliv: 5, braun: 5, hell: 1 }, heute: 0.35, bart: 0.6, kopftuch: 0.7, eigen: [[5, "m", ["gewand", "tuch"], "weiss", "weiss", "weiss"], [1.5, "m", ["gewand", "tuch"], "weiss", "weiss", "rot"], [5, "f", ["gewand", "tuch"], "schwarz", "schwarz", "schwarz"]] },
  oman: { haut: { oliv: 4, braun: 6 }, heute: 0.3, bart: 0.6, kopftuch: 0.8, eigen: [[5, "m", ["gewand", "turban"], "weiss", "weiss", "bunt"], [2, "m", ["gewand", "turban"], "pastell", "pastell", "sari"], [5, "f", ["gewand", "tuch"], "schwarz", "schwarz", "sari"]] },
  iran: { haut: { oliv: 8, hell: 2 }, heute: 0.8, bart: 0.45, kopftuch: 1, eigen: [[4, "f", ["gewand", "tuch"], "schwarz", "schwarz", "schwarz"], [1, "m", ["gewand", "turban"], "erde", "erde", "weiss"]] },
  afghanistan: { haut: { oliv: 7, braun: 2 }, heute: 0.1, bart: 0.85, kopftuch: 1, eigen: [[4, "m", ["mantel", "turban"], "erde", "erde", "weiss"], [2, "m", ["mantel", "muetze"], "weiss", "weiss", "erde"], [4, "f", ["gewand", "tuch"], "indigo", "indigo", "indigo"]] },
  pakistan: { haut: { braun: 7, oliv: 3 }, heute: 0.2, bart: 0.5, kopftuch: 0.8, eigen: [[4, "m", ["mantel"], "weiss", "weiss", "ruhig"], [3, "m", ["mantel"], "erde", "erde", "ruhig"], [2, "m", ["mantel", "muetze"], "ruhig", "ruhig", "weiss"], [5, "f", ["mantel", "schal", "muster"], "sari", "pastell", "sari"]] },
  indien: { haut: { braun: 9, dunkel: 1 }, heute: 0.35, bart: 0.4, eigen: [[7, "f", ["gewand", "schal", "muster"], "sari", "sari", "sari"], [3, "f", ["mantel", "schal"], "sari", "pastell", "sari"], [4, "m", ["mantel"], "weiss", "weiss", "rot"], [2, "m", ["turban"], "ruhig", "ruhig", "sari"], [1, "f", ["gewand", "korb"], "sari", "sari", "erde"]] },
  punjab: { haut: { braun: 9 }, heute: 0.2, bart: 0.9, eigen: [[8, "m", ["mantel", "turban"], "weiss", "weiss", "sari"], [4, "m", ["turban"], "ruhig", "ruhig", "moench"], [7, "f", ["mantel", "tuch"], "sari", "pastell", "sari"]] },
  himalaya: { haut: { asien: 5, braun: 5 }, heute: 0.5, eigen: [[3, "m", ["gewand"], "rot", "rot", "moench"], [3, "f", ["gewand", "schal"], "sari", "dunkel", "sari"], [3, "m", ["mantel", "muetze"], "erde", "erde", "bunt"]] },
  tibet: { haut: { asien: 4, braun: 5 }, heute: 0.3, eigen: [[4, "m", ["gewand"], "rot", "rot", "rot"], [4, "a", ["gewand", "hut", "muster"], "dunkel", "dunkel", "sari"]] },
  lanka: { haut: { braun: 7, dunkel: 3 }, heute: 0.5, eigen: [[3, "f", ["gewand", "schal"], "sari", "sari", "sari"], [3, "m", ["gewand", "kurzarm"], "weiss", "weiss", "ruhig"], [1, "m", ["gewand"], "moench", "moench", "moench"]] },
  suedostasien: { haut: { asien: 6, braun: 5 }, heute: 0.75, eigen: [[2, "m", ["gewand", "kurzarm"], "moench", "moench", "moench"], [2, "f", ["gewand", "kurzarm", "muster"], "pastell", "sari", "sari"], [2, "a", ["kegelhut"], "ruhig", "dunkel", "bunt"]] },
  burma: { haut: { asien: 5, braun: 6 }, heute: 0.2, eigen: [[5, "m", ["gewand", "kurzarm"], "weiss", "wachs", "ruhig"], [5, "f", ["gewand", "kurzarm", "muster"], "pastell", "sari", "sari"], [2, "m", ["gewand"], "rot", "rot", "rot"]] },
  vietnam: { haut: { asien: 9 }, heute: 0.65, eigen: [[4, "f", ["gewand", "kegelhut"], "weiss", "weiss", "bunt"], [3, "a", ["kegelhut"], "ruhig", "dunkel", "ruhig"], [2, "f", ["mantel"], "sari", "weiss", "sari"]] },
  malaiisch: { haut: { asien: 5, braun: 6 }, heute: 0.65, kopftuch: 0.65, eigen: [[4, "f", ["gewand", "tuch"], "pastell", "sari", "pastell"], [3, "m", ["kurzarm", "muster", "kappe"], "wachs", "dunkel", "dunkel"]] },
  bali: { haut: { asien: 4, braun: 6 }, heute: 0.4, eigen: [[4, "f", ["gewand", "korb"], "sari", "wachs", "erde"], [4, "m", ["gewand", "turban"], "weiss", "wachs", "weiss"]] },
  china: { haut: { asien: 1 }, heute: 1, heutig: [...heute, ...buero] },
  japan: { haut: { asien: 1 }, heute: 0.92, heutig: [...heute, ...buero, ...buero], eigen: [[4, "f", ["gewand", "dutt", "muster"], "sari", "sari", "rot"], [1, "m", ["gewand"], "dunkel", "dunkel", "ruhig"]] },
  korea: { haut: { asien: 1 }, heute: 0.9, heutig: [...heute, ...buero], eigen: [[4, "f", ["gewand", "dutt"], "pastell", "sari", "rot"], [1, "m", ["gewand", "hut"], "pastell", "pastell", "schwarz"]] },
  mongolei: { haut: { asien: 6, braun: 2 }, heute: 0.4, eigen: [[5, "m", ["gewand", "muetze"], "sari", "sari", "erde"], [4, "f", ["gewand", "hut"], "sari", "sari", "sari"]] },
  steppe: { haut: { asien: 4, oliv: 4, hell: 2 }, heute: 0.7, eigen: [[3, "m", ["mantel", "muetze"], "ruhig", "dunkel", "weiss"], [4, "f", ["gewand", "tuch", "muster"], "sari", "sari", "sari"]] },
  maghreb: { haut: { oliv: 8, braun: 3 }, heute: 0.5, bart: 0.5, kopftuch: 0.6, eigen: [[5, "m", ["gewand"], "erde", "erde", "ruhig"], [2, "m", ["gewand", "muetze"], "weiss", "weiss", "rot"], [5, "f", ["gewand", "tuch"], "pastell", "pastell", "sari"]] },
  sahara: { haut: { dunkel: 6, braun: 5 }, heute: 0.08, bart: 0.3, kopftuch: 0.8, eigen: [[6, "m", ["gewand", "turban"], "indigo", "indigo", "indigo"], [3, "m", ["gewand", "turban"], "weiss", "weiss", "weiss"], [5, "f", ["gewand", "tuch", "muster"], "wachs", "wachs", "wachs"]] },
  nil: { haut: { braun: 6, dunkel: 4 }, heute: 0.35, bart: 0.35, kopftuch: 0.8, eigen: [[6, "m", ["gewand", "turban"], "weiss", "weiss", "weiss"], [5, "f", ["gewand", "tuch"], "sari", "sari", "sari"]] },
  horn: { haut: { braun: 5, dunkel: 5 }, heute: 0.5, kopftuch: 0.4, eigen: [[5, "f", ["gewand", "tuch"], "weiss", "weiss", "weiss"], [4, "m", ["schal"], "weiss", "erde", "weiss"]] },
  westafrika: { haut: { dunkel: 1 }, heute: 0.42, kopftuch: 0.15, eigen: [[5, "f", ["gewand", "turban", "muster", "kurzarm"], "wachs", "wachs", "wachs"], [3, "f", ["gewand", "korb", "muster", "kurzarm"], "wachs", "wachs", "bunt"], [4, "m", ["gewand", "muster"], "wachs", "wachs", "wachs"], [2, "m", ["gewand", "muetze"], "pastell", "pastell", "weiss"]] },
  ostafrika: { haut: { dunkel: 1 }, heute: 0.7, kopftuch: 0.15, eigen: [[5, "f", ["gewand", "kurzarm", "muster"], "wachs", "wachs", "wachs"], [2, "f", ["gewand", "korb", "kurzarm"], "wachs", "wachs", "bunt"]] },
  massai: { haut: { dunkel: 1 }, heute: 0.3, eigen: [[5, "m", ["poncho"], "rot", "rot", "rot"], [3, "f", ["gewand", "poncho"], "rot", "indigo", "sari"]] },
  suedafrika: { haut: { dunkel: 7, braun: 2, hell: 2 }, heute: 0.85, eigen: [[2, "f", ["gewand", "turban", "muster"], "wachs", "wachs", "wachs"]] },
  lesotho: { haut: { dunkel: 1 }, heute: 0.3, eigen: [[6, "a", ["poncho", "kegelhut"], "ruhig", "dunkel", "bunt"], [3, "a", ["poncho", "muetze"], "ruhig", "dunkel", "bunt"]] },
  nordamerika: { haut: { hell: 6, dunkel: 2, asien: 1, oliv: 2, braun: 1 }, heute: 1, heutig: [...heute, ...buero, [3, "a", ["kurzarm", "kappe"], "bunt", "jeans", "bunt"]], hell: true, bart: 0.25 },
  cowboy: { haut: { hell: 6, oliv: 4, dunkel: 1 }, heute: 0.7, hell: true, bart: 0.35, eigen: [[4, "m", ["hut"], "ruhig", "jeans", "erde"], [2, "f", ["hut", "rock"], "pastell", "jeans", "erde"]] },
  latein: { haut: { oliv: 6, braun: 5, hell: 2, dunkel: 1 }, heute: 0.92, heutig: [...heute, ...sommer], eigen: [[3, "m", ["hut", "kurzarm"], "weiss", "ruhig", "erde"], [3, "f", ["rock", "schal", "muster"], "bunt", "sari", "sari"]] },
  brasilien: { haut: { oliv: 4, braun: 4, hell: 3, dunkel: 3 }, heute: 1, heutig: [...sommer, ...heute] },
  maya: { haut: { braun: 7, oliv: 3 }, heute: 0.45, eigen: [[5, "f", ["gewand", "muster"], "sari", "indigo", "sari"], [2, "f", ["gewand", "korb", "muster"], "sari", "indigo", "sari"], [3, "m", ["hut"], "weiss", "erde", "erde"]] },
  anden: { haut: { braun: 7, oliv: 3 }, heute: 0.4, eigen: [[5, "f", ["rock", "schal", "hut"], "bunt", "sari", "dunkel"], [4, "m", ["poncho", "hut"], "ruhig", "dunkel", "rot"], [3, "a", ["poncho", "muetze"], "ruhig", "dunkel", "sari"]] },
  karibik: { haut: { dunkel: 6, braun: 4, oliv: 1, hell: 1 }, heute: 1, heutig: [...sommer, ...sommer, ...heute] },
  pazifik: { haut: { braun: 8, dunkel: 2, asien: 1 }, heute: 0.45, eigen: [[5, "f", ["gewand", "muster", "kurzarm"], "wachs", "wachs", "bunt"], [5, "m", ["rock", "kurzarm", "muster"], "wachs", "wachs", "bunt"]] },
  melanesien: { haut: { dunkel: 8, braun: 2 }, heute: 0.6, eigen: [[5, "f", ["gewand", "muster", "kurzarm"], "wachs", "wachs", "bunt"], [2, "m", ["kurz", "kurzarm"], "wachs", "erde", "bunt"]] },
  australien: { haut: { hell: 7, asien: 2, oliv: 1, braun: 1 }, heute: 1, heutig: [...heute, ...sommer], hell: true },
  outback: { haut: { hell: 6, dunkel: 3 }, heute: 0.4, heutig: sommer, hell: true, eigen: [[5, "a", ["hut", "kurzarm", "kurz"], "erde", "erde", "erde"]] },
  arktis: { haut: { asien: 6, hell: 3 }, heute: 0.2, hell: true, eigen: [[5, "a", ["muetze", "mantel"], "bunt", "dunkel", "bunt"], [2, "a", ["poncho", "muetze"], "ruhig", "dunkel", "rot"]] },
  russland: { haut: { hell: 9, asien: 1 }, heute: 1, hell: true, heutig: [...heute, ...buero, [2, "f", ["mantel", "tuch"], "ruhig", "dunkel", "sari"], [2, "m", ["muetze", "mantel"], "dunkel", "dunkel", "erde"]] },
} satisfies Record<string, Tracht>;
export type Trachtname = keyof typeof trachten;

const kaltweg = ["kurz", "kurzarm", "hut", "kegelhut"].reduce((s, n) => s | (1 << stuecke[n as Stueck]), 0);

/** Aussehen einer Person: Masken für warm und kalt, Farben. */
export type Aussehen = { warm: number; kalt: number; oben: Farbe; unten: Farbe; zier: Farbe; haut: Farbe; haar: Farbe; frau: boolean };

/** Würfelt eine Person aus. `strand` zieht Badesachen an, `anlass` erzwingt eigene Anzüge. */
export function wuerfle(name: Trachtname, zufall: () => number, anlass?: "strand" | "wandern" | "sport"): Aussehen {
  const t: Tracht = trachten[name];
  const einer = <T>(liste: readonly T[]) => liste[Math.floor(zufall() * liste.length)];
  const frau = zufall() < 0.5;
  const passt = ([, wer]: Anzug) => wer === "a" || wer === (frau ? "f" : "m");
  let kandidaten = (anlass === "strand" ? ([[1, "a", ["kurz", "kurzarm"], "bunt", "bunt", "bunt"]] as Anzug[]) : anlass === "sport" ? ([[1, "a", ["kurz", "kurzarm"], "bunt", "dunkel", "bunt"]] as Anzug[]) : anlass === "wandern" ? wandern : zufall() < t.heute ? (t.heutig ?? heute) : (t.eigen ?? heute)).filter(passt);
  // Manche Trachten gibt es hier nur für Frauen oder nur für Männer. Die anderen tragen dann Alltagskleidung.
  if (!kandidaten.length) kandidaten = heute.filter(passt);
  const gewichtet = (liste: Anzug[]) => {
    let los = zufall() * liste.reduce((s, a) => s + a[0], 0);
    return liste.find((a) => (los -= a[0]) < 0) ?? liste[0];
  };
  const [, , grund, oben, unten, zier] = gewichtet(kandidaten);
  const farbe = (p: Palette): Farbe => einer(farben[p] as Farbe[]).map((c) => c * (0.8 + zufall() * 0.35)) as Farbe;
  const an: Stueck[] = [...grund];
  const kopf = (["tuch", "turban", "muetze", "korb"] as Stueck[]).some((s) => an.includes(s));
  if (!kopf && frau && zufall() < (t.kopftuch ?? 0) && !anlass) an.push("tuch");
  else if (!an.includes("tuch") && !an.includes("turban") && !an.includes("dutt")) an.push(frau ? (zufall() < 0.7 ? "haarLang" : "dutt") : "haarKurz");
  if (!frau && zufall() < (t.bart ?? 0.15)) an.push("bart");
  if (!anlass) {
    const los = zufall();
    if (los < 0.16) an.push("rucksack");
    else if (los < 0.38) an.push("tasche");
    if (zufall() < 0.16) an.push("tuete");
  }
  // Ein einteiliges Gewand hat oben und unten dieselbe Farbe.
  const o = farbe(oben);
  const u = an.includes("gewand") && oben === unten ? o : farbe(unten);
  const verteilt = (Object.entries(t.haut) as [Haut, number][]).flatMap(([h, n]) => Array<Haut>(n).fill(h));
  const haut = einer(haeute[einer(verteilt)]);
  const nackt = anlass === "strand" && !frau; // Am Strand tragen Männer nur eine Hose.
  const warm = kleidung(...an);
  const zu: Stueck[] = ["mantel", ...(zufall() < 0.7 && !an.includes("tuch") ? (["schal"] as Stueck[]) : []), ...(zufall() < 0.6 && !kopf ? (["muetze"] as Stueck[]) : [])];
  return { warm, kalt: (warm & ~kaltweg) | kleidung(...zu), oben: nackt ? haut : o, unten: u, zier: farbe(zier), haut, haar: einer(haare[t.hell && haut[0] > 0.4 ? "hell" : "dunkel"]), frau };
}
