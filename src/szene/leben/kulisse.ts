import type { Grund } from "../talform.ts";
import { ampel, bank, briefkasten, fahne, feuerstelle, gelaender, girlande, haltestelle, hydrant, kuebel, laterne, liege, schirm, stand, strandkorb, telefonzelle, teppiche, tisch, turm, zelt } from "./dinge.ts";
import { fahrzeug, stoffe } from "./fahrzeuge.ts";
import { begleite, type Fauna, flattere, grase, kreise } from "./fauna.ts";
import type { Farbe, Form } from "./form.ts";
import { folge, geheZu, haltungen, streune, type Haltungsname, type Mensch, type Menschen, type Rechteck, type Umfeld } from "./menschen.ts";
import type { Ortsplan, Szene } from "./plan.ts";
import type { Raster } from "./raster.ts";
import type { Tierart } from "./tiere.ts";

/** Wo auf der Bühne was liegt. Alle Werte gelten quer zur Straße, vorne ist größer. */
export type Zonen = {
  /** Bordstein des nahen Gehwegs und Ende der Fahrbahn. Ohne Straße sind beide gleich. */
  nah: number; fern: number;
  /** Bis hierher kann man laufen. */
  ende: number;
  /** Mauer am Wasser. */
  kai: number | null;
  zebra: number | null;
};
export type Buehne = {
  plan: Ortsplan; grund: Grund; zonen: Zonen;
  f: Form; raster: Raster; umfeld: Umfeld;
  /** Höhe, auf die sich alle Maße in `f` beziehen. */
  basis: number;
  hoehe: (x: number, z: number) => number;
  menschen: Menschen; fauna: Fauna; zufall: () => number;
  baeume: [x: number, z: number, hoch: number][];
  baelle: Ball[];
  taktgeber: { zeit: number }[];
  handy: boolean;
};
/** Ein Ball fliegt von einem zum nächsten. */
export type Ball = { spieler: Mensch[]; hoch: number; von: [number, number]; zu: number; t: number; dauer: number; ort: [number, number, number] };

const { matt } = stoffe;
const HINTEN = Math.PI; // Blick zum Wahrzeichen
const VORNE = 0; // Blick zur Kamera

/** Hilfen, um Dinge und Leute auf freie Stellen zu setzen. */
function helfer(b: Buehne) {
  const { f, raster, basis, hoehe, zufall, menschen, plan } = b;
  const zwischen = (a: number, c: number) => a + zufall() * (c - a);
  /** Baut etwas bei x, z auf, wenn dort Platz ist, und sperrt die Stelle. */
  const baue = (x: number, z: number, halbx: number, halbz: number, tu: () => void, dreh = 0): boolean => {
    for (const [a, c] of [[0, 0], [-halbx, -halbz], [halbx, -halbz], [-halbx, halbz], [halbx, halbz], [halbx, 0], [-halbx, 0]]) if (!raster.frei(x + a, z + c)) return false;
    const y = hoehe(x, z) - basis;
    f.gelenk = y;
    f.bei(x, y, z, tu, dreh);
    f.gelenk = 0;
    raster.sperreKasten(x - halbx, x + halbx, z - halbz, z + halbz);
    return true;
  };
  const steht = (x: number, z: number, dreh: number, haltung: Haltungsname, werte: Parameters<Menschen["dazu"]>[4] = {}) => menschen.dazu(plan.tracht, x, hoehe(x, z), z, { dreh, haltung: haltungen[haltung], ...werte });
  /** Setzt jemanden in Sitzhöhe `h` über den Boden. */
  const sitzt = (x: number, z: number, dreh: number, haltung: Haltungsname, h: number, werte: Parameters<Menschen["dazu"]>[4] = {}) => {
    const m = steht(x, z, dreh, haltung, werte);
    if (m) {
      m.hoch = h - 0.92 * m.groesse;
      m.y += m.hoch;
    }
    return m;
  };
  /** Ein freier Platz im Rechteck. */
  const suche = ([x0, x1, z0, z1]: Rechteck, rand: number): [number, number] | null => {
    for (let i = 0; i < 30; i++) {
      const [x, z] = [zwischen(x0, x1), zwischen(z0, z1)];
      if (raster.frei(x, z, rand)) return [x, z];
    }
    return null;
  };
  /** Ein paar Leute, die sich im Kreis unterhalten. */
  const runde = (x: number, z: number, n: number, r = 0.75, haltung: Haltungsname[] = ["redet", "steht", "verschraenkt", "redet", "handy"]) => {
    const w0 = zufall() * 6.28;
    for (let i = 0; i < n; i++) {
      const w = w0 + (i / n) * 6.28;
      steht(x + Math.sin(w) * r, z + Math.cos(w) * r, w + Math.PI + (zufall() - 0.5) * 0.4, haltung[Math.floor(zufall() * haltung.length)], { gestik: 0.4 + zufall() * 0.6 });
    }
  };
  return { zwischen, baue, steht, sitzt, suche, runde };
}

const waehle = <T>(liste: readonly T[], zufall: () => number) => liste[Math.floor(zufall() * liste.length)];

