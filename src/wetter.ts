import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/hanken-grotesk";
import "./style.css";
import "./wetter.css";
import { codeText, lagen, lageVon, type Lage } from "./daten/lage.ts";
import { ortsdatei, wetterorte, type Ortswetter, type Vorhersage, type Wetterort, type Ziel } from "./daten/orte.ts";
import { entfernung, holeStandort, naechster } from "./daten/standort.ts";
import { leseVorhersagen, vorhersageAdresse } from "./daten/vorhersage.ts";
import { STUNDE } from "./daten/zeit.ts";
import { einheiten, grad, gradGenau, gradText, regen, strecke, tempo } from "./einheiten.ts";
import { merke } from "./gemerkt.ts";
import { datumUhrzeit, eine, ganz, ortszeit, stundeText as kartenzeit, UHR } from "./format.ts";
import { kleidung, kleidungstext } from "./daten/kleidung.ts";
import { zeigeGerade } from "./gerade.ts";
import type { Ueberblick } from "./daten/ueberblick.ts";
import { Globusschilder } from "./globusschilder.ts";
import { sonnenstand } from "./szene/rechnen.ts";
import type { Sonnenstand } from "./szene/bodenszene.ts";
import type { Schicht } from "./szene/globus.ts";
import { starteLogo } from "./logo.ts";
import { bildtext, gebietsname, hatBildtext, ladeNamen, stadtname } from "./namen.ts";
import { randlos } from "./randlos.ts";
import { sprache, sprachen, t, uebersetzeSeite } from "./sprache.ts";
import { stadtAus, stadtlink } from "./stadtlink.ts";
import { verbindeSuche } from "./stadtsuche.ts";
import { Stundentabelle } from "./stundentabelle.ts";
import { findeGebiet, type Gebiet } from "./szene/gebiete.ts";
import { himmelsrichtung, Weltkarte } from "./szene/weltkarte.ts";
import { szeneAus, vorlagen } from "./szene/wetterlage.ts";
import type { Wetterwelt } from "./szene/wetterwelt.ts";
import { html } from "./svg.ts";
import { Vorhersagebild } from "./vorhersagebild.ts";
import { Rollart, Zugtempo } from "./steuerung.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const leinwand = $<HTMLCanvasElement>("landschaft");
randlos();
uebersetzeSeite();
const seitentitel = document.title;
await ladeNamen();

/** Sonnenstände zum Auswählen. So gewählt, dass die Sonne gut im Bild steht. */
const tageszeiten = [
  { id: "morgen", name: t("Morgen", "Morning"), sonne: { hoehe: 7, richtung: -24 } },
  { id: "mittag", name: t("Mittag", "Midday"), sonne: { hoehe: 32, richtung: 28 } },
  { id: "abend", name: t("Abend", "Evening"), sonne: { hoehe: 2.5, richtung: 16 } },
  { id: "nacht", name: t("Nacht", "Night"), sonne: { hoehe: -22, richtung: 60 } },
] as const satisfies { id: string; name: string; sonne: Sonnenstand }[];
type Tageszeit = (typeof tageszeiten)[number]["id"];

