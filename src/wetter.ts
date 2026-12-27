import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/hanken-grotesk";
import "./style.css";
import "./wetter.css";
import { codeText, lagen, lageVon, type Lage } from "./daten/lage.ts";
import { ortsdatei, wetterorte, type Ortswetter, type Vorhersage, type Wetterort, type Ziel } from "./daten/orte.ts";
import { entfernung, holeStandort, naechster } from "./daten/standort.ts";
import { leseVorhersagen, vorhersageAdresse } from "./daten/vorhersage.ts";
import { STUNDE } from "./daten/zeit.ts";
import { datumUhrzeit, eine, ganz, ortszeit, stundeText as deutscheZeit } from "./format.ts";
import { Globusschilder } from "./globusschilder.ts";
import { sonnenstand } from "./szene/rechnen.ts";
import type { Sonnenstand } from "./szene/bodenszene.ts";
import type { Schicht } from "./szene/globus.ts";
import { randlos } from "./randlos.ts";
import { verbindeSuche } from "./stadtsuche.ts";
import { Stundentabelle } from "./stundentabelle.ts";
import { findeGebiet, type Gebiet } from "./szene/gebiete.ts";
import { himmelsrichtung } from "./szene/weltkarte.ts";
import { szeneAus, vorlagen } from "./szene/wetterlage.ts";
import type { Wetterwelt } from "./szene/wetterwelt.ts";
import { html } from "./svg.ts";
import { Vorhersagebild } from "./vorhersagebild.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const leinwand = $<HTMLCanvasElement>("landschaft");
randlos();

/** Sonnenstände zum Auswählen. So gewählt, dass die Sonne gut im Bild steht. */
const tageszeiten = [
  { id: "morgen", name: "Morgen", sonne: { hoehe: 7, richtung: -24 } },
  { id: "mittag", name: "Mittag", sonne: { hoehe: 32, richtung: 28 } },
  { id: "abend", name: "Abend", sonne: { hoehe: 2.5, richtung: 16 } },
  { id: "nacht", name: "Nacht", sonne: { hoehe: -22, richtung: 60 } },
] as const satisfies { id: string; name: string; sonne: Sonnenstand }[];
type Tageszeit = (typeof tageszeiten)[number]["id"];

let ort: Ortswetter | null = null;
let welt: Wetterwelt | null = null;
let schilder: Globusschilder | null = null;
/** Alle Zeiten am Boden sind Ortszeit der gewählten Stadt. */
let { stundeText, uhrzeit, wochentagKurz } = ortszeit("Europe/Berlin");
/** Zeile der aktuellen Stunde, die fest gewählte und die unter der Maus. */
let jetzt = 0;
let gewaehlt = 0;
let vorschau: number | null = null;
/** `null` heißt: wie in Wirklichkeit. */
let lage: Lage | null = null;
let tageszeit: Tageszeit | null = null;

/** Name der Stadt, deren Landschaft zu sehen ist. */
const bildVon = (o: Ziel) => o.bild?.name ?? o.name;
const inOrt = (o: Ziel) => (o.bild ? "an deinem Standort" : `in ${o.name}`);
const fuerOrt = (o: Ziel) => (o.bild ? "für deinen Standort" : `für ${o.name}`);

const zeile = () => vorschau ?? gewaehlt;
const zeitVon = (i: number) => ort!.beginn + i * STUNDE;
const echteSonne = () => sonnenstand(zeitVon(zeile()) + STUNDE / 2, ort!.breite, ort!.laenge);
const wert = (feld: keyof Ortswetter["werte"], i = zeile()) => ort!.werte[feld][i];
const mitEinheit = (w: number | null, text: (w: number) => string, einheit: string) => (w === null ? "–" : `${text(w)}${einheit}`);

function meldeFehler(text: string | null) {
  $("meldung").textContent = text ?? "";
  $("meldung").hidden = text === null;
}

// ---- Diagramm ----

const diagramm = new Vorhersagebild(
  $("diagramm"),
  (i) =>
    `${stundeText(zeitVon(i))}: ${mitEinheit(wert("temperatur", i), ganz, " Grad")}, Niederschlagswahrscheinlichkeit ${mitEinheit(wert("chance", i), ganz, " %")}, ` +
    `UV-Index ${mitEinheit(wert("uv", i), eine, "")}`,
  (neu, fest) => {
    vorschau = fest ? null : neu;
    if (fest && neu !== null) gewaehlt = neu;
    zeige();
  },
);

