/**
 * Liest Wetterkarten im Format GRIB2, so wie sie der amerikanische Wetterdienst NOAA verteilt.
 * Unterstützt werden die drei Packarten, die im Modell GFS vorkommen (5.0, 5.2 und 5.3).
 */
export type Karte = { breite: number; hoehe: number; werte: Float32Array };

/** Liest Zahlen mit beliebig vielen Bits hintereinander. */
function bitleser(bytes: Uint8Array, start: number) {
  let stelle = start * 8;
  return {
    lies(bits: number): number {
      let wert = 0;
      while (bits > 0) {
        const frei = 8 - (stelle & 7);
        const nimm = Math.min(frei, bits);
        const teil = (bytes[stelle >> 3] >> (frei - nimm)) & ((1 << nimm) - 1);
        wert = wert * 2 ** nimm + teil;
        stelle += nimm;
        bits -= nimm;
      }
      return wert;
    },
    zumByte() {
      stelle = Math.ceil(stelle / 8) * 8;
    },
  };
}

/** In GRIB steht das Vorzeichen im ersten Bit, nicht im Zweierkomplement. */
const mitVorzeichen = (wert: number, bits: number) => {
  const grenze = 2 ** (bits - 1);
  return wert >= grenze ? grenze - wert : wert;
};

export function leseGrib(bytes: Uint8Array): Karte {
  const sicht = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (sicht.getUint32(0) !== 0x47524942 || bytes[7] !== 2) throw new Error("Das ist keine GRIB2-Datei");
  const teile = new Map<number, number>();
  for (let ort = 16; ort < bytes.length - 4; ort += sicht.getUint32(ort)) teile.set(bytes[ort + 4], ort);
  const [gitter, packung, maske, daten] = [3, 5, 6, 7].map((nummer) => {
    const ort = teile.get(nummer);
    if (ort === undefined) throw new Error(`GRIB: Abschnitt ${nummer} fehlt`);
    return ort;
  });

  const breite = sicht.getUint32(gitter + 30);
  const hoehe = sicht.getUint32(gitter + 34);
  const anzahl = sicht.getUint32(packung + 5);
  const art = sicht.getUint16(packung + 9);
  const grundwert = sicht.getFloat32(packung + 11);
  const zweier = 2 ** mitVorzeichen(sicht.getUint16(packung + 15), 16);
  const zehner = 10 ** -mitVorzeichen(sicht.getUint16(packung + 17), 16);
  const bits = bytes[packung + 19];
  const roh = new Float64Array(anzahl);

  if (art === 0) {
    const leser = bitleser(bytes, daten + 5);
    for (let i = 0; i < anzahl; i++) roh[i] = leser.lies(bits);
  } else if (art === 2 || art === 3) {
    const mitLuecken = bytes[packung + 22] > 0;
    const gruppen = sicht.getUint32(packung + 31);
    const [breiteAb, breiteBits] = [bytes[packung + 35], bytes[packung + 36]];
    const [laengeAb, laengeMal] = [sicht.getUint32(packung + 37), bytes[packung + 41]];
    const [letzteLaenge, laengeBits] = [sicht.getUint32(packung + 42), bytes[packung + 46]];
    const ordnung = art === 3 ? bytes[packung + 47] : 0;
    const oktette = art === 3 ? bytes[packung + 48] : 0;

    const leser = bitleser(bytes, daten + 5);
    const anfang = Array.from({ length: ordnung }, () => mitVorzeichen(leser.lies(oktette * 8), oktette * 8));
    const kleinster = ordnung ? mitVorzeichen(leser.lies(oktette * 8), oktette * 8) : 0;
    const liste = (n: number) => {
      const werte = Array.from({ length: gruppen }, () => leser.lies(n));
      leser.zumByte();
      return werte;
    };
    const basis = liste(bits);
    const breiten = liste(breiteBits).map((b) => b + breiteAb);
    const laengen = liste(laengeBits).map((l) => l * laengeMal + laengeAb);
    laengen[gruppen - 1] = letzteLaenge;

    let i = 0;
    for (let g = 0; g < gruppen; g++) {
      const voll = 2 ** (breiten[g] || bits) - 1;
      for (let k = 0; k < laengen[g]; k++) {
        const wert = breiten[g] ? leser.lies(breiten[g]) : 0;
        const fehlt = mitLuecken && (breiten[g] ? wert : basis[g]) === voll;
        roh[i++] = fehlt ? NaN : basis[g] + wert;
      }
    }
    // Gespeichert sind nur die Änderungen zum Nachbarn. Hier werden sie wieder aufaddiert.
    if (ordnung) {
      let [vorher, davor, n] = [0, 0, 0];
      for (let k = 0; k < anzahl; k++) {
        if (Number.isNaN(roh[k])) continue;
        const wert =
          n < ordnung ? anfang[n] : roh[k] + kleinster + (ordnung === 1 ? vorher : 2 * vorher - davor);
        roh[k] = wert;
        davor = vorher;
        vorher = wert;
        n++;
      }
    }
  } else throw new Error(`GRIB: Packart ${art} ist unbekannt`);

  const werte = new Float32Array(breite * hoehe).fill(NaN);
  const rechne = (wert: number) => (grundwert + wert * zweier) * zehner;
  if (bytes[maske + 5] === 255) roh.forEach((wert, i) => (werte[i] = rechne(wert)));
  else {
    const leser = bitleser(bytes, maske + 6);
    for (let i = 0, k = 0; i < werte.length; i++) if (leser.lies(1)) werte[i] = rechne(roh[k++]);
  }
  return { breite, hoehe, werte };
}
