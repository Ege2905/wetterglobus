import { bleibe, geheZu, haltungen, streune, type Mensch, type Menschen, type Rechteck, type Umfeld } from "./menschen.ts";
import type { Ortsplan } from "./plan.ts";
import type { Raster } from "./raster.ts";
import type { Verkehr } from "./verkehr.ts";

type Kreuzung = { plan: Ortsplan; raster: Raster; menschen: Menschen; verkehr: Verkehr; zufall: () => number; handy: boolean };

/**
 * Die Kreuzung von Shibuya: Erst fahren die Autos, dann haben alle Fußgänger gleichzeitig Grün
 * und laufen kreuz und quer. Vorn und hinten warten sie am Bordstein.
 */
export function shibuya({ plan, raster, menschen, verkehr, zufall, handy }: Kreuzung) {
  verkehr.zebra = 1;
  verkehr.halt = 33;
  verkehr.ampel = { auto: 13, gelb: 14, zu: 19, fuss: 48, ganz: 56 };
  verkehr.zeit = 24;
  [-32.2, -35.6, -40.4, -43.8].forEach((z, i) => verkehr.fuelle({ z, hin: i < 2 ? -1 : 1, tempo: 11, ampel: true }, plan.verkehr, handy ? 0.6 : 1, plan.lacke, menschen, plan.tracht, 0));

  const vorn: Rechteck = [-32, 32, -8.5, -4.5];
  const hinten: Rechteck = [-32, 30, -58, -53.2];
  const platz = ([x0, x1, z0, z1]: Rechteck): [number, number] => {
    for (let i = 0; i < 20; i++) {
      const [x, z] = [x0 + zufall() * (x1 - x0), z0 + zufall() * (z1 - z0)];
      if (raster.frei(x, z, 0.4) && !(z > -20 && Math.abs(x) < 1.8)) return [x, z];
    }
    return [x0, z0];
  };
  for (let i = 0; i < (handy ? 95 : 330); i++) {
    let hin = zufall() < 0.5;
    let start = platz(hin ? vorn : hinten);
    let ziel = platz(hin ? hinten : vorn);
    const p = zufall() * 1.25 - 0.1; // Schon mitten auf dem Weg, damit es gleich voll ist
    const q = Math.max(0, Math.min(1, p));
    const tempo = 1.25 + zufall() * 0.5;
    let geht = p > 0 && p < 1;
    let zoegert = zufall() * 2.5;
    const wartehaltung = haltungen[(["steht", "handy", "handy", "redet", "verschraenkt", "steht"] as const)[Math.floor(zufall() * 6)]];
    menschen.dazu(plan.tracht, start[0] + (ziel[0] - start[0]) * q, 0, start[1] + (ziel[1] - start[1]) * q, {
      dreh: Math.atan2(ziel[0] - start[0], ziel[1] - start[1]), tempo: geht ? tempo : 0,
      tu: (m, dt) => {
        if (geht) {
          m.haltung = haltungen.steht;
          // Wer bei Rot noch unterwegs ist, beeilt sich.
          if (geheZu(m, ziel[0], ziel[1], verkehr.gruen() > 0 ? tempo : 2.6, dt)) {
            geht = false;
            hin = !hin;
            start = ziel;
            ziel = platz(hin ? hinten : vorn);
            zoegert = zufall() * 3;
          }
          return;
        }
        m.tempo *= Math.max(0, 1 - dt * 6);
        m.haltung = m.tempo < 0.2 ? wartehaltung : haltungen.steht;
        const soll = hin ? Math.PI : 0;
        m.dreh += Math.atan2(Math.sin(soll - m.dreh), Math.cos(soll - m.dreh)) * Math.min(1, dt * 2);
        const rest = verkehr.gruen();
        if (rest > 26) {
          zoegert -= dt;
          geht = zoegert < 0;
        }
      },
    });
  }
  // In der Gasse und auf den Gehwegen läuft immer jemand.
  const umfeld: Umfeld = { raster, hoehe: () => 0, gebiete: [{ feld: [-14, 3, -116, -60], gewicht: 1, laengs: false }, { feld: [-36, 32, -60, -54], gewicht: 1, laengs: true }], zebra: null, gruen: () => 0, zufall };
  wandere(umfeld, menschen, plan, handy ? 25 : 90);
}

/** Times Square: Taxis in beiden Richtungen, volle Gehwege, Leute auf dem Zebrastreifen. */
export function broadway({ plan, raster, menschen, verkehr, zufall, handy }: Kreuzung) {
  // Hier zeigt die Straße von der Kamera weg. x läuft in die Tiefe, z nach rechts.
  verkehr.zebra = 7.9;
  verkehr.halt = 3.2;
  verkehr.zeit = 12;
  for (const [z, hin] of [[4.9, 1], [8.7, 1], [-5.7, -1], [-9.5, -1]] as const) verkehr.fuelle({ z, hin, tempo: 10, ampel: true }, plan.verkehr, handy ? 0.7 : 1.1, plan.lacke, menschen, plan.tracht, 0);
  const umfeld: Umfeld = {
    raster, hoehe: () => 0,
    gebiete: [{ feld: [3, 105, 12.6, 21], gewicht: 1, laengs: true }, { feld: [3, 105, -21, -12.6], gewicht: 1, laengs: true }],
    zebra: { x: 7.9, nah: 12, fern: -12 }, gruen: () => verkehr.gruen(), zufall,
  };
  wandere(umfeld, menschen, plan, handy ? 95 : 330);
  for (let i = 0; i < (handy ? 20 : 60); i++) {
    const z = (zufall() < 0.5 ? -1 : 1) * (12.8 + zufall() * 5);
    const x = 8 + zufall() ** 1.5 * 70;
    if (raster.frei(x, z, 0.4)) menschen.dazu(plan.tracht, x, 0, z, { haltung: haltungen[(["foto", "handy", "redet", "steht", "winkt"] as const)[i % 5]], gestik: 0.5, tu: bleibe });
  }
}

function wandere(umfeld: Umfeld, menschen: Menschen, plan: Ortsplan, anzahl: number) {
  const { zufall, raster } = umfeld;
  for (let i = 0; i < anzahl; i++) {
    const g = i % umfeld.gebiete.length;
    const [x0, x1, z0, z1] = umfeld.gebiete[g].feld;
    for (let k = 0; k < 20; k++) {
      const [x, z] = [x0 + zufall() ** 1.4 * (x1 - x0), z0 + zufall() * (z1 - z0)];
      if (!raster.frei(x, z, 0.4)) continue;
      const tempo = 1.1 + zufall() * 0.6;
      const tu: Mensch["tu"] = streune(umfeld, g, tempo, 0.15);
      menschen.dazu(plan.tracht, x, 0, z, { tu, tempo });
      break;
    }
  }
}