/** Laternen, Bäume, Bänke, Stände und Cafés an einer Straße, am Wasser oder auf einem Platz. */
export function moebliere(b: Buehne) {
  const { plan, f, zonen, zufall, raster, hoehe, basis, umfeld } = b;
  const { nah, fern, kai, zebra, ende } = zonen;
  const { baue, steht, sitzt, zwischen, suche, runde } = helfer(b);
  const strasse = nah !== fern;
  const amZebra = (x: number) => zebra !== null && Math.abs(x - zebra) < 3.4;

  if (kai !== null) {
    f.gelenk = 0.14;
    gelaender(f, plan.gelaender, -72, 72, kai + 0.35, hoehe(0, kai + 1) - basis);
    f.gelenk = 0;
    raster.sperreKasten(-75, 75, kai - 2, kai + 0.6);
  }
  if (strasse) {
    if (zebra !== null && plan.linien !== "keine") for (const [x, z, seite] of [[zebra + 3, nah + 0.7, -1], [zebra - 3, fern - 0.7, 1]]) baue(x, z, 0.2, 0.2, () => ampel(f, seite));
    for (let x = -72; x <= 72; x += 18) {
      if (Math.abs(x) > 12) baue(x, nah + 0.9, 0.2, 0.2, () => laterne(f, plan.laterne, -1));
      baue(x, fern - 0.9, 0.2, 0.2, () => laterne(f, plan.laterne, 1));
    }
  } else {
    // Auf Plätzen stehen Laternen in zwei Reihen links und rechts.
    for (const z of [-14, fern - 0.9]) for (let x = -72; x <= 72; x += 18) if (Math.abs(x) > 12) baue(x, z, 0.2, 0.2, () => laterne(f, plan.laterne, z === -14 ? -1 : 1));
  }
  // Bäume rahmen das Bild, die Mitte bleibt frei für das Wahrzeichen.
  if (plan.allee) {
    const hoch = { palme: 9, zypresse: 7, nadel: 7.5, pinie: 7, birke: 7, akazie: 5.5, laub: 6.5, herbst: 6.5, kirsche: 5, baobab: 9, kaktus: 4, bambus: 6, dschungel: 8 }[plan.allee];
    const reihe = (z: number, mitte: number) => {
      for (let x = -63; x <= 63; x += 9) {
        if (Math.abs(x) < mitte || x % 18 === 0 || amZebra(x)) continue;
        if (baue(x, z, 0.5, 0.5, () => { f.mit({ stoff: matt, farbe: [0.06, 0.045, 0.03] }).quader(1.5, 0.03, 1.5, 0, 0.012, 0); })) b.baeume.push([x, z, hoch * zwischen(0.85, 1.15)]);
      }
    };
    reihe((strasse ? fern : -14) - 2.2, 17);
    if (strasse) reihe(nah + 1.6, 26);
  }

  // Haltestelle mit Wartenden
  if (plan.haltestelle && strasse) {
    const x = waehle([-20, -14, 15, 21], zufall);
    if (!amZebra(x) && baue(x, fern - 2.1, 2.6, 1, () => haltestelle(f, waehle<Farbe>([[0.03, 0.12, 0.3], [0.4, 0.05, 0.03], [0.04, 0.2, 0.1], [0.12, 0.13, 0.14]], zufall)))) {
      for (const dx of [-1.1, -0.2]) if (zufall() < 0.8) sitzt(x + dx, fern - 2.4, VORNE, "bank", 0.5);
      for (let i = 0; i < 4; i++) steht(x - 1.6 + i * 1.3, fern - 1.0 + zufall() * 0.3, VORNE + zwischen(-0.6, 0.6), waehle(["handy", "steht", "verschraenkt", "handy"] as const, zufall));
    }
  }
  // Die Premiere braucht den Platz in der Mitte, deshalb kommt sie vor allen Ständen.
  if (plan.szenen.includes("premiere")) spiele(b, "premiere");

  const tief = fern - 3.2;
  const hinten = Math.max(ende, tief - 26);

  // Marktstände
  const gewuerfelt = () => waehle(plan.waren, zufall);
  for (let i = 0, versuche = 0; i < plan.staende && versuche < 60; versuche++) {
    const x = kai !== null ? zwischen(-34, 34) : zwischen(-30, 30);
    const z = kai !== null ? kai + 2.6 : zwischen(hinten + 2, tief - 1.5);
    if (amZebra(x) || !raster.frei(x, z + 2.4)) continue;
    const ware = gewuerfelt();
    if (!baue(x, z, 1.7, 1.2, () => stand(f, plan.standart, plan.standfarben, ware, zufall))) continue;
    i++;
    steht(x + zwischen(-0.5, 0.5), z - 0.75, VORNE, "verkauft", { gestik: 0.9 });
    const kunden = 1 + Math.floor(zufall() * 3.4 * Math.min(1.3, plan.menge));
    for (let k = 0; k < kunden; k++) steht(x - 1 + k * 0.8 + zwischen(-0.15, 0.15), z + 1.55 + (k % 2) * 0.35, HINTEN + zwischen(-0.4, 0.4), waehle(["steht", "redet", "steht", "handy"] as const, zufall), { gestik: 0.5 });
  }

  // Straßencafé
  if (plan.cafe > 0) {
    const farbe = waehle<Farbe>([[0.4, 0.05, 0.03], [0.05, 0.16, 0.08], [0.42, 0.36, 0.26], [0.05, 0.1, 0.2]], zufall);
    for (let gruppe = 0; gruppe < plan.cafe; gruppe++) {
      const x0 = (gruppe % 2 ? 1 : -1) * zwischen(13, 26);
      const z0 = Math.max(hinten + 3, tief - 3.5 - gruppe * 2.5);
      for (let i = 0; i < 6; i++) {
        const [x, z] = [x0 + ((i % 3) - 1) * 3.1, z0 - Math.floor(i / 3) * 2.8];
        if (!baue(x, z, 1.2, 0.5, () => { tisch(f, farbe); if (i % 2 === gruppe % 2) schirm(f, plan.standfarben, 1.55, 2.2); })) continue;
        for (const s of [-1, 1]) if (zufall() < 0.75) sitzt(x + s * 0.72, z, (-s * Math.PI) / 2, "bank", 0.5, { gestik: 0.8, schirm: false });
      }
    }
  }

  // Bänke mit Blick aufs Wasser oder zum Platz
  for (let i = 0; i < 6; i++) {
    const x = -31.5 + i * 12.6 + zwischen(-1.5, 1.5);
    const z = kai !== null ? kai + 4.4 : tief - 1.2;
    const dreh = kai !== null ? HINTEN : zufall() < 0.5 ? HINTEN : VORNE;
    if (amZebra(x) || !baue(x, z, 1, 0.45, () => bank(f), dreh)) continue;
    for (const dx of [-0.55, 0.05, 0.6]) if (zufall() < 0.5) sitzt(x + dx, z + (dreh ? 0.05 : -0.05), dreh, "bank", 0.5, { gestik: 0.5 });
  }
  // Leute am Geländer
  if (kai !== null && plan.gelaender !== "keins") {
    for (let i = 0; i < 9 * plan.menge; i++) {
      const x = zwischen(-36, 36);
      if (raster.frei(x, kai + 1.1)) steht(x, kai + 0.95, HINTEN + zwischen(-0.3, 0.3), waehle(["gelaender", "gelaender", "foto", "steht", "winkt"] as const, zufall));
    }
  }
  // Blumenkübel und Fahnen
  const bluete = waehle<Farbe>([[0.5, 0.05, 0.08], [0.55, 0.35, 0.03], [0.42, 0.1, 0.35], [0.5, 0.48, 0.44]], zufall);
  if (plan.belag !== "erde") for (const x of [-24, -10.5, 10.5, 24]) if (!amZebra(x)) baue(x, tief + 0.6, 0.5, 0.5, () => kuebel(f, zufall, bluete));
  if (plan.fahne) for (const x of [-27.5, -25, 25, 27.5]) baue(x, kai !== null ? kai + 2.2 : hinten + 1, 0.3, 0.3, () => fahne(f, plan.fahne!.farben, 8.5, plan.fahne!.senkrecht), zufall() * 0.3);

  // Leute, die reden, telefonieren oder das Wahrzeichen fotografieren
  const gebiete = umfeld.gebiete;
  const stehende = Math.round(26 * plan.menge);
  for (let i = 0; i < stehende; ) {
    const g = gebiete[Math.floor(zufall() * gebiete.length)];
    const ort = suche(g.feld, 0.9);
    i++;
    if (!ort) continue;
    if (zufall() < 0.45) {
      const n = 2 + Math.floor(zufall() * 2.6);
      runde(ort[0], ort[1], n);
      i += n - 1;
    } else if (zufall() < 0.5) {
      // Jemand macht ein Foto von einer Freundin vor dem Wahrzeichen.
      steht(ort[0], ort[1], HINTEN + zwischen(-0.3, 0.3), "foto", { schirm: false });
      if (raster.frei(ort[0], ort[1] - 2.6)) steht(ort[0], ort[1] - 2.6, VORNE, waehle(["winkt", "steht", "verschraenkt"] as const, zufall), { gestik: 0.8 });
    } else steht(ort[0], ort[1], zufall() * 6.28, waehle(["handy", "steht", "handy", "verschraenkt"] as const, zufall));
  }
  bevoelkere(b, Math.round((b.handy ? 60 : 165) * plan.menge));
  for (const s of plan.szenen) if (s !== "premiere") spiele(b, s);
}