const tabelle = new Stundentabelle($("stunden"), (neu) => {
  gewaehlt = neu;
  vorschau = null;
  zeige();
});

// ---- Anzeige ----

function zeige() {
  if (!ort) return;
  const i = zeile();
  const zeit = zeitVon(i);
  const muster = lage && lagen.find(({ id }) => id === lage)!;
  const sonne = tageszeiten.find(({ id }) => id === tageszeit)?.sonne ?? echteSonne();
  welt?.zeige(muster ? vorlagen[muster.id] : szeneAus(ort, zeit, i), sonne);

  $("wann").classList.toggle("jetzt", !muster && i === jetzt);
  $("wann").textContent = muster ? "Beispielansicht" : i === jetzt ? `Jetzt, ${stundeText(zeit)}` : stundeText(zeit);
  if (!muster && ort.zone !== "Europe/Berlin") $("wann").textContent += " (Ortszeit)";
  $("grad").textContent = muster ? muster.name : mitEinheit(wert("temperatur"), ganz, "°");
  $("lagetext").textContent = muster ? `Das ist nicht das Wetter ${inOrt(ort)}.` : codeText(wert("code") ?? -1);
  $("nebenwerte").textContent = muster
    ? ""
    : `Gefühlt ${mitEinheit(wert("gefuehlt"), ganz, "°")}, Wind ${mitEinheit(wert("wind"), (w) => ganz(w * 3.6), " km/h")}` +
      (wert("richtung") === null ? "" : ` aus ${himmelsrichtung(wert("richtung")!)}`);
  $("bodenansicht").classList.toggle("bunt", !!welt?.boden.plan(bildVon(ort)).strasse);
  $("wahrzeichen").textContent = welt && !ort.bild ? `Im Bild: ${welt.boden.plan(ort.name).bild}` : "";
  $("echt").hidden = !muster && i === jetzt && !tageszeit;
  $("echt").textContent = muster || tageszeit ? "Echtes Wetter zeigen" : "Zurück zu jetzt";
  // Beim Überfahren mit der Maus soll der Knopf nicht das Bild verschieben.
  $("echt").style.visibility = vorschau !== null && !muster && !tageszeit && gewaehlt === jetzt ? "hidden" : "";
  zeigeWarnungen(muster ? null : zeit);
  diagramm.waehle(i);
  tabelle.waehle(i);
  for (const knopf of $("lagen").querySelectorAll("button"))
    knopf.setAttribute("aria-pressed", String((knopf.dataset.id || null) === lage));
  for (const knopf of $("tageszeiten").querySelectorAll("button"))
    knopf.setAttribute("aria-pressed", String((knopf.dataset.id || null) === tageszeit));
}

let warnstand = "";
/** Warnungen stehen im Wortlaut des Wetterdienstes da. Rot sind die, die zur gezeigten Stunde gelten. */
function zeigeWarnungen(zeit: number | null) {
  const liste = zeit === null ? [] : ort!.warnungen.filter((w) => w.bis > zeit).sort((a, b) => a.von - b.von);
  const stand = `${ort!.name}|${liste.map((w) => `${w.titel}${w.von}${w.von <= zeit!}`).join("|")}`;
  if (stand === warnstand) return; // Sonst klappen offene Warnungen bei jeder Mausbewegung zu.
  warnstand = stand;
  $("warnungen").replaceChildren(
    ...liste.map((w) => {
      const gilt = w.von <= zeit!;
      return html(
        "details",
        gilt ? { class: "gilt" } : {},
        html("summary", {}, gilt ? w.titel : `${w.titel}, ab ${stundeText(w.von)}`),
        html("p", {}, w.text),
        html("p", {}, `Gültig von ${stundeText(w.von)} bis ${stundeText(w.bis)}. Quelle: Deutscher Wetterdienst, abgerufen am ${datumUhrzeit(ort!.warnungenVon)}.`),
      );
    }),
  );
}

/** Bei GitHub kommt alle drei Stunden neues Wetter. Fehlt es dreimal, sagt die Seite Bescheid. */
const zuAlt = (zeit: number) => Date.now() / 1000 - zeit > 10 * STUNDE;

/** Was an den gezeigten Daten zu alt ist, oder `null`. */
function altersmeldung(o: Ortswetter): string | null {
  if (zuAlt(o.geholt)) return `Die Vorhersage ist veraltet, sie stammt vom ${datumUhrzeit(o.geholt)}. Warnungen können fehlen.`;
  if (o.land === "Deutschland" && !o.bild && zuAlt(o.warnungenVon)) return "Die amtlichen Warnungen sind gerade nicht aktuell. Es können welche fehlen.";
  return null;
}

