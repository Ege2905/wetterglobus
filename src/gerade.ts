import { waehleEreignisse, type Ereignis, type Ereignisart, type Ueberblick } from "./daten/ueberblick.ts";
import { wetterorte, type Ort, type Wetterort } from "./daten/orte.ts";
import { STUNDE } from "./daten/zeit.ts";
import { gradGenau } from "./einheiten.ts";
import { stadtname } from "./namen.ts";
import { sprache, t } from "./sprache.ts";
import { html } from "./svg.ts";

/** „Gerade auf der Welt“: ein paar Zeilen auf dem Globus, die sagen, wo gerade etwas passiert. Ein Klick fliegt hin. */

/** Auf Deutsch braucht der Ort ein Verhältniswort, und auf Inseln heißt es „auf“. Die anderen Sätze kommen mit dem Namen aus. */
const besondere: Record<string, string> = { Santorin: "Auf Santorin", Sansibar: "Auf Sansibar", Phuket: "Auf Phuket", Vatikanstadt: "In der Vatikanstadt" };
const wo = ({ name }: Ort) => (sprache === "de" ? (besondere[name] ?? `In ${name}`) : stadtname(name));

const saetze: Record<Ereignisart, (ort: string, grad: string) => string> = {
  gewitter: (ort) => t("{0} gewittert es", "There is a thunderstorm in {0}", ort),
  starkschnee: (ort) => t("{0} schneit es kräftig", "Heavy snow is falling in {0}", ort),
  schnee: (ort) => t("{0} schneit es", "It is snowing in {0}", ort),
  eisregen: (ort) => t("{0} gefriert der Regen", "Freezing rain is falling in {0}", ort),
  starkregen: (ort) => t("{0} regnet es in Strömen", "It is pouring in {0}", ort),
  sturm: (ort) => t("{0} stürmt es", "It is stormy in {0}", ort),
  nebel: (ort) => t("{0} liegt Nebel", "It is foggy in {0}", ort),
  aufgang: (ort) => t("{0} geht die Sonne auf", "The sun is rising in {0}", ort),
  untergang: (ort) => t("{0} geht die Sonne unter", "The sun is setting in {0}", ort),
  // „Unsere Städte“, denn verglichen werden nur die 420 auf dem Globus.
  heiss: (ort, grad) => t("Heißeste unserer Städte: {0}, {1}", "Hottest of our cities: {0}, {1}", ort, grad),
  kalt: (ort, grad) => t("Kälteste unserer Städte: {0}, {1}", "Coldest of our cities: {0}, {1}", ort, grad),
};

/** Der Satz als Knopf. Der Name der Stadt ist hervorgehoben. */
function zeile({ art, ort, temperatur }: Ereignis, fliege: (ort: Wetterort) => void) {
  const name = stadtname(ort.name);
  const satz = saetze[art](art === "heiss" || art === "kalt" ? name : wo(ort), gradGenau(temperatur));
  const [davor, danach] = [satz.slice(0, satz.indexOf(name)), satz.slice(satz.indexOf(name) + name.length)];
  const knopf = html("button", { type: "button" }, davor, html("strong", {}, name), danach);
  knopf.addEventListener("click", () => fliege(ort));
  return html("li", {}, knopf);
}

/** So lange steht eine Zeile dort, wo nur für eine Platz ist. */
const WECHSEL = 6000;

/** Füllt den Kasten und hält ihn aktuell. `geaendert` läuft, wenn er danach anders aussieht, `beiStand` bei jeder Prüfung. */
export function zeigeGerade(kasten: HTMLElement, fliege: (ort: Wetterort) => void, geaendert: () => void, beiStand: (ueberblick: Ueberblick | null) => void) {
  const liste = kasten.querySelector("ul")!;
  let ueberblick: Ueberblick | null = null;
  let geholt = 0;
  let inhalt = "";

  async function frischeAuf() {
    // Neue Daten gibt es alle drei Stunden. Fehlen sie, bleibt der Kasten leer und unsichtbar.
    if (Date.now() / 1000 - geholt > 3 * STUNDE) {
      try {
        const antwort = await fetch("./wetter/ueberblick.json", { cache: "no-cache", signal: AbortSignal.timeout(8000) });
        if (!antwort.ok) throw new Error(`Überblick: Status ${antwort.status}`);
        ueberblick = (await antwort.json()) as Ueberblick;
        geholt = Date.now() / 1000;
      } catch (fehler) {
        console.warn("Kein Überblick über die Städte.", fehler);
      }
    }
    beiStand(ueberblick);
    if (kasten.contains(document.activeElement)) return; // Nichts unter den Fingern wegziehen.
    const ereignisse = ueberblick ? waehleEreignisse(ueberblick, wetterorte, Date.now() / 1000) : [];
    const neu = JSON.stringify(ereignisse);
    if (neu === inhalt) return;
    inhalt = neu;
    liste.replaceChildren(...ereignisse.map((e) => zeile(e, fliege)));
    liste.firstElementChild?.classList.add("dran");
    kasten.hidden = !ereignisse.length;
    geaendert();
  }

  const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  setInterval(() => {
    if (document.hidden || ruhig.matches || kasten.matches(":hover, :focus-within")) return;
    const alt = liste.querySelector(".dran");
    alt?.classList.remove("dran");
    (alt?.nextElementSibling ?? liste.firstElementChild)?.classList.add("dran");
  }, WECHSEL);
  const wennSichtbar = () => {
    if (!document.hidden) void frischeAuf();
  };
  setInterval(wennSichtbar, 5 * 60_000);
  document.addEventListener("visibilitychange", wennSichtbar);
  void frischeAuf();
}