/** Setzt Leute, die umherlaufen: allein, zu zweit, mit Kindern oder mit Hund. */
export function bevoelkere(b: Buehne, anzahl: number, anlass?: "wandern" | "strand", tempo = 1.25) {
  const { umfeld, zufall, menschen, plan, fauna, hoehe } = b;
  const { suche } = helfer(b);
  const summe = umfeld.gebiete.reduce((s, g) => s + g.gewicht, 0);
  const hunde = plan.tiere.find(([art]) => art === "hund")?.[1] ?? 0;
  let nochHunde = Math.min(4, hunde);
  for (let i = 0; i < anzahl; ) {
    let los = zufall() * summe;
    const gebiet = Math.max(0, umfeld.gebiete.findIndex((g) => (los -= g.gewicht) < 0));
    const ort = suche(umfeld.gebiete[gebiet].feld, 0.6);
    i++;
    if (!ort) continue;
    const t = tempo * (0.8 + zufall() * 0.45);
    const eigener = anlass === "wandern" && zufall() < 0.45 ? undefined : anlass;
    const wer = menschen.dazu(plan.tracht, ort[0], hoehe(...ort), ort[1], { tu: streune(umfeld, gebiet, t, 0.35), tempo: t, anlass: eigener });
    if (!wer) return;
    const mit = zufall();
    const begleiter = mit < 0.32 ? 1 : mit < 0.42 ? 2 : 0;
    for (let k = 0; k < begleiter; k++, i++) {
      const seite = k ? -0.62 : 0.62;
      menschen.dazu(plan.tracht, ort[0], wer.y, ort[1], { tu: folge(wer, seite, 0.1 + zufall() * 0.3), gestik: 0.5, kind: zufall() < 0.28, anlass: eigener });
    }
    if (nochHunde > 0 && zufall() < 0.25) {
      nochHunde--;
      fauna.dazu("hund", ort[0], wer.y, ort[1], { tu: begleite(wer, -0.7, -0.3) });
    }
  }
}

const fliegt: Tierart[] = ["moewe", "milan", "papagei"];
/** Tiere am Boden und Vögel in der Luft. */
export function belebe(b: Buehne, wasser: boolean) {
  const { plan, fauna, zufall, raster, umfeld, hoehe, handy } = b;
  const { suche, zwischen } = helfer(b);
  const frei = (x: number, z: number) => raster.frei(x, z, 0.4);
  const natur = plan.art === "natur" || plan.art === "strand";
  const mass = handy ? 0.6 : 1;
  for (const [art, n] of plan.tiere) {
    if (!n || (art === "hund" && !natur)) continue;
    const gross = ["elefant", "giraffe", "kamel", "zebra", "pferd", "ochse", "kuh", "rentier"].includes(art);
    const feld = umfeld.gebiete[umfeld.gebiete.length - 1].feld;
    // Große Tiere bleiben etwas weiter weg, sonst verdecken sie alles.
    const [x0, x1, z0, z1] = feld;
    const mitte = suche([x0 * 0.4, x1 * 0.4, Math.max(z0, -46), Math.min(z1, gross ? -26 : -16)], 0.8) ?? suche(feld, 0.8);
    if (!mitte) continue;
    const m = { x: mitte[0], z: mitte[1] };
    const weit = Math.min(26, 5 + n * 1.5);
    for (let i = 0; i < Math.ceil(n * mass); i++) {
      const ort = suche([m.x - weit, m.x + weit, m.z - weit * 0.5, m.z + weit * 0.5], 0.5);
      if (!ort) continue;
      const ruht = art === "robbe" || art === "pinguin";
      fauna.dazu(art, ort[0], hoehe(...ort), ort[1], { groesse: (zufall() < 0.18 ? 0.62 : 0.9) + zufall() * 0.2, tu: art === "robbe" ? () => {} : grase(frei, hoehe, m, weit, ruht ? 0.4 : gross ? 0.8 : 0.6, zufall) });
    }
  }
  for (const [art, n] of plan.voegel) {
    const anzahl = Math.ceil(n * mass);
    if (fliegt.includes(art)) {
      for (let i = 0; i < anzahl; i++) {
        const hoch = art === "milan" ? zwischen(26, 60) : art === "papagei" ? zwischen(9, 20) : zwischen(8, 26);
        const z = wasser ? zwischen(-120, -45) : zwischen(-110, -40);
        fauna.dazu(art, 0, 9, z, { flug: 1, tu: kreise(zwischen(-45, 45), z, hoch, zwischen(9, 26), art === "milan" ? 7 : 8, zufall() * 6.28, zufall() < 0.5 ? 1 : -1, art === "papagei" ? 0.05 : art === "milan" ? 0.85 : 0.5) });
      }
      continue;
    }
    // Tauben und Ibisse sitzen in Schwärmen am Boden.
    for (let rest = anzahl; rest > 0; ) {
      const schwarm = Math.min(rest, 10 + Math.floor(zufall() * 12));
      rest -= schwarm;
      const g = umfeld.gebiete[Math.min(1 + Math.floor(zufall() * 2), umfeld.gebiete.length - 1)].feld;
      const ort = suche([Math.max(g[0], -26), Math.min(g[1], 26), Math.max(g[2], -66), g[3]], 1.5);
      if (!ort) continue;
      const takt = { zeit: zufall() * 46 };
      b.taktgeber.push(takt);
      for (let i = 0; i < schwarm; i++) {
        const [x, z] = [ort[0] + zwischen(-2.6, 2.6), ort[1] + zwischen(-1.6, 1.6)];
        const y = hoehe(x, z);
        fauna.dazu(art, x, y, z, { tu: art === "taube" ? flattere(x, z, y, takt, zufall()) : grase(frei, hoehe, { x: ort[0], z: ort[1] }, 5, 0.4, zufall) });
      }
    }
  }
}