function setzeOrt(neu: Ortswetter) {
  // Die gewählte Uhrzeit bleibt beim Wechsel, auch wenn die Dateien zu verschiedenen Stunden beginnen.
  const bisher = ort && gewaehlt !== jetzt ? zeitVon(gewaehlt) : null;
  ort = neu;
  const stunden = neu.werte.temperatur.map((_, i) => zeitVon(i));
  const nummer = (zeit: number) => Math.max(0, Math.min(stunden.length - 1, Math.floor((zeit - neu.beginn) / STUNDE)));
  jetzt = nummer(Date.now() / 1000);
  gewaehlt = bisher === null ? jetzt : nummer(bisher);
  vorschau = null;
  const amtlich = neu.bild ? "gibt es hier nur für die Städte" : neu.land !== "Deutschland" ? "gibt es hier nur für Deutschland" : neu.warnungenVon ? `abgerufen am ${datumUhrzeit(neu.warnungenVon)}` : "konnten nicht geladen werden";
  $("stand").textContent = `Vorhersage ${fuerOrt(neu)} abgerufen am ${datumUhrzeit(neu.geholt)}. Amtliche Warnungen: ${amtlich}.`;
  const zuMelden = altersmeldung(neu);
  if (zuMelden) meldeFehler(zuMelden);
  $("ortsname").textContent = neu.name;
  $("hinweis").hidden = !neu.bild;
  if (neu.bild)
    $("hinweis").textContent =
      (welt ? `Im Bild: ${neu.bild.name}, ${neu.bild.km} km entfernt. ` : "") +
      (neu.land === "Deutschland" ? `Amtliche Warnungen stehen nur bei den Städten, zum Beispiel ${neu.bild.name}.` : "");
  ({ stundeText, uhrzeit, wochentagKurz } = ortszeit(neu.zone));
  diagramm.setze(stunden, jetzt, neu.werte, wochentagKurz, (zeit) => `${wochentagKurz(zeit).split(",")[0]}, ${uhrzeit(zeit)} Uhr`);
  tabelle.setze(
    stunden.map((zeit, i) => ({
      zeit,
      code: neu.werte.code[i],
      temperatur: neu.werte.temperatur[i],
      nacht: sonnenstand(zeit + STUNDE / 2, neu.breite, neu.laenge).hoehe < -1,
      glatt: lageVon(neu, zeit, i) === "eis",
    })),
    jetzt,
    { tag: wochentagKurz, uhr: uhrzeit },
  );
  welt?.setzeOrt({ ...neu, name: bildVon(neu) });
  zeige();
}

/** Der Ort, der zuletzt verlangt wurde. Kommt eine ältere Datei später an, zählt sie nicht mehr. */
let verlangt = "";

/** Fragt Open-Meteo direkt nach einer Stadt. Warnungen sind nicht dabei. */
async function holeLive(ziel: Wetterort): Promise<Pick<Vorhersage, "geholt" | "beginn" | "werte">> {
  const antwort = await fetch(vorhersageAdresse([ziel]), { signal: AbortSignal.timeout(8000), referrerPolicy: "no-referrer" });
  if (!antwort.ok) throw new Error(`Open-Meteo: Status ${antwort.status}`);
  return { geholt: Math.floor(Date.now() / 1000), ...leseVorhersagen(await antwort.json(), [ziel])[0] };
}

/** Die gespeicherte Vorhersage. Fehlt sie, wird direkt gefragt. */
async function holeOrt(ziel: Ziel): Promise<Ortswetter> {
  if (ziel.bild) return { ...ziel, ...(await holeLive(ziel)), warnungen: [], warnungenVon: 0 };
  try {
    const antwort = await fetch(`./wetter/${ortsdatei(ziel.name)}`, { cache: "no-cache" });
    if (!antwort.ok) throw new Error(`Vorhersage: Status ${antwort.status}`);
    const daten = (await antwort.json()) as Vorhersage;
    return { ...ziel, ...daten, warnungenVon: daten.geholt };
  } catch (fehler) {
    console.warn(fehler);
    return { ...ziel, ...(await holeLive(ziel)), warnungen: [], warnungenVon: 0 };
  }
}