let ort: Ortswetter | null = null;
let welt: Wetterwelt | null = null;
let schilder: Globusschilder | null = null;
/** Das Wetter aller Städte. `undefined`, solange es lädt, und `null`, wenn es fehlt. */
let ueberblick: Ueberblick | null | undefined;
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
const imBild = (stadt: string) => bildtext(stadt, welt!.plan(stadt).bild);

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
    t(
      "{0}: {1} Grad, Niederschlagswahrscheinlichkeit {2}, UV-Index {3}", "{0}: {1} degrees, chance of precipitation {2}, UV index {3}",
      stundeText(zeitVon(i)), mitEinheit(wert("temperatur", i), (w) => ganz(grad(w)), ""), mitEinheit(wert("chance", i), ganz, " %"), mitEinheit(wert("uv", i), eine, ""),
    ),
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
  welt?.zeige(muster ? vorlagen[muster.id] : szeneAus(ort, zeit, i), sonne, muster ? "" : mitEinheit(wert("temperatur"), gradText, ""));

  $("wann").classList.toggle("jetzt", !muster && i === jetzt);
  $("wann").textContent = muster ? t("Beispielansicht", "Sample view") : i === jetzt ? t("Jetzt, {0}", "Now, {0}", stundeText(zeit)) : stundeText(zeit);
  if (!muster && (sprache !== "de" || ort.zone !== "Europe/Berlin")) $("wann").textContent = t("{0} (Ortszeit)", "{0} (local time)", $("wann").textContent);
  $("grad").textContent = muster ? muster.name : mitEinheit(wert("temperatur"), gradText, "");
  const keinWetter = ort.bild ? t("Das ist nicht das Wetter an deinem Standort.", "This is not the weather at your location.") : t("Das ist nicht das Wetter in {0}.", "This is not the weather in {0}.", stadtname(ort.name));
  $("lagetext").textContent = muster ? keinWetter : codeText(wert("code") ?? -1);
  const gefuehlt = mitEinheit(wert("gefuehlt"), gradText, "");
  const wind = mitEinheit(wert("wind"), tempo, "");
  $("nebenwerte").textContent = muster
    ? ""
    : wert("richtung") === null
      ? t("Gefühlt {0}, Wind {1}", "Feels like {0}, wind {1}", gefuehlt, wind)
      : t("Gefühlt {0}, Wind {1} aus {2}", "Feels like {0}, wind {1} from {2}", gefuehlt, wind, himmelsrichtung(wert("richtung")!));
  $("kleidung").textContent = muster ? "" : kleidungstext(kleidung(ort.werte, i, lageVon(ort, zeit, i) === "eis"), (stunde) => uhrzeit(zeitVon(stunde)) + UHR);
  $("bodenansicht").classList.toggle("bunt", !!welt?.plan(bildVon(ort)).strasse);
  $("wahrzeichen").textContent = welt && !ort.bild && hatBildtext ? t("Im Bild: {0}", "In the picture: {0}", imBild(ort.name)) : "";
  $("echt").hidden = !muster && i === jetzt && !tageszeit;
  $("echt").textContent = muster || tageszeit ? t("Echtes Wetter zeigen", "Show real weather") : t("Zurück zu jetzt", "Back to now");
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
/** Warnungen stehen im Wortlaut des Wetterdienstes da, in allen anderen Sprachen in dessen eigener englischer Übersetzung. Rot sind die, die zur gezeigten Stunde gelten. */
function zeigeWarnungen(zeit: number | null) {
  const liste = zeit === null ? [] : ort!.warnungen.filter((w) => w.bis > zeit).sort((a, b) => a.von - b.von);
  const stand = `${ort!.name}|${liste.map((w) => `${w.titel}${w.von}${w.von <= zeit!}`).join("|")}`;
  if (stand === warnstand) return; // Sonst klappen offene Warnungen bei jeder Mausbewegung zu.
  warnstand = stand;
  $("warnungen").replaceChildren(
    ...liste.map((w) => {
      const gilt = w.von <= zeit!;
      const { titel, text } = (sprache !== "de" && w.englisch) || w;
      return html(
        "details",
        gilt ? { class: "gilt" } : {},
        html("summary", {}, gilt ? titel : t("{0}, ab {1}", "{0}, from {1}", titel, stundeText(w.von))),
        html("p", {}, text),
        html("p", {}, t("Gültig von {0} bis {1}. Quelle: Deutscher Wetterdienst, abgerufen am {2}.", "Valid from {0} to {1}. Source: Deutscher Wetterdienst, retrieved on {2}.", stundeText(w.von), stundeText(w.bis), datumUhrzeit(ort!.warnungenVon))),
      );
    }),
  );
}

/** Eine offene Warnung darf bis zum unteren Rand reichen. Wie viel Platz das ist, weiß erst die fertige Seite. */
function messeWarnung() {
  const kasten = $("warnungen");
  kasten.style.removeProperty("--hoehe");
  if (!kasten.querySelector("[open]")) return;
  const platz = innerHeight - kasten.getBoundingClientRect().top - 16;
  kasten.style.setProperty("--hoehe", `${Math.max(48, Math.min(kasten.scrollHeight, platz))}px`);
}
$("warnungen").addEventListener("toggle", messeWarnung, true); // `toggle` steigt nicht auf, deshalb `true`.
addEventListener("resize", messeWarnung);