/** Badetücher, Schirme, Liegen, Leute im Wasser. */
export function belebeStrand(b: Buehne) {
  const { plan, f, zufall, raster, handy } = b;
  const { baue, sitzt, steht, zwischen, runde, suche } = helfer(b);
  const strand = { anlass: "strand" as const, schirm: false };
  const korb = plan.szenen.includes("strandkoerbe");
  const bunt: Farbe[] = [[0.5, 0.06, 0.05], [0.04, 0.25, 0.42], [0.55, 0.38, 0.04], [0.06, 0.34, 0.3], [0.5, 0.18, 0.3], [0.55, 0.54, 0.5]];
  const plaetze = Math.round((handy ? 22 : 72) * plan.menge);
  for (let i = 0; i < plaetze; i++) {
    const [x, z] = [zwischen(-44, 44), -12 - 31 * zufall() ** 0.8];
    const farben: [Farbe, Farbe] = [waehle(bunt, zufall), zufall() < 0.6 ? [0.55, 0.54, 0.5] : waehle(bunt, zufall)];
    if (korb && zufall() < 0.75) {
      if (baue(x, z, 0.75, 0.7, () => strandkorb(f, waehle(bunt, zufall)), Math.PI + zwischen(-0.5, 0.5)) && zufall() < 0.6) for (const dx of [-0.25, 0.27]) sitzt(x + dx, z, HINTEN, "bank", 0.58, strand);
      continue;
    }
    if (zufall() < 0.35) {
      const paar = zufall() < 0.6;
      if (!baue(x, z, paar ? 1.1 : 0.5, 1.1, () => {
        for (const dx of paar ? [-0.75, 0.75] : [0]) f.bei(dx, 0, 0, () => liege(f, farben[0]), Math.PI);
        schirm(f, farben, 1.5, 2.1);
      })) continue;
      for (const dx of paar ? [-0.75, 0.75] : [0]) if (zufall() < 0.7) sitzt(x + dx, z + 0.15, HINTEN, zufall() < 0.6 ? "liegt" : "boden", 0.44, strand);
    } else {
      if (!baue(x, z, 0.9, 1, () => {
        f.mit({ stoff: matt, farbe: farben[0] }).quader(0.85, 0.025, 1.85, -0.5, 0.03, 0).mit({ farbe: farben[1] }).quader(0.85, 0.027, 0.25, -0.5, 0.03, 0.6).mit({ farbe: waehle(bunt, zufall) }).quader(0.85, 0.025, 1.85, 0.5, 0.03, 0.1);
        if (zufall() < 0.5) f.bei(0, 0, 0.6, () => schirm(f, farben, 1.2, 1.7));
      })) continue;
      sitzt(x - 0.5, z + 0.1, HINTEN, zufall() < 0.5 ? "liegt" : "boden", 0.13, strand);
      if (zufall() < 0.7) sitzt(x + 0.5, z + 0.1, HINTEN + zwischen(-0.3, 0.3), waehle(["liegt", "boden", "schneidersitz"] as const, zufall), 0.13, strand);
    }
  }
  // Im Wasser sieht man nur Kopf und Schultern.
  for (let i = 0; i < (handy ? 10 : 34) * plan.menge; i++) {
    const [x, z] = [zwischen(-42, 42), -56 - 20 * zufall()];
    const tiefe = Math.min(1.25, (-52 - z) * 0.09);
    const m = b.menschen.dazu(plan.tracht, x, -tiefe, z, { ...strand, haltung: haltungen[waehle(["steht", "spielt", "winkt", "redet"] as const, zufall)], gestik: 1, hoch: 9 });
    if (m) {
      const [y, los] = [m.y, zufall() * 6];
      let t = los;
      m.tu = (wer, dt) => {
        t += dt;
        wer.y = y + Math.sin(t * 1.1) * 0.08;
        wer.dreh += Math.sin(t * 0.3) * 0.2 * dt;
      };
    }
  }
  for (let i = 0; i < 5 * plan.menge; i++) {
    const ort = suche([-40, 40, -46, -16], 1);
    if (ort) runde(ort[0], ort[1], 2 + Math.floor(zufall() * 3), 0.8);
  }
  baue(waehle([-17, 16, 20], zufall), -40, 1.4, 1.6, () => turm(f), Math.PI);
  for (let i = 0; i < Math.min(4, plan.staende); i++) {
    const [x, z] = [waehle([-1, 1], zufall) * zwischen(10, 30), zwischen(-15, -24)];
    if (!baue(x, z, 1.7, 1.2, () => stand(f, plan.standart, plan.standfarben, waehle(plan.waren, zufall), zufall))) continue;
    steht(x, z - 0.75, VORNE, "verkauft");
    for (let k = 0; k < 2; k++) steht(x - 0.5 + k, z + 1.6, HINTEN, "steht", strand);
  }
  // Palmen und Strandkiefern am Rand
  if (plan.allee && plan.allee !== "nadel" && plan.allee !== "laub") for (let i = 0; i < 16; i++) {
    const seite = i % 2 ? 1 : -1;
    const [x, z] = [seite * zwischen(17 + i, 24 + i * 2.4), zwischen(-34, -12)];
    if (raster.frei(x, z, 0.5)) {
      raster.sperre(x, z);
      b.baeume.push([x, z, (plan.allee === "palme" ? 9 : 6) * zwischen(0.8, 1.25)]);
    }
  }
  bevoelkere(b, Math.round((handy ? 22 : 70) * plan.menge), "strand", 1);
  for (const s of plan.szenen) spiele(b, s);
}