/** So alt darf die Vorhersage der gezeigten Stadt sein, bevor die Seite selbst nachfragt. */
const FRISCH = STUNDE / 2;
let letzterVersuch = { name: "", zeit: 0 };

/** Ersetzt die gespeicherte Vorhersage durch eine ganz neue. Klappt es nicht, bleibt die gespeicherte stehen. */
async function frischeAuf() {
  const alt = ort;
  const nun = Date.now() / 1000;
  if (!alt || nun - alt.geholt < FRISCH) return;
  // Nach einem Fehler nicht jede Minute neu fragen.
  if (letzterVersuch.name === alt.name && nun - letzterVersuch.zeit < FRISCH / 3) return;
  letzterVersuch = { name: alt.name, zeit: nun };
  try {
    const neu = await holeLive(alt);
    if (ort !== alt) return; // Inzwischen ist eine andere Stadt gewählt.
    if (altersmeldung(alt)) meldeFehler(null);
    setzeOrt({ ...alt, ...neu });
  } catch (fehler) {
    console.warn("Keine neue Vorhersage, die gespeicherte bleibt stehen.", fehler);
  }
}
/** Ist gerade eine Stadt zu sehen? Auf dem Globus wird nicht nachgefragt. */
let amBoden = false;
const frischeAufWennNoetig = () => {
  if (amBoden && !document.hidden) void frischeAuf();
};
setInterval(frischeAufWennNoetig, 60_000);
document.addEventListener("visibilitychange", frischeAufWennNoetig);

/** Lädt die Vorhersage einer Stadt und zeigt sie. Meldet, ob es geklappt hat. */
async function waehleOrt(ziel: Ziel): Promise<boolean> {
  if (ziel.name === ort?.name && ziel.breite === ort.breite && ziel.laenge === ort.laenge) return true;
  verlangt = ziel.name;
  try {
    const daten = await holeOrt(ziel);
    if (verlangt !== ziel.name) return false;
    meldeFehler(null);
    setzeOrt(daten);
    frischeAufWennNoetig();
    return true;
  } catch (fehler) {
    console.error(fehler);
    if (verlangt === ziel.name) {
      verlangt = "";
      meldeFehler(`Die Vorhersage ${fuerOrt(ziel)} konnte nicht geladen werden. Bitte versuche es noch einmal.`);
    }
    return false;
  }
}

/** Springt unten von einer Stadt in die nächste, ohne Umweg über den Globus. */
function wechsleStadt(ziel: Ziel) {
  lage = tageszeit = null;
  void waehleOrt(ziel).then(zeige);
}

$("echt").addEventListener("click", () => {
  if (lage || tageszeit) lage = tageszeit = null;
  else gewaehlt = jetzt;
  zeige();
});

// ---- Menü ----

function oeffneMenue(offen: boolean) {
  $("menue").hidden = !offen;
  $("burger").setAttribute("aria-expanded", String(offen));
}
$("burger").addEventListener("click", () => oeffneMenue($("menue").hidden));
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || $("menue").hidden) return;
  oeffneMenue(false);
  $("burger").focus();
});

const knopf = (id: string, name: string) => html("button", { type: "button", "data-id": id, "aria-pressed": "false" }, name);
$("lagen").append(knopf("", "Echtes Wetter"), ...lagen.map(({ id, name }) => knopf(id, name)));
$("tageszeiten").append(knopf("", "Echte Uhrzeit"), ...tageszeiten.map(({ id, name }) => knopf(id, name)));

const beiKnopf = (id: string, tu: (wahl: string) => void) =>
  $(id).addEventListener("click", (e) => {
    const ziel = (e.target as Element).closest("button");
    if (!ziel) return;
    tu(ziel.dataset.id ?? "");
    zeige();
  });
beiKnopf("lagen", (wahl) => {
  lage = (wahl || null) as Lage | null;
  // Im Dunkeln sähe man von der gewählten Lage fast nichts.
  if (lage && !tageszeit && ort && echteSonne().hoehe < 3) tageszeit = "mittag";
  if (!lage) tageszeit = null;
  if (innerWidth < 700) oeffneMenue(false);
});
beiKnopf("tageszeiten", (wahl) => (tageszeit = (wahl || null) as Tageszeit | null));

$("diagrammwahl").addEventListener("click", (e) => {
  const ziel = (e.target as Element).closest("button");
  if (!ziel) return;
  for (const knopf of $("diagrammwahl").querySelectorAll("button")) knopf.setAttribute("aria-pressed", String(knopf === ziel));
  diagramm.zeigeDiagramm(Number(ziel.dataset.id));
});

