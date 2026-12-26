import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/hanken-grotesk";
import "./style.css";
import { anteil, durchschnitt, erkenntnisse, mixVon, type Mix, type Punkt } from "./daten/auswertung.ts";
import { ladeStunden, ladeTage, type Tage } from "./daten/laden.ts";
import { gruppen } from "./daten/quellen.ts";
import { schneide, type Tabelle } from "./daten/tabelle.ts";
import { Kapitel } from "./kapitel.ts";
import { STUNDE, tagVon } from "./daten/zeit.ts";
import { zeigeErkenntnisse } from "./erkenntnisse.ts";
import { datum, datumUhrzeit, eine, ganz, prozent, stundeText, tagLang, tagMitJahr, tagOhneJahr } from "./format.ts";
import { Punktwolke } from "./punktwolke.ts";
import { html } from "./svg.ts";
import { mixText, Verlauf } from "./verlauf.ts";

const $ = (id: string) => document.getElementById(id)!;
const TAG = 24 * STUNDE;

let tage: Tage | null = null;
/** Letzter Tag, für den alle Werte da sind. Weiter reicht die Anzeige nicht. */
let letzter = 0;
/** Zeitraum als Zeilen in `tage`, `bis` gehört dazu. */
let laenge = 30;
let bis = 0;

let zeiten: number[] = [];
let mixe: (Mix | null)[] = [];
let gesamt: Mix | null = null;
let taeglich = false;
let anfrage = 0;

const erster = () => Math.max(0, bis - laenge + 1);
const zeitText = (zeile: number) => (taeglich ? tagLang(zeiten[zeile]) : stundeText(zeiten[zeile]));

// ---- Diagramme ----

const verlauf = new Verlauf(
  $("verlauf"),
  (zeile) => `${zeitText(zeile)}: ${mixe[zeile] ? mixText(mixe[zeile]) : "keine Daten"}`,
  (zeile) => waehle(zeile ?? scrollzeile),
);
const windwolke = new Punktwolke(
  $("wind"),
  { klasse: "wind", titel: "Mehr Wind, mehr Windstrom", xName: "Wind in 100 m Höhe, m/s", einheit: "m/s", yName: "Windstrom in Gigawatt", stufe: 1 },
  (zeile) => waehle(zeile),
);
const sonnenwolke = new Punktwolke(
  $("sonne"),
  { klasse: "sonne", titel: "Mehr Sonne, mehr Solarstrom", xName: "Sonnenstrahlung, W/m²", einheit: "W/m²", yName: "Solarstrom in Gigawatt", stufe: 50 },
  waehle,
);

/** Zeile, zu der gerade gescrollt ist. `null` zeigt den Durchschnitt. */
let scrollzeile: number | null = null;
let scrollanteil = 0;

const kapitel = new Kapitel(windwolke, sonnenwolke, (anteil) => {
  if (anteil === scrollanteil) return;
  scrollanteil = anteil;
  scrollzeile = zeileBei(anteil);
  waehle(scrollzeile);
});

/** Bei 7 Tagen läuft jede Stunde durch, sonst immer der Mittag. Tag und Nacht würden zu schnell wechseln. */
function zeileBei(anteil: number): number | null {
  if (anteil === 0 || !zeiten.length) return null;
  if (taeglich || laenge <= 7) return Math.round(anteil * (zeiten.length - 1));
  const tag = Math.round(anteil * (zeiten.length / 24 - 1));
  return Math.min(zeiten.length - 1, tag * 24 + 12);
}

/** Zeigt eine Stunde oder einen Tag in allen Diagrammen, `null` zeigt den ganzen Zeitraum. */
function waehle(zeile: number | null) {
  verlauf.waehle(zeile);
  windwolke.waehle(zeile);
  sonnenwolke.waehle(zeile);
  $("loslassen").classList.toggle("weg", zeile === null);
  zeigeMix(zeile === null ? "Im Durchschnitt" : zeitText(zeile), zeile === null ? gesamt : mixe[zeile]);
  kapitel.zeige(gesamt, zeile === null || !mixe[zeile] ? null : { mix: mixe[zeile], zeit: zeiten[zeile], taeglich });
}

// ---- Aufteilung ----