/** Wanderer, Zelte und Rastplätze. */
export function belebeNatur(b: Buehne) {
  const { plan, zufall, handy } = b;
  const { steht, suche, sitzt, zwischen, runde } = helfer(b);
  bevoelkere(b, Math.round((handy ? 26 : 74) * plan.menge), "wandern", 1.1);
  const feld = b.umfeld.gebiete[b.umfeld.gebiete.length - 1].feld;
  for (let i = 0; i < 16 * plan.menge; i++) {
    const ort = suche(feld, 0.8);
    if (!ort) continue;
    const los = zufall();
    const wandern = { anlass: zufall() < 0.6 ? ("wandern" as const) : undefined };
    if (los < 0.4) steht(ort[0], ort[1], HINTEN + zwischen(-0.4, 0.4), "foto", { ...wandern, schirm: false });
    else if (los < 0.7) runde(ort[0], ort[1], 2 + Math.floor(zufall() * 2));
    else for (const dx of [-0.4, 0.4]) sitzt(ort[0] + dx, ort[1], HINTEN + zwischen(-0.3, 0.3), waehle(["boden", "schneidersitz"] as const, zufall), 0.12, wandern);
  }
  for (const s of plan.szenen) spiele(b, s);
}

/** Besondere kleine Szenen. Jede sucht sich selbst einen freien Platz im sichtbaren Bereich. */
function spiele(b: Buehne, szene: Szene) {
  const { plan, f, zonen, zufall, raster, fauna, hoehe, umfeld, handy } = b;
  const { baue, steht, sitzt, suche, zwischen } = helfer(b);
  const strand = plan.art === "strand";
  const natur = plan.art === "natur";
  const letzte = umfeld.gebiete[umfeld.gebiete.length - 1].feld;
  const feld: Rechteck = strand ? [-24, 24, -44, -18] : natur ? [-24, 24, Math.max(letzte[2], -60), -14] : [-24, 24, Math.max(letzte[2], zonen.fern - 30), zonen.fern - 4];
  const los = <T>(...liste: T[]) => waehle(liste, zufall);
  /** Freie Fläche mit Halbmaßen a und c. */
  const flaeche = (a: number, c: number): [number, number] | null => {
    for (let i = 0; i < 60; i++) {
      const [x, z] = [zwischen(feld[0], feld[1]), zwischen(feld[2] + c, feld[3] - c)];
      let gut = true;
      for (let dx = -a; dx <= a && gut; dx += 1) for (let dz = -c; dz <= c && gut; dz += 1) gut = raster.frei(x + dx, z + dz);
      if (gut) return [x, z];
    }
    return null;
  };
  const zuschauer = (x: number, z: number, r: number, n: number, halb = false) => {
    for (let i = 0; i < n; i++) {
      const w = halb ? -1.5 + (3 * (i + zufall() * 0.6)) / n : (i / n) * 6.28;
      const rr = r + zufall() * 0.9;
      const [px, pz] = [x + Math.sin(w) * rr, z + Math.cos(w) * rr];
      if (raster.frei(px, pz)) steht(px, pz, w + Math.PI, los("steht", "verschraenkt", "foto", "steht", "redet"), { gestik: 0.4 });
    }
  };
  switch (szene) {
    case "taichi": case "yoga": {
      const ort = flaeche(5, 4);
      if (!ort) return;
      for (let i = 0; i < (handy ? 8 : 15); i++) {
        const [x, z] = [ort[0] - 4.4 + (i % 5) * 2.2, ort[1] + 2.6 - Math.floor(i / 5) * 2.4];
        if (szene === "yoga") baue(x, z, 0.35, 0.8, () => { f.mit({ stoff: matt, farbe: los<Farbe>([0.2, 0.06, 0.3], [0.04, 0.25, 0.3], [0.4, 0.12, 0.16]) }).quader(0.65, 0.02, 1.7, 0, 0.02, 0); });
        const m = steht(x, z, HINTEN, "yoga", { anlass: szene === "yoga" ? "sport" : undefined, gestik: 0, schirm: false });
        if (!m) return;
        let t = 0;
        // Alle bewegen sich gemeinsam und langsam.
        const haltung = { arme: [0, 0, 0.2, 0.2] as [number, number, number, number], beine: [0, 0, 0, 0] as [number, number, number, number] };
        m.haltung = haltung;
        m.los *= 0.3;
        m.tu = (_, dt) => {
          t += dt;
          const [p, q] = [Math.sin(t * 0.55), Math.sin(t * 0.55 + 1.3)];
          haltung.arme = [1.2 + p * 1.2, 1.2 + q * 1.2, 0.4 + 0.3 * q, 0.4 - 0.3 * p];
          haltung.beine = [0.25 + 0.25 * p, 0.3, 0.05 * q, 0];
        };
      }
      return;
    }
    case "trommler": case "musik": case "tanz": {
      const ort = flaeche(3.4, 3);
      if (!ort) return;
      const [x, z] = ort;
      const n = szene === "trommler" ? 5 : szene === "tanz" ? 6 : 3;
      for (let i = 0; i < n; i++) {
        const w = -1.1 + (2.2 * i) / (n - 1);
        if (szene === "tanz") {
          // Paare drehen sich umeinander.
          const [mx, mz] = [x + (Math.floor(i / 2) - 1) * 2.3, z];
          const m = steht(mx, mz, 0, "redet", { gestik: 0.6, schirm: false, tempo: 0.5 });
          if (!m) return;
          let a = (i % 2) * Math.PI + i;
          m.haltung = { arme: [1.3, 1.1, 0.5, 0.7], beine: [0, 0, 0, 0] };
          m.tu = (wer, dt) => {
            a += dt * 1.5;
            [wer.x, wer.z, wer.dreh, wer.tempo] = [mx + Math.sin(a) * 0.36, mz + Math.cos(a) * 0.36, a + Math.PI, 0.7];
          };
        } else {
          const [px, pz] = [x + Math.sin(w) * 2.2, z - Math.cos(w) * 1.2];
          steht(px, pz, VORNE - w * 0.4, "trommelt", { gestik: 2.4, schirm: false });
          baue(px, pz + 0.55, 0.1, 0.1, () => {
            if (szene === "trommler" || i === 1) f.mit({ stoff: matt, farbe: los<Farbe>([0.35, 0.1, 0.04], [0.4, 0.26, 0.06], [0.1, 0.2, 0.1]) }).profil([[0.15, 0], [0.12, 0.35], [0.22, 0.85], [0, 0.85]], 0, 0, 0, 12).mit({ farbe: [0.5, 0.46, 0.38] }).profil([[0.215, 0.86], [0, 0.865]], 0, 0, 0, 12);
            else f.mit({ stoff: stoffe.lack, farbe: [0.36, 0.17, 0.04] }).kugel([0.2, 0.26, 0.06], 0.1, 1.05, -0.3, 10).stab([0.1, 1.05, -0.3], [0.7, 1.45, -0.32], 0.025);
          });
        }
      }
      zuschauer(x, z, 4.2, handy ? 6 : 12, true);
      return;
    }
    case "feuer": {
      const ort = flaeche(2.6, 2.6);
      if (!ort) return;
      baue(ort[0], ort[1], 0.6, 0.6, () => feuerstelle(f));
      for (let i = 0; i < 6; i++) sitzt(ort[0] + Math.sin(i * 1.05) * 1.9, ort[1] + Math.cos(i * 1.05) * 1.9, i * 1.05 + Math.PI, "schneidersitz", 0.12, { gestik: 0.6 });
      return;
    }
    case "zelte": {
      const farbe = los<Farbe>([0.5, 0.2, 0.03], [0.05, 0.2, 0.3], [0.44, 0.38, 0.27], [0.14, 0.24, 0.1]);
      for (let i = 0; i < 4; i++) {
        const ort = flaeche(2, 2);
        if (ort) baue(ort[0], ort[1], 1.6, 1.4, () => zelt(f, farbe), zwischen(-0.6, 0.6));
      }
      return;
    }
    case "teppiche": {
      const ort = flaeche(3.6, 1.6);
      if (!ort) return;
      baue(ort[0], ort[1], 3.4, 1.2, () => f.bei(-2.5, 0, 0, () => teppiche(f, zufall)));
      steht(ort[0], ort[1] - 1.6, VORNE, "verkauft", { gestik: 0.9 });
      for (const dx of [-1.2, 0.4]) steht(ort[0] + dx, ort[1] + 1.8, HINTEN, los("steht", "redet"));
      return;
    }
    case "telefonzelle": case "briefkasten": case "hydrant":
      for (const x of [zwischen(-22, -9), zwischen(9, 22)]) baue(x, zonen.fern - (szene === "hydrant" ? 0.8 : 1.8), 0.5, 0.5, () => (szene === "telefonzelle" ? telefonzelle(f) : szene === "hydrant" ? hydrant(f) : briefkasten(f, [0.5, 0.02, 0.015])));
      return;
    case "gebetsfahnen": case "wimpel": case "lichterkette": {
      const art = szene === "gebetsfahnen" ? "gebet" : szene === "wimpel" ? "wimpel" : "lichter";
      const [z0, z1] = [feld[3] - 1, Math.max(feld[2] + 1, feld[3] - 18)];
      const y = hoehe(0, z0) - b.basis;
      for (let i = 0; i < 4; i++) {
        const [x, dx] = [-27 + i * 14, 13];
        for (const [px, pz] of [[x, z0], [x + dx, z1]]) if (raster.frei(px, pz)) baue(px, pz, 0.1, 0.1, () => f.mit({ stoff: matt, farbe: [0.2, 0.14, 0.09] }).stab([0, 0, 0], [0, 6.4, 0], 0.07, 0.05, 6));
        girlande(f, [x, y + 6.3, z0], [x + dx, y + 6.3, z1], art, zufall);
        girlande(f, [x + dx, y + 6.3, z1], [x + dx + 1, y + 6.3, z0], art, zufall);
      }
      return;
    }
    case "volleyball": case "fussball": {
      const volley = szene === "volleyball";
      const ort = flaeche(volley ? 5 : 7, volley ? 3 : 4) ?? flaeche(4, 2.5);
      if (!ort) return;
      const [x, z] = ort;
      if (volley) baue(x, z, 0.05, 2.6, () => {
        f.mit({ stoff: matt, farbe: [0.4, 0.36, 0.28] }).stab([0, 0, -2.7], [0, 2.45, -2.7], 0.05).stab([0, 0, 2.7], [0, 2.45, 2.7], 0.05).mit({ farbe: [0.5, 0.5, 0.48] }).quader(0.02, 0.05, 5.4, 0, 2.4, 0).quader(0.02, 0.03, 5.4, 0, 1.5, 0);
        for (let i = -12; i <= 12; i++) f.quader(0.008, 0.9, 0.012, 0, 1.95, i * 0.22);
        for (let i = 1; i < 5; i++) f.quader(0.008, 0.012, 5.4, 0, 1.5 + i * 0.18, 0);
      });
      else for (const s of [-1, 1]) baue(x + s * 8.5, z, 0.3, 1.3, () => {
        f.mit({ stoff: matt, farbe: [0.5, 0.49, 0.46] }).stab([0, 0, -1.4], [0, 1.9, -1.4], 0.05).stab([0, 0, 1.4], [0, 1.9, 1.4], 0.05).stab([0, 1.9, -1.4], [0, 1.9, 1.4], 0.05);
      });
      const spieler: Mensch[] = [];
      const n = volley ? 6 : 9;
      const ball: Ball = { spieler, hoch: volley ? 2.6 : 0.5, von: [x, z], zu: 0, t: 0, dauer: 1, ort: [x, 1, z] };
      for (let i = 0; i < n; i++) {
        const s = i % 2 ? 1 : -1;
        const heim: [number, number] = volley ? [x + s * (1.6 + (i % 3) * 1.4), z + ((i % 3) - 1) * 1.7] : [x + zwischen(-6.5, 6.5), z + zwischen(-3.4, 3.4)];
        const m = steht(heim[0], heim[1], (-s * Math.PI) / 2, volley ? "spielt" : "steht", { anlass: strand ? "strand" : "sport", schirm: false, kind: !volley && zufall() < 0.45 });
        if (!m) break;
        m.los *= 0.35;
        let ziel = heim;
        m.tu = (wer, dt) => {
          const amBall = ball.spieler[ball.zu] === wer;
          if (volley) {
            wer.dreh = Math.atan2(ball.ort[0] - wer.x, ball.ort[2] - wer.z);
            wer.tempo = amBall ? 0.7 : 0;
            wer.haltung = amBall && ball.t > ball.dauer * 0.55 ? haltungen.spielt : haltungen.redet;
          } else if (geheZu(wer, ziel[0], ziel[1], amBall ? 3.4 : 2.1, dt)) ziel = [x + zwischen(-6.5, 6.5), z + zwischen(-3.4, 3.4)];
        };
        spieler.push(m);
      }
      if (spieler.length > 1) b.baelle.push(ball);
      return;
    }
    case "angler": {
      const kante = zonen.kai ?? null;
      for (let i = 0; i < 7; i++) {
        const x = zwischen(-32, 32);
        const z = kante !== null ? kante + 1 : feld[2] + 1;
        if (!raster.frei(x, z)) continue;
        steht(x, z, HINTEN, "angelt", { gestik: 0.1 });
        const y = hoehe(x, z) - b.basis;
        f.mit({ stoff: matt, farbe: [0.08, 0.06, 0.04] }).stab([x + 0.1, y + 1.05, z - 0.35], [x + 0.3, y + 3.1, z - 3.6], 0.018, 0.006, 4);
        baue(x + 0.8, z + 0.3, 0.1, 0.1, () => f.mit({ stoff: stoffe.lack, farbe: los<Farbe>([0.05, 0.2, 0.4], [0.5, 0.1, 0.05]) }).profil([[0.13, 0], [0.16, 0.3]], 0, 0, 0, 9));
      }
      return;
    }
    case "beter": {
      const ort = flaeche(5, 3) ?? flaeche(3, 2);
      if (!ort) return;
      for (let i = 0; i < 12; i++) steht(ort[0] - 4 + (i % 4) * 2.4 + zwischen(-0.3, 0.3), ort[1] + 2 - Math.floor(i / 4) * 1.8, HINTEN, i % 5 === 4 ? "hockt" : "betet", { gestik: 0.1 });
      return;
    }
    case "karawane": {
      // Kamele ziehen in einer Reihe hinter ihrem Führer her.
      const z = zwischen(-62, -40);
      const erster = steht(-58, z, Math.PI / 2, "steht", { tempo: 1 });
      if (!erster) return;
      let hin = 1;
      erster.los *= 0.3;
      erster.tu = (m, dt) => {
        if (geheZu(m, hin * 62, z + Math.sin(m.x * 0.06) * 5, 1.05, dt)) hin = -hin;
      };
      let vor: { x: number; y: number; z: number; dreh: number; tempo: number } = erster;
      for (let i = 0; i < 7; i++) {
        const kamel = fauna.dazu("kamel", erster.x - 3 - i * 3.6, erster.y, z, { dreh: erster.dreh });
        const wer = vor;
        kamel.tu = (t, dt) => {
          const d = Math.hypot(wer.x - t.x, wer.z - t.z);
          geheZu(t, wer.x, wer.z, d > 3.6 ? 1.3 : d > 3 ? wer.tempo : 0.1, dt);
          t.y = hoehe(t.x, t.z);
        };
        vor = kamel;
      }
      return;
    }
    case "picknick":
      for (let i = 0; i < 4; i++) {
        const ort = flaeche(2, 1.6);
        if (!ort) continue;
        const farbe = los<Farbe>([0.45, 0.06, 0.05], [0.06, 0.16, 0.36], [0.4, 0.34, 0.1]);
        baue(ort[0], ort[1], 1.2, 0.9, () => {
          f.mit({ stoff: matt, farbe }).quader(2.4, 0.02, 1.8, 0, 0.025, 0).mit({ farbe: [0.55, 0.53, 0.48] });
          for (let k = -2; k <= 2; k++) f.quader(0.12, 0.022, 1.8, k * 0.5, 0.026, 0).quader(2.4, 0.022, 0.1, 0, 0.026, k * 0.38);
          f.mit({ farbe: [0.3, 0.17, 0.07] }).quader(0.45, 0.25, 0.3, 0.2, 0.14, 0);
        });
        for (let k = 0; k < 2 + Math.floor(zufall() * 3); k++) sitzt(ort[0] + Math.sin(k * 1.7) * 0.85, ort[1] + Math.cos(k * 1.7) * 0.6, k * 1.7 + Math.PI, los("schneidersitz", "boden"), 0.12, { gestik: 0.8 });
      }
      return;
    case "jeeps":
      for (let i = 0; i < 3; i++) {
        const ort = flaeche(3, 2.5);
        if (!ort) continue;
        const dreh = zwischen(-0.8, 0.8) + (zufall() < 0.5 ? Math.PI / 2 : -Math.PI / 2);
        baue(ort[0], ort[1], 2.4, 2, () => {
          const form = fahrzeug("gelaende").form.clone();
          const teil = form.getAttribute("aTeil");
          const farben = form.getAttribute("aFarbe");
          uebernimm(f, form, teil, farben, los<Farbe>([0.34, 0.27, 0.16], [0.5, 0.49, 0.45], [0.1, 0.14, 0.08]));
        }, dreh);
        for (let k = 0; k < 3; k++) steht(ort[0] - 1.5 + k * 1.4, ort[1] + 2.7, HINTEN + zwischen(-0.6, 0.6), los("foto", "steht", "redet"), { anlass: "wandern", schirm: false });
      }
      return;
    case "schach": {
      for (let i = 0; i < 2; i++) {
        const ort = flaeche(2.4, 2);
        if (!ort) continue;
        baue(ort[0], ort[1], 1.1, 0.5, () => {
          tisch(f, [0.2, 0.12, 0.06]);
          for (let k = 0; k < 64; k++) f.mit({ stoff: matt, farbe: (k + (k >> 3)) % 2 ? [0.05, 0.04, 0.03] : [0.5, 0.46, 0.36] }).quader(0.05, 0.01, 0.05, -0.175 + (k % 8) * 0.05, 0.765, -0.175 + (k >> 3) * 0.05);
        });
        for (const s of [-1, 1]) sitzt(ort[0] + s * 0.72, ort[1], (-s * Math.PI) / 2, "bank", 0.5);
        zuschauer(ort[0], ort[1], 1.5, 4, true);
      }
      return;
    }
    case "maler":
      for (let i = 0; i < 3; i++) {
        const ort = flaeche(1.6, 1.6);
        if (!ort) continue;
        baue(ort[0], ort[1], 0.4, 0.3, () => {
          f.mit({ stoff: matt, farbe: [0.24, 0.14, 0.07] }).stab([-0.35, 0, 0], [0, 1.7, -0.1], 0.02).stab([0.35, 0, 0], [0, 1.7, -0.1], 0.02).stab([0, 0, -0.5], [0, 1.6, -0.1], 0.02).mit({ farbe: [0.56, 0.55, 0.5] }).quader(0.7, 0.55, 0.03, 0, 1.2, 0, [-0.12, 0, 0]).mit({ farbe: los<Farbe>([0.1, 0.25, 0.45], [0.45, 0.25, 0.08], [0.1, 0.3, 0.12]) }).quader(0.6, 0.25, 0.032, 0, 1.12, 0.002, [-0.12, 0, 0]);
        });
        steht(ort[0] + 0.2, ort[1] + 0.95, HINTEN, "verkauft", { gestik: 0.6, schirm: false });
      }
      return;
    case "skater": {
      const feld0 = umfeld.gebiete.length - 1;
      for (let i = 0; i < 5; i++) {
        const ort = suche(umfeld.gebiete[feld0].feld, 0.6);
        if (!ort) continue;
        const gehe = streune(umfeld, feld0, 3.6, 0.1);
        const m = steht(ort[0], ort[1], 0, "surft", { anlass: "sport", schirm: false });
        if (!m) return;
        // Auf dem Brett rollt man, die Beine laufen nicht mit.
        const roller = { ...m };
        m.tu = (wer, dt) => {
          gehe(roller, dt);
          [wer.x, wer.z, wer.dreh] = [roller.x, roller.z, roller.dreh + 1.1];
        };
      }
      return;
    }
    case "premiere": {
      // Roter Teppich zum Kino: Stars laufen auf und ab, dahinter stehen Fotografen und Fans.
      const [x, breit, z1] = [9, 2.1, zonen.fern - 6.4];
      const z0 = Math.max(letzte[2] + 2, z1 - 30);
      f.gelenk = hoehe(x, z1) - b.basis;
      f.bei(x, f.gelenk, 0, () => {
        f.mit({ stoff: matt, farbe: [0.42, 0.012, 0.02] }).quader(breit * 2, 0.03, z1 - z0, 0, 0.02, (z0 + z1) / 2);
        for (const s of [-1, 1]) for (let z = z1; z > z0 + 1; z -= 2.2) {
          f.mit({ farbe: [0.5, 0.34, 0.08] }).stab([s * breit, 0, z], [s * breit, 0.95, z], 0.035).kugel(0.07, s * breit, 0.98, z, 7);
          f.mit({ farbe: [0.3, 0.01, 0.03] }).stab([s * breit, 0.88, z], [s * breit, 0.66, z - 1.1], 0.03).stab([s * breit, 0.66, z - 1.1], [s * breit, 0.88, z - 2.2], 0.03);
        }
      });
      f.gelenk = 0;
      // Sterne im Gehweg
      const y = hoehe(x, zonen.fern - 1.6) - b.basis + 0.012;
      f.gelenk = y;
      for (let k = -15; k <= 15; k++) {
        const mx = k * 2.1 + 1;
        f.mit({ stoff: matt, farbe: [0.05, 0.045, 0.05] }).quader(1.5, 0.012, 1.5, mx, y, zonen.fern - 2.2);
        const rand = Array.from({ length: 11 }, (_, i): [number, number, number] => [mx + Math.sin(i * 0.6283) * (i % 2 ? 0.27 : 0.65), y + 0.012, zonen.fern - 2.2 - Math.cos(i * 0.6283) * (i % 2 ? 0.27 : 0.65)]);
        f.mit({ farbe: [0.5, 0.2, 0.2] }).flaeche([mx, y + 0.012, zonen.fern - 2.2], ...rand);
      }
      f.gelenk = 0;
      raster.sperreKasten(x - breit - 0.3, x + breit + 0.3, z0, z1 + 0.4);
      for (let i = 0; i < (handy ? 4 : 7); i++) {
        const seite = zwischen(-1.1, 1.1);
        const m = steht(x + seite, zwischen(z0 + 2, z1 - 1), VORNE, "winkt", { gestik: 1, schirm: false });
        if (!m) return;
        let [ziel, pause] = [zwischen(z0 + 2, z1 - 1), zufall() * 5];
        m.tu = (wer, dt) => {
          if (pause > 0) {
            pause -= dt;
            [wer.tempo, wer.haltung] = [0, haltungen.winkt];
          } else {
            wer.haltung = haltungen.steht;
            if (geheZu(wer, x + seite, ziel, 0.8, dt)) [ziel, pause] = [zwischen(z0 + 2, z1 - 1), 2 + zufall() * 5];
          }
        };
      }
      for (const s of [-1, 1]) for (let reihe = 0; reihe < (handy ? 1 : 2); reihe++) for (let z = z1 - 0.6; z > z0; z -= handy ? 2 : 1.15) {
        const px = x + s * (breit + 0.95 + reihe * 0.95 + zufall() * 0.25);
        if (raster.frei(px, z)) steht(px, z, (-s * Math.PI) / 2 + zwischen(-0.35, 0.35), reihe ? los("winkt", "foto", "winkt", "steht") : los("foto", "foto", "winkt", "handy"), { gestik: 0.9, schirm: false });
      }
      raster.sperreKasten(x - breit - 3, x + breit + 3, z0, z1);
      return;
    }
    case "strandkoerbe": case "surfer": case "fische": case "herde":
      return;
  }
}

/** Übernimmt eine fertige Form samt Stoffen in eine größere und färbt den Lack. */
function uebernimm(f: Form, form: import("three").BufferGeometry, teil: { getX(i: number): number }, farben: { getX(i: number): number; getY(i: number): number; getZ(i: number): number }, lack: Farbe) {
  f.sammle(form.toNonIndexed(), (i) => {
    const e = form.index ? form.index.getX(i) : i;
    const stoff = teil.getX(e);
    const m: Farbe = stoff === stoffe.lack || stoff === stoffe.lack2 ? lack : [1, 1, 1];
    return { stoff, farbe: [farben.getX(e) * m[0], farben.getY(e) * m[1], farben.getZ(e) * m[2]] };
  });
}