/** Am Handy sind die Diagramme anfangs zu, damit die Stadt zu sehen ist. Wer selbst umschaltet, behält seine Wahl. */
const schmal = matchMedia("(max-width: 44rem)");
let selbstGewaehlt = false;
function klappeDiagramme(zu: boolean) {
  $("vorhersage").classList.toggle("zu", zu);
  $("klappe").setAttribute("aria-expanded", String(!zu));
  $("klappe").title = zu ? "Diagramme zeigen" : "Diagramme ausblenden";
  if (!zu) diagramm.zeigeDiagramm();
}
klappeDiagramme(schmal.matches);
schmal.addEventListener("change", () => !selbstGewaehlt && klappeDiagramme(schmal.matches));
$("klappe").addEventListener("click", () => {
  selbstGewaehlt = true;
  klappeDiagramme($("klappe").getAttribute("aria-expanded") === "true");
});

// ---- Globus ----

const schichten: { id: Schicht; name: string }[] = [
  { id: "wolken", name: "Wolken" },
  { id: "wind", name: "Wind" },
  { id: "regen", name: "Niederschlag" },
  { id: "temperatur", name: "Temperatur" },
];
const an = new Set<Schicht>(["wolken", "wind", "regen"]);
$("schichten").append(...schichten.map(({ id, name }) => knopf(id, name)));

/** Am Handy liegen Ebenen und Legende hinter diesem Knopf, am Computer sind sie immer zu sehen. */
$("ebenen").addEventListener("click", () => {
  const auf = $("schichtleiste").classList.toggle("auf");
  $("ebenen").setAttribute("aria-expanded", String(auf));
  schilder?.ordneNeu(); // Namen weichen dem, was jetzt dort steht.
});

function zeigeSchichten() {
  for (const k of $("schichten").querySelectorAll("button")) k.setAttribute("aria-pressed", String(an.has(k.dataset.id as Schicht)));
  const skala = (titel: string, art: Schicht, links: string, rechts: string) =>
    html("div", {}, titel, html("i", { class: art }), html("div", { class: "enden" }, html("span", {}, links), html("span", {}, rechts)));
  $("legende").replaceChildren(
    ...(an.has("temperatur") ? [skala("Temperatur", "temperatur", "−40 °C", "40 °C")] : []),
    ...(an.has("regen") ? [skala("Niederschlag", "regen", "schwach", "stark")] : []),
    ...(an.has("wind") ? [skala("Wind", "wind", "schwach", "Sturm")] : []),
  );
}
beiKnopf("schichten", (wahl) => {
  const schicht = wahl as Schicht;
  if (an.has(schicht)) an.delete(schicht);
  else an.add(schicht);
  welt?.zeigeSchicht(schicht, an.has(schicht));
  if (schilder) schilder.zahlen = an.has("temperatur");
  zeigeSchichten();
});
zeigeSchichten();

function zeichneSchilder() {
  if (!welt?.globus || !welt.karte) return;
  if (!schilder) {
    schilder = new Globusschilder($("schilder"), welt.globus, welt.karte, wetterorte);
    schilder.zahlen = an.has("temperatur");
  }
  schilder.zeichne();
}

/** Fliegt vom Globus hinunter in eine Stadt. */
async function fliegeNach(ziel: Ziel) {
  if (welt?.ansicht !== "globus" || flugziel === ziel.name) return;
  flugziel = ziel.name;
  gewaehlt = jetzt;
  const da = await waehleOrt(ziel);
  if (flugziel !== ziel.name) return;
  flugziel = null;
  if (!da) return;
  void frischeAuf(); // Schon während des Flugs, dann ist unten alles neu.
  if (welt?.ansicht === "globus") welt.fliege("boden");
}
/** Dorthin geht es, sobald die Vorhersage da ist. */
let flugziel: string | null = null;

/** Land am zuletzt gewählten Punkt. Seine Städte stehen in der Suche oben. */
let landAmPunkt: string | undefined;
let leuchtet: Gebiet | null = null;
verbindeSuche<Wetterort>($<HTMLInputElement>("suche"), $("treffer"), {
  orte: () => wetterorte,
  land: () => (amBoden ? ort?.land : landAmPunkt),
  bild: (name) => welt?.boden.plan(name).bild ?? "",
  waehle: (ziel) => {
    oeffneSuche(false);
    geheZu(ziel);
  },
});