/** Bei GitHub kommt alle drei Stunden neues Wetter. Fehlt es dreimal, sagt die Seite Bescheid. */
const zuAlt = (zeit: number) => Date.now() / 1000 - zeit > 10 * STUNDE;

/** Was an den gezeigten Daten zu alt ist, oder `null`. */
function altersmeldung(o: Ortswetter): string | null {
  if (zuAlt(o.geholt)) return t("Die Vorhersage ist veraltet, sie stammt vom {0}. Warnungen können fehlen.", "The forecast is out of date, it is from {0}. Warnings may be missing.", datumUhrzeit(o.geholt));
  if (o.land === "Deutschland" && !o.bild && zuAlt(o.warnungenVon)) return t("Die amtlichen Warnungen sind gerade nicht aktuell. Es können welche fehlen.", "The official warnings are not up to date right now. Some may be missing.");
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
  const amtlich = neu.bild
    ? t("gibt es hier nur für die Städte", "only available for the cities")
    : neu.land !== "Deutschland"
      ? t("gibt es hier nur für Deutschland", "only available for Germany")
      : neu.warnungenVon
        ? t("abgerufen am {0}", "retrieved on {0}", datumUhrzeit(neu.warnungenVon))
        : t("konnten nicht geladen werden", "could not be loaded");
  $("stand").textContent = neu.bild
    ? t("Vorhersage für deinen Standort abgerufen am {0}. Amtliche Warnungen: {1}.", "Forecast for your location retrieved on {0}. Official warnings: {1}.", datumUhrzeit(neu.geholt), amtlich)
    : t("Vorhersage für {0} abgerufen am {1}. Amtliche Warnungen: {2}.", "Forecast for {0} retrieved on {1}. Official warnings: {2}.", stadtname(neu.name), datumUhrzeit(neu.geholt), amtlich);
  const zuMelden = altersmeldung(neu);
  if (zuMelden) meldeFehler(zuMelden);
  $("ortsname").textContent = stadtname(neu.name);
  $("hinweis").hidden = !neu.bild;
  if (neu.bild) {
    const nah = stadtname(neu.bild.name);
    $("hinweis").textContent =
      (welt ? `${t("Im Bild: {0}, {1} entfernt.", "In the picture: {0}, {1} away.", nah, strecke(neu.bild.km))} ` : "") +
      (neu.land === "Deutschland" ? t("Amtliche Warnungen stehen nur bei den Städten, zum Beispiel {0}.", "Official warnings are only shown for the cities, for example {0}.", nah) : "");
  }
  ({ stundeText, uhrzeit, wochentagKurz } = ortszeit(neu.zone));
  diagramm.setze(stunden, jetzt, neu.werte, wochentagKurz, (zeit) => `${wochentagKurz(zeit).split(",")[0]}, ${uhrzeit(zeit)}${UHR}`);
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
  zeigeTitel();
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
  verlangt = ziel.name;
  if (ziel.name === ort?.name && ziel.breite === ort.breite && ziel.laenge === ort.laenge) return true;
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
      meldeFehler(
        ziel.bild
          ? t("Die Vorhersage für deinen Standort konnte nicht geladen werden. Bitte versuche es noch einmal.", "The forecast for your location could not be loaded. Please try again.")
          : t("Die Vorhersage für {0} konnte nicht geladen werden. Bitte versuche es noch einmal.", "The forecast for {0} could not be loaded. Please try again.", stadtname(ziel.name)),
      );
    }
    return false;
  }
}

/** Springt unten von einer Stadt in die nächste, ohne Umweg über den Globus. */
function wechsleStadt(ziel: Ziel) {
  lage = tageszeit = null;
  void waehleOrt(ziel).then((da) => {
    if (da) merkeAdresse(ziel);
    zeige();
  });
}

// ---- Adresse ----

/** Steht gerade eine Stadt in der Adresse? Der eigene Standort kommt dort nie hinein. */
const inAdresse = () => stadtAus(location.hash, wetterorte);

function zeigeTitel() {
  document.title = amBoden && ort && !ort.bild ? `${stadtname(ort.name)} – ${seitentitel}` : seitentitel;
}

