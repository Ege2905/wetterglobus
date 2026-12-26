/**
 * Holt die Daten der Wetterseite: Vorhersage, amtliche Warnungen und die Weltkarte für den Globus.
 * Läuft bei GitHub vor jedem Bau der Seite. Von Hand: `npm run wetter`
 */
import { mkdir, rm, writeFile } from "node:fs/promises";
import { crc32, deflateSync } from "node:zlib";
import { leseGrib, type Karte } from "../src/daten/grib.ts";
import { ortsdatei, vorhersagefelder, weltgrenzen, wetterorte, type Vorhersage, type Vorhersagefeld, type Warnung, type Wetterort } from "../src/daten/orte.ts";
import { STUNDE } from "../src/daten/zeit.ts";
import { hole, holeJson } from "./abruf.ts";

const ORDNER = new URL("../public/wetter/", import.meta.url);
const jetzt = Math.floor(Date.now() / 1000);

// ---- Vorhersage und Warnungen ----

type Meteo = { hourly: Record<string, (number | null)[]> };
type Alarm = Record<"headline_de" | "description_de" | "event_de" | "onset" | "effective" | "expires", string | null> & {
  event_code: number | null;
};

/** So viele Orte passen in eine Anfrage. Alle auf einmal wären eine zu lange Adresse. */
const PAKET = 100;

async function holeVorhersagen(orte: Wetterort[]): Promise<Vorhersage[]> {
  const frage = new URLSearchParams({
    latitude: orte.map((o) => o.breite).join(),
    longitude: orte.map((o) => o.laenge).join(),
    hourly: Object.values(vorhersagefelder).join(),
    wind_speed_unit: "ms",
    timeformat: "unixtime",
    past_hours: "2",
    forecast_hours: "168",
  });
  const antwort = (await holeJson(`https://api.open-meteo.com/v1/forecast?${frage}`)) as Meteo[];
  if (!Array.isArray(antwort) || antwort.length !== orte.length)
    throw new Error("Open-Meteo hat ein unbekanntes Format geliefert");
  return Promise.all(
    orte.map(async (ort, i) => {
      const zeit = antwort[i].hourly.time as number[];
      if (zeit.some((z, k) => z !== zeit[0] + k * STUNDE)) throw new Error(`Open-Meteo: Stunden fehlen für ${ort.name}`);
      const felder = Object.entries(vorhersagefelder) as [Vorhersagefeld, string][];
      const werte = Object.fromEntries(
        felder.map(([feld, name]) => {
          const liste = antwort[i].hourly[name];
          if (liste?.length !== zeit.length) throw new Error(`Open-Meteo: ${name} fehlt für ${ort.name}`);
          return [feld, liste];
        }),
      ) as Record<Vorhersagefeld, (number | null)[]>;
      const warnungen = ort.land === "Deutschland" ? await holeWarnungen(ort.breite, ort.laenge) : [];
      return { geholt: jetzt, beginn: zeit[0], werte, warnungen };
    }),
  );
}

/** Holt alle Orte nacheinander in Paketen und schreibt erst, wenn alles da ist. */
async function holeOrte() {
  const alle: Vorhersage[] = [];
  for (let i = 0; i < wetterorte.length; i += PAKET) alle.push(...(await holeVorhersagen(wetterorte.slice(i, i + PAKET))));
  await rm(new URL("orte/", ORDNER), { recursive: true, force: true });
  await mkdir(new URL("orte/", ORDNER), { recursive: true });
  await Promise.all(alle.map((v, i) => writeFile(new URL(ortsdatei(wetterorte[i].name), ORDNER), JSON.stringify(v) + "\n")));
  console.log(`Vorhersage: ${alle.length} Orte, ${alle.reduce((n, v) => n + v.warnungen.length, 0)} Warnungen`);
}

async function holeWarnungen(breite: number, laenge: number): Promise<Warnung[]> {
  const { alerts } = (await holeJson(`https://api.brightsky.dev/alerts?lat=${breite}&lon=${laenge}`)) as { alerts: Alarm[] };
  const sekunden = (text: string | null) => (text ? Date.parse(text) / 1000 : null);
  return alerts.map((a) => ({
    titel: a.headline_de ?? "",
    text: a.description_de ?? "",
    ereignis: a.event_de ?? "",
    code: a.event_code ?? 0,
    von: sekunden(a.onset) ?? sekunden(a.effective) ?? jetzt,
    bis: sekunden(a.expires) ?? jetzt + 24 * STUNDE,
  }));
}

// ---- Weltkarte aus dem Modell GFS ----

const GFS = "https://noaa-gfs-bdp-pds.s3.amazonaws.com";

/** Adresse einer Modelldatei. Der Lauf startet um 0, 6, 12 oder 18 Uhr Weltzeit. */
function gfsDatei(lauf: number, stunde: number, raster: string) {
  const text = new Date(lauf * 1000).toISOString();
  const [tag, uhr] = [text.slice(0, 10).replaceAll("-", ""), text.slice(11, 13)];
  return `${GFS}/gfs.${tag}/${uhr}/atmos/gfs.t${uhr}z.pgrb2.${raster}.f${String(stunde).padStart(3, "0")}`;
}

/** Sucht den neuesten Lauf, der schon fertig ist, und darin die Stunde, die am besten zu jetzt passt. */
async function neuesterLauf() {
  const schritt = 6 * STUNDE;
  for (let i = 0; i < 6; i++) {
    const lauf = (Math.floor(jetzt / schritt) - i) * schritt;
    const stunde = Math.max(3, Math.round((jetzt - lauf) / STUNDE / 3) * 3);
    const antwort = await fetch(`${gfsDatei(lauf, stunde, "0p50")}.idx`, { signal: AbortSignal.timeout(30_000) }).catch(() => null);
    if (antwort?.ok) return { lauf, stunde };
  }
  throw new Error("Kein aktueller GFS-Lauf gefunden");
}

