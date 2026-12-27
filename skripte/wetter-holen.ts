/**
 * Holt die Daten der Wetterseite: Vorhersage, amtliche Warnungen und die Weltkarte für den Globus.
 * Läuft alle drei Stunden bei GitHub. Von Hand: `npm run wetter`
 */
import { copyFile, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { crc32, deflateSync } from "node:zlib";
import { leseGrib, type Karte } from "../src/daten/grib.ts";
import { ortsdatei, weltdatei, weltgrenzen, wetterorte, type Vorhersage, type Warnung, type Weltverzeichnis, type Wetterort } from "../src/daten/orte.ts";
import { leseVorhersagen, vorhersageAdresse } from "../src/daten/vorhersage.ts";
import { STUNDE } from "../src/daten/zeit.ts";
import { hole, holeJson } from "./abruf.ts";

const ORDNER = new URL("../public/wetter/", import.meta.url);
const jetzt = Math.floor(Date.now() / 1000);

// ---- Vorhersage und Warnungen ----

type Alarm = Record<"headline_de" | "description_de" | "event_de" | "onset" | "effective" | "expires", string | null> & {
  event_code: number | null;
};

/** So viele Orte passen in eine Anfrage. Alle auf einmal wären eine zu lange Adresse. */
const PAKET = 100;

async function holeVorhersagen(orte: Wetterort[]): Promise<Vorhersage[]> {
  const vorhersagen = leseVorhersagen(await holeJson(vorhersageAdresse(orte)), orte);
  return Promise.all(
    orte.map(async (ort, i) => ({
      geholt: jetzt,
      ...vorhersagen[i],
      warnungen: ort.land === "Deutschland" ? await holeWarnungen(ort.breite, ort.laenge) : [],
    })),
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

/** So viele Weltkarten im Abstand von drei Stunden werden gespeichert. Das reicht auch, wenn ein paar Läufe ausfallen. */
const KARTEN = 6;

/** Sucht den neuesten Lauf, der schon fertig ist. Die erste Stunde liegt kurz vor jetzt, die übrigen danach. */
async function neuesterLauf() {
  const schritt = 6 * STUNDE;
  for (let i = 0; i < 6; i++) {
    const lauf = (Math.floor(jetzt / schritt) - i) * schritt;
    const erste = Math.max(3, Math.floor((jetzt - lauf) / STUNDE / 3) * 3);
    const stunden = Array.from({ length: KARTEN }, (_, k) => erste + k * 3);
    // Die Stunden erscheinen nacheinander. Ist die letzte da, sind es alle.
    const antwort = await fetch(`${gfsDatei(lauf, stunden[KARTEN - 1], "0p50")}.idx`, { signal: AbortSignal.timeout(30_000) }).catch(() => null);
    if (antwort?.ok) return { lauf, stunden };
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

/** Holt die Weltkarten für eine Stunde des Laufs. */
async function holeWeltkarte(lauf: number, stunde: number) {
  const [wolken, regen, temperatur, u, v, schnee, eis] = await holeKarten(gfsDatei(lauf, stunde, "0p50"), [
    "TCDC:entire atmosphere",
    "PRATE:surface",
    "TMP:2 m above ground",
    "UGRD:10 m above ground",
    "VGRD:10 m above ground",
    "SNOD:surface",
    "ICEC:surface",
  ]);
  const zeit = lauf + stunde * STUNDE;
  const [kalt, warm] = weltgrenzen.temperatur;
  const windbyte = (wert: number) => wert / (2 * weltgrenzen.wind) + 0.5;
  await schreibeBild(weltdatei("himmel", zeit), [wolken, regen, temperatur], [
    (w) => w / 100,
    (kg) => Math.sqrt((kg * 3600) / weltgrenzen.niederschlag), // Die Wurzel lässt auch schwachen Regen erkennen.
    (kelvin) => (kelvin - 273.15 - kalt) / (warm - kalt),
  ]);
  const weiss = { ...schnee, werte: schnee.werte.map((s, i) => Math.max((s || 0) / 0.12, eis.werte[i] || 0)) };
  await schreibeBild(weltdatei("wind", zeit), [u, v, weiss], [windbyte, windbyte, (w) => w]);
  return zeit;
}

async function holeWelt() {
  const { lauf, stunden } = await neuesterLauf();
  const zeiten: number[] = [];
  for (const stunde of stunden) zeiten.push(await holeWeltkarte(lauf, stunde));
  await writeFile(new URL("welt.json", ORDNER), JSON.stringify({ zeiten, lauf } satisfies Weltverzeichnis) + "\n");
  // Erst jetzt weg mit den alten Karten.
  const gueltig = new Set(zeiten.flatMap((zeit) => [weltdatei("himmel", zeit), weltdatei("wind", zeit)]));
  for (const name of await readdir(ORDNER)) if (/^welt-(himmel|wind)/.test(name) && !gueltig.has(name)) await rm(new URL(name, ORDNER));
  // Nur für die Umstellung: Die bisherige Seite sucht noch die alten Namen. Fällt mit der neuen Seite weg.
  const zeit = zeiten.reduce((x, y) => (Math.abs(y - jetzt) < Math.abs(x - jetzt) ? y : x));
  for (const art of ["himmel", "wind"] as const) await copyFile(new URL(weltdatei(art, zeit), ORDNER), new URL(`welt-${art}.png`, ORDNER));
  await writeFile(new URL("welt.json", ORDNER), JSON.stringify({ zeiten, lauf, zeit }) + "\n");
  console.log(`Weltkarten: Lauf ${new Date(lauf * 1000).toISOString()}, Stunden ${stunden.join(", ")}`);

  // Land, Höhe und Bewuchs ändern sich kaum. Diese Karte liegt fest im Repository.
  if (process.argv.includes("--boden")) {
    const boden = await holeKarten(gfsDatei(lauf, stunden[0], "0p25"), ["HGT:surface", "VEG:surface", "LAND:surface"]);
    await schreibeBild("welt-boden.png", boden, [(m) => Math.sqrt(Math.max(0, m) / 6000), (p) => p / 100, (l) => l]);
  }
}

await mkdir(ORDNER, { recursive: true });
await Promise.all([holeOrte(), holeWelt()]);