/** Schreibt die Stadt in die Adresse, oder `null` für den Globus. So lässt sie sich verschicken, und „Zurück“ im Browser funktioniert. */
function merkeAdresse(ziel: Ziel | null) {
  const stadt = ziel && !ziel.bild ? ziel.name : undefined;
  const neu = stadt ? stadtlink(stadt) : "";
  if (neu === location.hash) return;
  // Aus `#tokyo` wird `#tokio`, das ist kein neuer Schritt im Verlauf.
  const art = inAdresse()?.name === stadt ? "replaceState" : "pushState";
  history[art](null, "", neu || location.pathname + location.search);
}

/** Geht dorthin, wo die Adresse hinzeigt. Läuft gerade ein Flug, passiert das nach der Ankunft. */
function folgeAdresse() {
  if (welt && !welt.ansicht) return;
  const ziel = inAdresse();
  if (!ziel) {
    flugziel = null;
    if (amBoden && ort && !ort.bild) welt?.fliege("globus");
  } else if (!amBoden || ort?.name !== ziel.name) geheZu(ziel);
}
addEventListener("popstate", folgeAdresse);

function zumGlobus() {
  merkeAdresse(null);
  welt?.fliege("globus");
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
  if (!$("sprachliste").hidden) {
    oeffneSprachen(false);
    $("sprachknopf").focus();
    return;
  }
  oeffneMenue(false);
  $("burger").focus();
});

const knopf = (id: string, name: string) => html("button", { type: "button", "data-id": id, "aria-pressed": "false" }, name);
$("lagen").append(knopf("", t("Echtes Wetter", "Real weather")), ...lagen.map(({ id, name }) => knopf(id, name)));
$("tageszeiten").append(knopf("", t("Echte Uhrzeit", "Real time")), ...tageszeiten.map(({ id, name }) => knopf(id, name)));

for (const k of $("einheitenwahl").querySelectorAll("button")) k.setAttribute("aria-pressed", String(k.dataset.id === einheiten));
$("einheitenwahl").addEventListener("click", (e) => {
  const neu = (e.target as Element).closest("button")?.dataset.id;
  if (neu && neu !== einheiten) merke("einheiten", neu);
});

// Jede Sprache steht in ihrer eigenen Schrift da, damit man sie auch findet, wenn man die aktuelle nicht lesen kann.
$("sprachname").textContent = sprachen[sprache].name;
$("sprachliste").append(...Object.entries(sprachen).map(([id, { name }]) => html("button", { type: "button", lang: id, "data-id": id, "aria-pressed": String(id === sprache) }, name)));
function oeffneSprachen(offen: boolean) {
  $("sprachliste").hidden = !offen;
  $("sprachknopf").setAttribute("aria-expanded", String(offen));
}
$("sprachknopf").addEventListener("click", () => oeffneSprachen($("sprachliste").hidden));
$("sprachliste").addEventListener("click", (e) => {
  const neu = (e.target as Element).closest("button")?.dataset.id;
  if (neu && neu !== sprache) merke("sprache", neu);
  else if (neu) oeffneSprachen(false);
});
addEventListener("pointerdown", (e) => !$("sprachliste").hidden && !(e.target as Element).closest?.("#sprachwahl") && oeffneSprachen(false));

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
  $("klappe").title = zu ? t("Diagramme zeigen", "Show charts") : t("Diagramme ausblenden", "Hide charts");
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
  { id: "wolken", name: t("Wolken", "Clouds") },
  { id: "wind", name: t("Wind", "Wind") },
  { id: "regen", name: t("Niederschlag", "Precipitation") },
  { id: "temperatur", name: t("Temperatur", "Temperature") },
];
const an = new Set<Schicht>(["wolken", "wind", "regen"]);
$("schichten").append(...schichten.map(({ id, name }) => knopf(id, name)));