/** Die Datei ist riesig. Das Verzeichnis `.idx` sagt, wo die gesuchten Karten liegen, nur die werden geladen. */
async function holeKarten(datei: string, namen: string[]): Promise<Karte[]> {
  const zeilen = (await (await hole(`${datei}.idx`)).text()).trim().split("\n").map((z) => z.split(":"));
  return Promise.all(
    namen.map(async (name) => {
      const i = zeilen.findIndex((z) => `${z[3]}:${z[4]}` === name && !z[5].includes("ave"));
      if (i < 0) throw new Error(`GFS: ${name} fehlt`);
      const antwort = await hole(datei, { Range: `bytes=${zeilen[i][1]}-${Number(zeilen[i + 1]?.[1] ?? 1e12) - 1}` });
      if (antwort.status !== 206) throw new Error("GFS: Der Server schickt keine Teile der Datei");
      return leseGrib(new Uint8Array(await antwort.arrayBuffer()));
    }),
  );
}

/** Schreibt drei Karten als Rot, Grün und Blau in ein Bild. Links ist 180° West, oben der Nordpol. */
async function schreibeBild(name: string, karten: Karte[], wandle: ((wert: number) => number)[]) {
  const { breite, hoehe } = karten[0];
  if (karten.some((k) => k.breite !== breite || k.hoehe !== hoehe)) throw new Error("GFS: Karten sind verschieden groß");
  const zeile = breite * 3 + 1;
  const roh = Buffer.alloc(zeile * hoehe);
  for (let y = 0; y < hoehe; y++) {
    roh[y * zeile] = 1; // Filter 1: Jeder Punkt speichert nur den Unterschied zum linken Nachbarn.
    const davor = [0, 0, 0];
    for (let x = 0; x < breite; x++)
      for (let k = 0; k < 3; k++) {
        const wert = karten[k].werte[y * breite + ((x + breite / 2) % breite)];
        const byte = Math.round(Math.max(0, Math.min(1, wandle[k](Number.isNaN(wert) ? 0 : wert))) * 255);
        roh[y * zeile + 1 + x * 3 + k] = byte - davor[k];
        davor[k] = byte;
      }
  }
  const stueck = (art: string, inhalt: Buffer) => {
    const kern = Buffer.concat([Buffer.from(art), inhalt]);
    const [laenge, summe] = [Buffer.alloc(4), Buffer.alloc(4)];
    laenge.writeUInt32BE(inhalt.length);
    summe.writeUInt32BE(crc32(kern));
    return Buffer.concat([laenge, kern, summe]);
  };
  const kopf = Buffer.alloc(13);
  kopf.writeUInt32BE(breite, 0);
  kopf.writeUInt32BE(hoehe, 4);
  kopf.set([8, 2, 0, 0, 0], 8); // 8 Bit je Farbe, RGB
  const signatur = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const bild = [signatur, stueck("IHDR", kopf), stueck("IDAT", deflateSync(roh, { level: 9 })), stueck("IEND", Buffer.alloc(0))];
  await writeFile(new URL(name, ORDNER), Buffer.concat(bild));
}

async function holeWelt() {
  const { lauf, stunde } = await neuesterLauf();
  const datei = gfsDatei(lauf, stunde, "0p50");
  const [wolken, regen, temperatur, u, v, schnee, eis] = await holeKarten(datei, [
    "TCDC:entire atmosphere",
    "PRATE:surface",
    "TMP:2 m above ground",
    "UGRD:10 m above ground",
    "VGRD:10 m above ground",
    "SNOD:surface",
    "ICEC:surface",
  ]);
  const [kalt, warm] = weltgrenzen.temperatur;
  const windbyte = (wert: number) => wert / (2 * weltgrenzen.wind) + 0.5;
  await schreibeBild("welt-himmel.png", [wolken, regen, temperatur], [
    (w) => w / 100,
    (kg) => Math.sqrt((kg * 3600) / weltgrenzen.niederschlag), // Die Wurzel lässt auch schwachen Regen erkennen.
    (kelvin) => (kelvin - 273.15 - kalt) / (warm - kalt),
  ]);
  const weiss = { ...schnee, werte: schnee.werte.map((s, i) => Math.max((s || 0) / 0.12, eis.werte[i] || 0)) };
  await schreibeBild("welt-wind.png", [u, v, weiss], [windbyte, windbyte, (w) => w]);
  await writeFile(new URL("welt.json", ORDNER), JSON.stringify({ zeit: lauf + stunde * STUNDE, lauf }) + "\n");
  console.log(`Weltkarte: Lauf ${new Date(lauf * 1000).toISOString()}, Stunde ${stunde}`);

  // Land, Höhe und Bewuchs ändern sich kaum. Diese Karte liegt fest im Repository.
  if (process.argv.includes("--boden")) {
    const boden = await holeKarten(gfsDatei(lauf, stunde, "0p25"), ["HGT:surface", "VEG:surface", "LAND:surface"]);
    await schreibeBild("welt-boden.png", boden, [(m) => Math.sqrt(Math.max(0, m) / 6000), (p) => p / 100, (l) => l]);
  }
}

await mkdir(ORDNER, { recursive: true });
await Promise.all([holeOrte(), holeWelt()]);