const zeilen = gruppen.map(({ id, name }) => {
  const teil = html("i", { class: id });
  const prozentzelle = html("td");
  const gigawatt = html("td");
  $("balken").append(teil);
  $("quellen").append(
    html("tr", {}, html("th", { scope: "row" }, html("i", { class: id }), name), prozentzelle, gigawatt),
  );
  return { id, name, teil, prozentzelle, gigawatt };
});

function zeigeMix(titel: string, mix: Mix | null) {
  $("wann").textContent = titel;
  for (const { id, teil, prozentzelle, gigawatt } of zeilen) {
    const wert = mix ? anteil(mix, id) : 0;
    teil.style.flexGrow = String(wert);
    teil.hidden = wert < 0.002;
    prozentzelle.textContent = mix ? prozent(wert) : "–";
    gigawatt.textContent = mix ? eine(mix.leistung[id]) : "–";
  }
  $("balken").setAttribute(
    "aria-label",
    mix ? zeilen.map(({ id, name }) => `${name} ${prozent(anteil(mix, id))}`).join(", ") : "Keine Daten",
  );
  $("erzeugt").textContent = mix ? eine(mix.erzeugt) : "–";
  $("verbraucht").textContent = mix ? eine(mix.verbraucht) : "–";
  const fehlt = mix ? mix.verbraucht - mix.erzeugt : 0;
  $("differenz").textContent = !mix
    ? "Für diesen Zeitpunkt fehlen Daten."
    : Math.abs(fehlt) < 0.05
      ? "Erzeugung und Verbrauch sind gleich groß."
      : fehlt > 0
        ? `${eine(fehlt)} GW fehlen und kommen vor allem aus dem Ausland.`
        : `${eine(-fehlt)} GW sind übrig, für Export und Pumpspeicher.`;
}

// ---- Zeitraum ----

function zeigeTabelle(teil: Tabelle) {
  const kopf = ["Tag", ...gruppen.map((g) => g.name), "Verbrauch", "Wind, m/s", "Sonne, W/m²"];
  const reihen = teil.zeit.map((zeit, i) => {
    const mix = mixVon(teil, i);
    const werte = mix
      ? [...gruppen.map(({ id }) => eine(mix.leistung[id])), eine(mix.verbraucht), eine(mix.windtempo), ganz(mix.strahlung)]
      : kopf.slice(1).map(() => "–");
    return html("tr", {}, html("th", { scope: "row" }, datum(zeit)), ...werte.map((w) => html("td", {}, w)));
  });
  $("tabelle").replaceChildren(
    html("caption", {}, "Mittlere Leistung je Tag in Gigawatt"),
    html("thead", {}, html("tr", {}, ...kopf.map((name) => html("th", { scope: "col" }, name)))),
    html("tbody", {}, ...reihen.reverse()),
  );
}