/** Am Handy liegen Ebenen und Legende hinter diesem Knopf, am Computer sind sie immer zu sehen. */
let fahrt: Animation | null = null;
$("ebenen").addEventListener("click", () => {
  const vorher = $("punkt").getBoundingClientRect().top;
  fahrt?.cancel(); // Schnelles Doppeltippen: Es geht von der jetzigen Stelle aus weiter.
  const auf = $("schichtleiste").classList.toggle("auf");
  $("ebenen").setAttribute("aria-expanded", String(auf));
  // Offen zeigt das Land mehr Zeilen und wird sofort höher. Den Sprung gleicht diese Bewegung aus.
  const sprung = vorher - $("punkt").getBoundingClientRect().top;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    fahrt = $("punkt").animate([{ transform: `translateY(${sprung}px)` }, { transform: "none" }], { duration: 450, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)" });
  schilder?.ordneNeu();
});
// Die Namen der Städte weichen dem Fach, während es fährt und wenn es steht.
new ResizeObserver(() => schilder?.ordneNeu()).observe($("schichtfach"));
$("schichtfach").addEventListener("transitionend", () => schilder?.ordneNeu());

function zeigeSchichten() {
  for (const k of $("schichten").querySelectorAll("button")) k.setAttribute("aria-pressed", String(an.has(k.dataset.id as Schicht)));
  const skala = (titel: string, art: Schicht, links: string, rechts: string) =>
    html("div", {}, titel, html("i", { class: art }), html("div", { class: "enden" }, html("span", {}, links), html("span", {}, rechts)));
  $("legende").replaceChildren(
    ...(an.has("temperatur") ? [skala(t("Temperatur", "Temperature"), "temperatur", gradGenau(-40), gradGenau(40))] : []),
    ...(an.has("regen") ? [skala(t("Niederschlag", "Precipitation"), "regen", t("schwach", "light"), t("stark", "heavy"))] : []),
    ...(an.has("wind") ? [skala(t("Wind", "Wind"), "wind", t("schwach", "light"), t("Sturm", "storm"))] : []),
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
    if (ueberblick === undefined) return;
    schilder = new Globusschilder($("schilder"), welt.globus, welt.karte, wetterorte, ueberblick);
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
  merkeAdresse(ziel);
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
  bild: (name) => (welt ? imBild(name) : ""),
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
      name: t("Dein Standort", "Your location"),
      land: land || stadt.land,
      zone: Intl.DateTimeFormat().resolvedOptions().timeZone || stadt.zone,
      bild: { name: stadt.name, km: Math.round(entfernung(punkt, stadt)) },
    });
  } catch (fehler) {
    const verboten = (fehler as GeolocationPositionError).code === 1;
    meldeFehler(
      verboten
        ? t("Dein Standort ist nicht freigegeben. Erlaube ihn in deinem Browser oder suche eine Stadt in deiner Nähe.", "Access to your location is not allowed. Allow it in your browser or search for a city near you.")
        : t("Dein Standort ließ sich nicht bestimmen. Versuche es noch einmal oder suche eine Stadt in deiner Nähe.", "Your location could not be determined. Try again or search for a city near you."),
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
    [t("Temperatur", "Temperature"), gradGenau(w.temperatur)],
    [t("Wind", "Wind"), t("{0} aus {1}", "{0} from {1}", tempo(w.windtempo), himmelsrichtung(w.windrichtung))],
    [t("Wolken", "Clouds"), `${ganz(w.wolken * 100)} %`],
    [t("Niederschlag", "Precipitation"), w.niederschlag < 0.05 ? t("keiner", "none") : t("{0} pro Stunde", "{0} per hour", regen(w.niederschlag))],
  ];
  const [b, l] = [treffer.breite, treffer.laenge].map((winkel) => `${ganz(Math.abs(winkel))}°`);
  const breite = treffer.breite < 0 ? t("{0} Süd", "{0} south", b) : t("{0} Nord", "{0} north", b);
  const laenge = treffer.laenge < 0 ? t("{0} West", "{0} west", l) : t("{0} Ost", "{0} east", l);
  landAmPunkt = gebiet?.land;
  $("punkt").replaceChildren(
    html("h3", {}, gebiet ? gebietsname(gebiet) : t("Offenes Meer", "Open sea")),
    html("p", { class: "leise" }, imGebiet ? t("Durchschnitt im ganzen Gebiet", "Average across the whole area") : `${breite}, ${laenge}`),
    html("dl", {}, ...zeilen.flatMap(([name, text]) => [html("dt", {}, name), html("dd", {}, text)])),
  );
}