function geheZu(ziel: Ziel) {
  if (amBoden) wechsleStadt(ziel);
  else void fliegeNach(ziel);
}

// ---- Mein Standort ----

/** Wird nur auf Klick abgefragt, nur gerundet benutzt und nirgends gespeichert. */
$("standort").addEventListener("click", async () => {
  const knopf = $<HTMLButtonElement>("standort");
  if (knopf.ariaBusy === "true") return;
  knopf.ariaBusy = "true";
  try {
    const punkt = await holeStandort();
    const stadt = naechster(punkt, wetterorte);
    const land = welt?.karte && findeGebiet(welt.karte.gebiete, punkt.laenge, punkt.breite)?.land;
    meldeFehler(null);
    geheZu({
      ...punkt,
      name: "Dein Standort",
      land: land || stadt.land,
      zone: Intl.DateTimeFormat().resolvedOptions().timeZone || stadt.zone,
      bild: { name: stadt.name, km: Math.round(entfernung(punkt, stadt)) },
    });
  } catch (fehler) {
    const verboten = (fehler as GeolocationPositionError).code === 1;
    meldeFehler(
      verboten
        ? "Dein Standort ist nicht freigegeben. Erlaube ihn in deinem Browser oder suche eine Stadt in deiner Nähe."
        : "Dein Standort ließ sich nicht bestimmen. Versuche es noch einmal oder suche eine Stadt in deiner Nähe.",
    );
  } finally {
    knopf.ariaBusy = null;
  }
});

/** In der Stadt und am Handy liegt das Suchfeld hinter der Lupe. Auf dem Globus am Computer ist es immer zu sehen. */
function oeffneSuche(offen: boolean) {
  document.querySelector(".leiste")!.classList.toggle("sucht", offen);
  $("lupe").setAttribute("aria-expanded", String(offen));
  if (!offen) return;
  oeffneMenue(false);
  $("suche").focus();
}
$("lupe").addEventListener("mousedown", (e) => e.preventDefault()); // Sonst schließt das Feld schon vor dem Klick.
$("lupe").addEventListener("click", () => oeffneSuche($("lupe").getAttribute("aria-expanded") === "false"));
$("suche").addEventListener("blur", () => oeffneSuche(false));
$("suche").addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || $("lupe").getAttribute("aria-expanded") === "false") return;
  oeffneSuche(false);
  $("lupe").focus();
});

let letzterPunkt: Parameters<typeof zeigePunkt>[0] = null;
/** Lässt das Land an einem Punkt des Globus leuchten und zeigt sein Wetter, auf dem Meer das Wetter genau dort. */
function zeigePunkt(treffer: { laenge: number; breite: number; gebiet: Gebiet | null } | null | undefined) {
  if (!treffer || !welt?.karte) return;
  letzterPunkt = treffer;
  const { gebiet } = treffer;
  const imGebiet = gebiet && welt.karte.wetterIn(gebiet);
  const w = imGebiet ?? welt.karte.wetterBei(treffer.laenge, treffer.breite);
  if (gebiet !== leuchtet) welt.globus!.markiere(gebiet);
  leuchtet = gebiet;
  const zeilen: [string, string][] = [
    ["Temperatur", `${ganz(w.temperatur)} °C`],
    ["Wind", `${ganz(w.windtempo * 3.6)} km/h aus ${himmelsrichtung(w.windrichtung)}`],
    ["Wolken", `${ganz(w.wolken * 100)} %`],
    ["Niederschlag", w.niederschlag < 0.05 ? "keiner" : `${eine(w.niederschlag)} mm pro Stunde`],
  ];
  const breite = `${ganz(Math.abs(treffer.breite))}° ${treffer.breite < 0 ? "Süd" : "Nord"}`;
  const laenge = `${ganz(Math.abs(treffer.laenge))}° ${treffer.laenge < 0 ? "West" : "Ost"}`;
  landAmPunkt = gebiet?.land;
  $("punkt").replaceChildren(
    html("h3", {}, gebiet?.name ?? "Offenes Meer"),
    html("p", { class: "leise" }, imGebiet ? "Durchschnitt im ganzen Gebiet" : `${breite}, ${laenge}`),
    html("dl", {}, ...zeilen.flatMap(([name, text]) => [html("dt", {}, name), html("dd", {}, text)])),
  );
}