async function zeige() {
  if (!tage) return;
  const nummer = ++anfrage;
  const von = erster();
  const beginn = tage.zeit[von];
  const ende = tage.zeit[bis + 1] ?? Infinity;

  for (const knopf of $("laengen").querySelectorAll("button"))
    knopf.setAttribute("aria-pressed", String(Number(knopf.dataset.tage) === laenge));
  ($("frueher") as HTMLButtonElement).disabled = von === 0;
  ($("spaeter") as HTMLButtonElement).disabled = bis >= letzter;
  const gleichesJahr = tagVon(beginn).slice(0, 4) === tagVon(tage.zeit[bis]).slice(0, 4);
  $("zeitraum").textContent = `${(gleichesJahr ? tagOhneJahr : tagMitJahr)(beginn)} bis ${tagMitJahr(tage.zeit[bis])}`;
  $("seite").setAttribute("aria-busy", "true");

  const teilTage = schneide(tage, beginn, ende);
  const alsTage = laenge > 60;
  try {
    // Am Ende der Daten gibt es keinen nächsten Tag. 25 Stunden reichen auch bei der Zeitumstellung.
    const teil = alsTage ? teilTage : await ladeStunden(beginn, Number.isFinite(ende) ? ende : tage.zeit[bis] + 25 * STUNDE);
    if (nummer !== anfrage) return; // Inzwischen wurde ein anderer Zeitraum gewählt.
    taeglich = alsTage;
    zeiten = teil.zeit;
    mixe = teil.zeit.map((_, i) => mixVon(teil, i));
  } catch (fehler) {
    if (nummer === anfrage) zeigeFehler(fehler);
    return;
  }

  gesamt = durchschnitt(mixe);
  $("anteil").textContent = gesamt ? prozent(anteil(gesamt, "wind", "sonne")) : "–";
  verlauf.setze(zeiten, mixe);
  const punkte = (x: (m: Mix) => number, y: (m: Mix) => number): Punkt[] =>
    mixe.flatMap((m, zeile) => (m ? [{ x: x(m), y: y(m), zeile }] : []));
  windwolke.setze(punkte((m) => m.windtempo, (m) => m.leistung.wind));
  // Nachts sind beide Werte 0. Diese Stunden würden den Zusammenhang künstlich verbessern.
  sonnenwolke.setze(punkte((m) => m.strahlung, (m) => m.leistung.sonne).filter((p) => p.x > 0));
  zeigeTabelle(teilTage);

  const fehlend = mixe.filter((m) => m === null).length;
  $("stand").textContent =
    `Daten bis ${tagLang(tage.zeit[letzter])}, zuletzt abgerufen am ${datumUhrzeit(tage.geholt)}. ` +
    (fehlend ? `Im Zeitraum fehlen ${fehlend} von ${mixe.length} ${taeglich ? "Tagen" : "Stunden"}, sie bleiben als Lücke sichtbar.` : "");
  scrollzeile = zeileBei(scrollanteil);
  waehle(scrollzeile);
  $("meldung").hidden = true;
  $("seite").setAttribute("aria-busy", "false");
}

function zeigeFehler(fehler: unknown) {
  console.error(fehler);
  $("meldung").querySelector("span")!.textContent = "Die Daten konnten nicht geladen werden.";
  $("nochmal").hidden = false;
  $("meldung").hidden = false;
  $("seite").setAttribute("aria-busy", "false");
}

function setzeEnde(zeile: number) {
  bis = Math.max(Math.min(laenge - 1, letzter), Math.min(letzter, zeile));
  void zeige();
}

$("laengen").addEventListener("click", (e) => {
  const knopf = (e.target as Element).closest("button");
  if (!knopf) return;
  laenge = Number(knopf.dataset.tage);
  setzeEnde(bis);
});
$("frueher").addEventListener("click", () => setzeEnde(bis - laenge));
$("spaeter").addEventListener("click", () => setzeEnde(bis + laenge));
$("loslassen").addEventListener("click", () => waehle((scrollzeile = null)));
$("nochmal").addEventListener("click", () => void starte());

/** Zeigt die Woche rund um einen Tag. */
function springe(zeit: number) {
  if (!tage) return;
  laenge = 7;
  setzeEnde(tage.zeit.indexOf(zeit) + 3);
  kapitel.zumMix();
}

async function starte() {
  if (tage) return zeige();
  try {
    const geladen = await ladeTage();
    const letzterVoller = geladen.zeit.findLastIndex((_, i) => mixVon(geladen, i) !== null);
    if (letzterVoller < 0) throw new Error("Keine vollständigen Tage vorhanden");
    tage = geladen;
    letzter = letzterVoller;
  } catch (fehler) {
    zeigeFehler(fehler);
    return;
  }
  const jahr = schneide(tage, tage.zeit[Math.max(0, letzter - 364)], tage.zeit[letzter] + 1);
  const ergebnis = erkenntnisse(jahr);
  if (ergebnis) {
    $("erkenntnistitel").textContent = `Drei Erkenntnisse aus den 12 Monaten bis ${tagMitJahr(tage.zeit[letzter])}`;
    zeigeErkenntnisse($("erkenntnisse"), ergebnis, springe);
    $("erkenntnistitel").parentElement!.hidden = false;
  }
  bis = letzter;
  await zeige();
  if (Date.now() / 1000 - tage.zeit[letzter] > 6 * TAG) {
    $("meldung").querySelector("span")!.textContent = "Die Daten sind älter als üblich. Vermutlich liefert eine Quelle gerade nicht.";
    $("nochmal").hidden = true;
    $("meldung").hidden = false;
  }
}

void starte();