function zeigeKartenstand() {
  const { zeit, lauf } = welt!.karte!.stand;
  $("globuszeit").textContent = t("Berechnetes Wetter für {0}", "Calculated weather for {0} (your time)", kartenzeit(zeit));
  $("gfsstand").textContent = t(", Lauf vom {0}", ", run from {0}", datumUhrzeit(lauf));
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

let geradeLaeuft = false;
/** Blendet um, was zur Ansicht gehört. Während des Flugs ist nur das Bild zu sehen. */
function zeigeAnsicht(ansicht: "boden" | "globus" | null) {
  amBoden = ansicht === "boden";
  zeigeTitel();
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
      ? t("Landschaft im gewählten Wetter. Pfeiltasten zum Umsehen, Minus zum Globus.", "Landscape in the selected weather. Arrow keys to look around, minus for the globe.")
      : t("Globus mit Wetter. Pfeiltasten zum Drehen, Plus und Minus zum Zoomen, Enter für den Punkt in der Mitte.", "Globe with weather. Arrow keys to turn, plus and minus to zoom, Enter for the point in the centre."),
  );
  folgeAdresse(); // Vielleicht wurde während des Flugs „Zurück“ gedrückt.
  if (ansicht === "globus" && welt?.karte) {
    if (!geradeLaeuft)
      zeigeGerade($("gerade"), geheZu, () => schilder?.ordneNeu(), (stand) => {
        ueberblick = stand;
        schilder?.setzeTemperaturen(stand);
      });
    geradeLaeuft = true;
    zeigeKartenstand();
    if (!$("punkt").childElementCount) {
      const { laenge, breite } = ort ?? wetterorte[0];
      zeigePunkt({ laenge, breite, gebiet: findeGebiet(welt.karte.gebiete, laenge, breite) });
    }
  }
}
$("flug").addEventListener("click", zumGlobus);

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
  } else if (faktor > 1.02) zumGlobus();
}

// ---- Maus, Finger und Tasten ----

const finger = new Map<number, { x: number; y: number }>();
let gezogen = 0;
const zugtempo = new Zugtempo();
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
  zugtempo.beginne();
  // Wer den drehenden Globus antippt, will ihn anhalten und nicht in eine Stadt fliegen.
  const angehalten = welt?.ansicht === "globus" && welt.globus!.halteAn();
  gezogen = finger.size > 1 || angehalten ? 99 : 0;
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
  zugtempo.merke(dx, dy, e.timeStamp);
  if (welt?.ansicht === "globus") welt.globus!.drehe(dx, dy);
  else welt?.schaue(-dx * 0.0022, dy * 0.0022);
});
const loslassen = (e: PointerEvent) => {
  if (e.type === "pointerup" && gezogen < 6 && welt?.ansicht === "globus") {
    const stadt = schilder?.stadtBei(e.clientX, e.clientY);
    if (stadt) void fliegeNach(stadt);
    else zeigePunkt(welt.globus!.trifft(...stelle(e)));
  }
  finger.delete(e.pointerId);
  if (e.type === "pointerup" && !finger.size && gezogen >= 6 && welt?.ansicht === "globus") welt.globus!.wirf(...zugtempo.beim(e.timeStamp));
  zugtempo.beginne();
};
leinwand.addEventListener("pointerup", loslassen);
leinwand.addEventListener("pointercancel", loslassen);
const rollart = new Rollart();
leinwand.addEventListener("wheel", (e) => {
  e.preventDefault();
  const art = rollart.erkenne(e);
  // Mit zwei Fingern auf dem Touchpad dreht sich der Globus mit. Den Schwung danach liefert schon das Betriebssystem.
  if (art === "drehen" && welt?.ansicht === "globus") return welt.globus!.drehe(-e.deltaX, -e.deltaY);
  // Manche Mäuse melden Zeilen statt Bildpunkte. Beim Auseinanderziehen zweier Finger sind die Schritte viel kleiner.
  const weit = e.deltaY * (e.deltaMode ? 30 : 1) * (e.ctrlKey ? 0.01 : 0.0014);
  zoome(Math.exp(Math.max(-0.17, Math.min(0.17, weit))));
}, { passive: false });