function zeigeKartenstand() {
  const { zeit, lauf } = welt!.karte!.stand;
  $("globuszeit").textContent = `Berechnetes Wetter für ${deutscheZeit(zeit)}`;
  $("gfsstand").textContent = `, Lauf vom ${datumUhrzeit(lauf)}`;
}

let kartePruefen = false;
/** Bleibt die Seite offen, wechselt der Globus von selbst zur nächsten Weltkarte. */
async function frischeGlobusAuf() {
  if (document.hidden || kartePruefen || !welt) return;
  kartePruefen = true;
  try {
    if (await welt.frischeKarteAuf()) {
      // Die Schilder zeigen Gradzahlen, sie entstehen beim nächsten Bild neu.
      $("schilder").replaceChildren();
      schilder = null;
      zeigeKartenstand();
      zeigePunkt(letzterPunkt);
    }
  } catch (fehler) {
    console.warn("Keine neue Weltkarte, die bisherige bleibt stehen.", fehler);
  } finally {
    kartePruefen = false;
  }
}
setInterval(() => void frischeGlobusAuf(), 5 * 60_000);
document.addEventListener("visibilitychange", () => void frischeGlobusAuf());

/** Blendet um, was zur Ansicht gehört. Während des Flugs ist nur das Bild zu sehen. */
function zeigeAnsicht(ansicht: "boden" | "globus" | null) {
  amBoden = ansicht === "boden";
  frischeAufWennNoetig();
  // Wetterlage und Tageszeit gelten nur für die Stadt, in der sie gewählt wurden.
  $("stadtmenue").hidden = !amBoden || !welt;
  if (ansicht === "globus" && (lage || tageszeit)) {
    lage = tageszeit = null;
    zeige();
  }
  $("bodenansicht").classList.toggle("weg-geblendet", ansicht !== "boden");
  $("globusansicht").hidden = false;
  $("globusansicht").classList.toggle("weg-geblendet", ansicht !== "globus");
  // Oben rechts steht die Suche, in der Stadt dazu der Weg zurück.
  const mitTasten = document.activeElement === $("flug");
  $("flug").hidden = ansicht !== "boden";
  $("suchfeld").hidden = $("lupe").hidden = $("standort").hidden = ansicht === null;
  document.querySelector(".leiste")!.classList.toggle("stadt", ansicht === "boden");
  if (mitTasten && ansicht !== "boden") leinwand.focus();
  if (ansicht === null) return;
  leinwand.setAttribute(
    "aria-label",
    ansicht === "boden"
      ? "Landschaft im gewählten Wetter. Pfeiltasten zum Umsehen, Minus zum Globus."
      : "Globus mit Wetter. Pfeiltasten zum Drehen, Plus und Minus zum Zoomen, Enter für den Punkt in der Mitte.",
  );
  if (ansicht === "globus" && welt?.karte) {
    zeigeKartenstand();
    if (!$("punkt").childElementCount) {
      const { laenge, breite } = ort ?? wetterorte[0];
      zeigePunkt({ laenge, breite, gebiet: findeGebiet(welt.karte.gebiete, laenge, breite) });
    }
  }
}
$("flug").addEventListener("click", () => welt?.fliege("globus"));

/** Ganz nah am Globus geht es hinunter in die nächste Stadt, wenn eine in der Nähe ist. */
function lande() {
  const mitte = welt?.globus?.trifft(0, 0);
  if (!mitte) return;
  const stadt = naechster(mitte, wetterorte);
  if (entfernung(mitte, stadt) < 670) void fliegeNach(stadt);
}

function zoome(faktor: number) {
  if (!welt?.ansicht) return;
  if (welt.ansicht === "globus") {
    if (!welt.globus!.zoome(faktor)) lande();
  } else if (faktor > 1.02) welt.fliege("globus");
}

// ---- Maus, Finger und Tasten ----

const finger = new Map<number, { x: number; y: number }>();
let gezogen = 0;
const spanne = () => {
  const [a, b] = [...finger.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
};
const stelle = (e: PointerEvent): [number, number] => {
  const r = leinwand.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2];
};

leinwand.addEventListener("pointerdown", (e) => {
  leinwand.setPointerCapture(e.pointerId);
  finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
  gezogen = finger.size > 1 ? 99 : 0;
});
leinwand.addEventListener("pointermove", (e) => {
  const vorher = finger.get(e.pointerId);
  if (!vorher) {
    const zeigt = welt?.ansicht === "globus" && schilder?.stadtBei(e.clientX, e.clientY);
    leinwand.style.cursor = zeigt ? "pointer" : "";
    // Über dem Meer bleibt das letzte Land stehen, sonst flackert es an jeder Küste.
    if (welt?.ansicht === "globus" && e.pointerType === "mouse") {
      const treffer = welt.globus!.trifft(...stelle(e));
      if (treffer?.gebiet && treffer.gebiet !== leuchtet) zeigePunkt(treffer);
    }
    return;
  }
  const alt = finger.size === 2 ? spanne() : 0;
  finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (finger.size === 2) return zoome(alt / Math.max(1, spanne()));
  const [dx, dy] = [e.clientX - vorher.x, e.clientY - vorher.y];
  gezogen += Math.abs(dx) + Math.abs(dy);
  if (welt?.ansicht === "globus") welt.globus!.drehe(dx, dy);
  else welt?.boden.schaue(-dx * 0.0022, dy * 0.0022);
});
const loslassen = (e: PointerEvent) => {
  if (e.type === "pointerup" && gezogen < 6 && welt?.ansicht === "globus") {
    const stadt = schilder?.stadtBei(e.clientX, e.clientY);
    if (stadt) void fliegeNach(stadt);
    else zeigePunkt(welt.globus!.trifft(...stelle(e)));
  }
  finger.delete(e.pointerId);
};
leinwand.addEventListener("pointerup", loslassen);
leinwand.addEventListener("pointercancel", loslassen);
leinwand.addEventListener("wheel", (e) => {
  e.preventDefault();
  // Manche Mäuse melden Zeilen statt Bildpunkte.
  zoome(Math.exp(Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * 0.0014));
}, { passive: false });
leinwand.addEventListener("keydown", (e) => {
  const richtung: Record<string, [number, number]> = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  const globus = welt?.ansicht === "globus";
  if (e.key in richtung) {
    const [x, y] = richtung[e.key];
    if (globus) welt!.globus!.drehe(x * 60, y * 60);
    else welt?.boden.schaue(-x * 0.12, y * 0.08);
  } else if (e.key === "-") zoome(1.25);
  else if (e.key === "+") zoome(0.8);
  else if (e.key === "Enter" && globus) zeigePunkt(welt!.globus!.trifft(0, 0));
  else return;
  e.preventDefault();
});

// ---- Start ----

async function ladeWelt() {
  try {
    const { Wetterwelt } = await import("./szene/wetterwelt.ts");
    welt = new Wetterwelt(leinwand, "globus");
    welt.beiWechsel = zeigeAnsicht;
    welt.beiFehler = (fehler) => {
      console.error(fehler);
      meldeFehler("Der Globus konnte nicht geladen werden.");
    };
    leinwand.addEventListener("webglcontextlost", ohneBild);
    const messe = () => {
      if (welt) {
        const [bild, stunden] = [$("diagramm"), $("stunden")];
        const quer = stunden.offsetWidth > innerWidth * 0.9; // Am Handy liegt die Tabelle über den Diagrammen.
        welt.boden.verdeckt = (bild.offsetHeight + (quer ? stunden.offsetHeight : 0)) / innerHeight;
        welt.boden.verdecktRechts = quer ? 0 : stunden.offsetWidth / innerWidth;
      }
    };
    new ResizeObserver(messe).observe($("diagramm"));
    new ResizeObserver(messe).observe($("stunden"));
    messe();
    if (ort) welt.setzeOrt(ort);
    welt.nachGlobus = zeichneSchilder;
    zeige();
    zeigeAnsicht(welt.ansicht);
    welt.holeGlobus();
  } catch (fehler) {
    console.warn("Die Landschaft kann hier nicht gezeichnet werden.", fehler);
    ohneBild();
  }
}

/** Ohne Grafikkarte bleiben Zahlen, Warnungen und Diagramme. */
function ohneBild() {
  welt = null;
  leinwand.remove();
  document.body.classList.add("ohne-bild");
  zeigeAnsicht("boden");
  $("flug").hidden = true;
  $("burger").hidden = false;
  meldeFehler("Dieses Gerät kann die 3D-Landschaft nicht zeichnen. Die Vorhersage funktioniert trotzdem.");
}

async function starte() {
  zeigeAnsicht(null); // Bis der Globus steht, bleibt die Seite leer
  void ladeWelt();
  if (await waehleOrt(wetterorte[0])) $("seite").setAttribute("aria-busy", "false");
}

void starte();