// Safari meldet das Auseinanderziehen auf dem Touchpad mit eigenen Ereignissen. Am iPhone zählen schon die Finger oben.
let spreizung = 1;
for (const art of ["gesturestart", "gesturechange"]) {
  leinwand.addEventListener(art, (e) => {
    e.preventDefault();
    const { scale } = e as Event & { scale: number };
    if (art === "gesturechange" && !finger.size) zoome(spreizung / scale);
    spreizung = scale;
  }, { passive: false });
}
leinwand.addEventListener("keydown", (e) => {
  const richtung: Record<string, [number, number]> = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  const globus = welt?.ansicht === "globus";
  if (e.key in richtung) {
    const [x, y] = richtung[e.key];
    if (globus) welt!.globus!.drehe(x * 60, y * 60);
    else welt?.schaue(-x * 0.12, y * 0.08);
  } else if (e.key === "-") zoome(1.25);
  else if (e.key === "+") zoome(0.8);
  else if (e.key === "Enter" && globus) zeigePunkt(welt!.globus!.trifft(0, 0));
  else return;
  e.preventDefault();
});

// ---- Titel und Logo ----

/** Der Titel ist so breit wie Menüknopf und Logo zusammen. Dafür braucht das CSS die Breite des längsten Wortes. */
function messeTitel() {
  const { fontFamily, letterSpacing, fontSize } = getComputedStyle($("globustitel"));
  const stift = document.createElement("canvas").getContext("2d")!;
  stift.font = `400 100px ${fontFamily}`;
  const abstand = (parseFloat(letterSpacing) || 0) / parseFloat(fontSize);
  const breiten = $("globustitel").textContent.split(" ").map((wort) => stift.measureText(wort).width / 100 + abstand * wort.length);
  $("globustitel").style.setProperty("--wort", String(Math.max(3, ...breiten)));
}
if (sprache !== "de" && sprache !== "en") {
  messeTitel();
  void document.fonts.ready.then(messeTitel);
}


starteLogo($("logo") as HTMLCanvasElement, () => !$("globusansicht").classList.contains("weg-geblendet"));

// ---- Start ----

/** Mit einem Link in eine Stadt beginnt die Seite gleich dort, sonst am Globus. */
async function ladeWelt(direkt: Promise<boolean> | null) {
  try {
    const karte = Weltkarte.lade(); // Lädt, während der Rest noch gebaut wird.
    karte.catch(() => {});
    const { Wetterwelt } = await import("./szene/wetterwelt.ts");
    welt = new Wetterwelt(leinwand, (await direkt) ? "boden" : "globus", karte);
    welt.beiWechsel = zeigeAnsicht;
    welt.beiFehler = (fehler) => {
      console.error(fehler);
      merkeAdresse(ort); // Ohne Globus geht es zurück in die Stadt.
      meldeFehler(t("Der Globus konnte nicht geladen werden.", "The globe could not be loaded."));
    };
    welt.beiAusfall = (fehler) => {
      console.error(fehler);
      ohneBild();
    };
    leinwand.addEventListener("webglcontextlost", ohneBild);
    const messe = () => {
      if (welt) {
        const stunden = $("stunden");
        const bild = Math.min($("diagramm").offsetHeight, $("diagrammfach").offsetHeight); // Zugeklappt ist das Fach flach.
        const quer = stunden.offsetWidth > innerWidth * 0.9; // Am Handy liegt die Tabelle über den Diagrammen.
        welt.verdeckt = (bild + (quer ? stunden.offsetHeight : 0)) / innerHeight;
        welt.verdecktRechts = quer ? 0 : stunden.offsetWidth / innerWidth;
      }
    };
    new ResizeObserver(messe).observe($("diagrammfach"));
    new ResizeObserver(messe).observe($("stunden"));
    messe();
    if (ort) welt.setzeOrt(ort);
    welt.nachGlobus = zeichneSchilder;
    zeige();
    zeigeAnsicht(welt.ansicht);
    if (welt.ansicht !== "boden") welt.holeGlobus();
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
  meldeFehler(t("Dieses Gerät kann die 3D-Landschaft nicht zeichnen. Die Vorhersage funktioniert trotzdem.", "This device cannot draw the 3D landscape. The forecast still works."));
}

async function starte() {
  zeigeAnsicht(null); // Bis der Globus steht, bleibt die Seite leer
  const ziel = inAdresse();
  const da = waehleOrt(ziel ?? wetterorte[0]);
  if (ziel) void da.then((ja) => ja && merkeAdresse(ziel));
  void ladeWelt(ziel ? da : null);
  if (await da) $("seite").setAttribute("aria-busy", "false");
}

void starte();
