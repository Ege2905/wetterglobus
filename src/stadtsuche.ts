import type { Wetterort } from "./daten/orte.ts";
import { auchLand, auchStadt, landname, stadtname } from "./namen.ts";
import { sprache, t } from "./sprache.ts";
import { html } from "./svg.ts";

/** Andere Namen, unter denen man eine Stadt suchen könnte, auch bekannte Ziele in der Nähe. */
const auchBekanntAls: Record<string, string> = {
  "New York": "NYC Manhattan Broadway", "San Francisco": "Kalifornien California Frisco", "Los Angeles": "LA Hollywood Kalifornien California", "Washington, D.C.": "Washington DC", "Las Vegas": "Nevada",
  Miami: "Florida", Honolulu: "Hawaii Waikiki", Anchorage: "Alaska", Houston: "Texas", Dallas: "Texas", Phoenix: "Arizona Monument Valley",
  Québec: "Quebec City", Vancouver: "British Columbia", "Mexiko-Stadt": "Mexico City", Mérida: "Chichén Itzá Yucatán Cancún", Havanna: "Havana", "Santo Domingo": "Punta Cana",
  Cusco: "Machu Picchu Cuzco", "Puerto Iguazú": "Iguaçu Iguassu", Ushuaia: "Feuerland Patagonien Patagonia", Uyuni: "Salar", "Salvador da Bahia": "Pelourinho", Manaus: "Amazonas",
  München: "Munich", Köln: "Cologne", Nürnberg: "Nuremberg", Hannover: "Hanover", Westerland: "Sylt", "Garmisch-Partenkirchen": "Zugspitze",
  Rom: "Rome Roma", Mailand: "Milan Milano", Venedig: "Venice Venezia", Florenz: "Florence Firenze", Neapel: "Naples Napoli", Turin: "Torino", Palermo: "Sizilien Sicily Sicilia",
  Lissabon: "Lisbon Lisboa", Sevilla: "Seville", Granada: "Andalusien Andalusia", "Palma de Mallorca": "Mallorca Malle Balearen", "Santa Cruz de Tenerife": "Teneriffa Kanaren Canary Islands", Nizza: "Nice Côte d’Azur", Straßburg: "Strasbourg", Ajaccio: "Korsika Corsica Corse",
  Wien: "Vienna", Zürich: "Zurich", Genf: "Geneva Genève", Luzern: "Lucerne", Prag: "Prague Praha", Warschau: "Warsaw Warszawa", Krakau: "Krakow Kraków", Danzig: "Gdansk Gdańsk",
  Brüssel: "Brussels", Brügge: "Bruges", Kopenhagen: "Copenhagen", Athen: "Athens", Thessaloniki: "Saloniki", Santorin: "Santorini", Belgrad: "Belgrade", Bukarest: "Bucharest",
  Kyjiw: "Kiew Kiev Kyiv", Odesa: "Odessa", Moskau: "Moscow Moskva", "Sankt Petersburg": "Saint Petersburg Leningrad", Wladiwostok: "Vladivostok", Jakutsk: "Sibirien Siberia", Nowosibirsk: "Sibirien Siberia",
  Tiflis: "Tbilisi", Eriwan: "Yerevan Jerewan", Nevşehir: "Kappadokien Cappadocia", Izmir: "Ephesus Ephesos", Trabzon: "Sumela", Maskat: "Muscat", Riad: "Riyadh", Mekka: "Mecca", Dschidda: "Jeddah Jidda",
  Damaskus: "Damascus", Bagdad: "Baghdad", Teheran: "Tehran", Karatschi: "Karachi", Mumbai: "Bombay", Delhi: "Neu-Delhi New Delhi", Agra: "Tadsch Mahal", Kolkata: "Kalkutta Calcutta", Chennai: "Madras",
  Bengaluru: "Bangalore", Varanasi: "Benares", Kochi: "Kerala Cochin", Kathmandu: "Everest Himalaya", Rangun: "Yangon", "Siem Reap": "Angkor Wat", "Ho-Chi-Minh-Stadt": "Saigon Ho Chi Minh City", "Da Nang": "Hoi An",
  "George Town": "Penang", Singapur: "Singapore", Denpasar: "Bali", Yogyakarta: "Borobudur", Peking: "Beijing", Guangzhou: "Kanton Canton", "Xi’an": "Xian Terrakotta", Chengdu: "Panda",
  Qinhuangdao: "Chinesische Mauer Große Mauer Great Wall", Zhangjiajie: "Avatar", Lhasa: "Tibet", Sanya: "Hainan", Taipeh: "Taipei", Pjöngjang: "Pyongyang", Tokio: "Tokyo", Fujiyoshida: "Fuji Fudschi", Fukuoka: "Hakata Kyushu Kyūshū", Ulaanbaatar: "Ulan Bator",
  Taschkent: "Tashkent", Kairo: "Cairo Gizeh Giza", Algier: "Algiers", Marrakesch: "Marrakech Marrakesh", Kapstadt: "Cape Town", Arusha: "Kilimandscharo Kilimanjaro Serengeti", Sansibar: "Zanzibar",
  Daressalam: "Dar es Salaam", Antananarivo: "Tana", "Victoria Falls": "Viktoriafälle", Jaunde: "Yaoundé", "Alice Springs": "Ayers Rock Outback", Cairns: "Korallenriff Great Barrier Reef", Papeete: "Tahiti Bora Bora", Queenstown: "Milford",
};
/** Andere Namen für Länder. */
const landAuch: Record<string, string> = {
  "Vereinigte Staaten": "USA Amerika", "Vereinigtes Königreich": "England Großbritannien UK Schottland", "Vereinigte Arabische Emirate": "VAE UAE Emirate", Niederlande: "Holland", Myanmar: "Burma Birma",
  Tschechien: "Tschechische Republik", Belarus: "Weißrussland", Moldawien: "Moldau", Eswatini: "Swasiland", Elfenbeinküste: "Côte d’Ivoire", "Demokratische Republik Kongo": "Zaire", Osttimor: "Timor-Leste", Türkei: "Turkey", "Kap Verde": "Cabo Verde",
};

/** Klein, ohne Akzente: „Zürich“ wird „zurich“. */
const schlicht = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\p{M}’ʻ'.]/gu, "").replace(/ß/g, "ss").replace(/ı/g, "i").replace(/ø/g, "o");
/** Umlaute findet man auch als ae, oe und ue. */
const umschrieben = (text: string) => schlicht(text.toLowerCase().normalize("NFC").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue"));
const beide = (text: string) => `${schlicht(text)} ${umschrieben(text)}`;

/** Passende Städte, die besten zuerst: Name, andere Namen, Land, Wahrzeichen. Ohne Eingabe kommen alle, das gewählte Land vorne. */
export function sucheStaedte<T extends Wetterort>(eingabe: string, orte: T[], land?: string, bild: (name: string) => string = () => ""): T[] {
  const frage = schlicht(eingabe.trim());
  const rang = (o: T): number => {
    if (!frage) return o.land === land ? 0 : 1;
    // Die deutschen und englischen Namen zählen immer als andere Namen.
    const [name, staat] = [stadtname(o.name), landname(o.land)];
    const auch = `${name === o.name ? "" : `${auchStadt(o.name)} `}${auchBekanntAls[o.name] ?? ""}`;
    const felder = [name, auch, `${staat} ${staat === o.land ? "" : auchLand(o.land)} ${landAuch[o.land] ?? ""}`, bild(o.name)].map(beide);
    // Ein bekanntes Kürzel zählt am meisten: „LA“ ist Los Angeles, nicht La Paz.
    if (felder[1].split(" ").includes(frage)) return -1;
    if (felder[0].startsWith(frage)) return 0;
    const amWortanfang = felder.findIndex((f) => ` ${f}`.replace(/-/g, " ").includes(` ${frage}`));
    if (amWortanfang >= 0) return 1 + amWortanfang;
    return felder[0].includes(frage) ? 5 : Infinity;
  };
  // Bei Treffern über das Land bleibt die Reihenfolge der Liste: Die wichtigste Stadt steht dort vorn.
  const wieListe = frage ? 3 : 0;
  return orte
    .map((o) => ({ o, r: rang(o) }))
    .filter(({ r }) => r < Infinity)
    .sort((a, b) => a.r - b.r || (a.r === wieListe ? 0 : stadtname(a.o.name).localeCompare(stadtname(b.o.name), sprache)))
    .map(({ o }) => o);
}

type Auftrag<T> = { orte: () => T[]; land: () => string | undefined; bild: (name: string) => string; waehle: (ort: T) => void };

/** Verbindet das Suchfeld mit seiner Trefferliste. Bedienbar mit Maus, Finger und Tasten. */
export function verbindeSuche<T extends Wetterort>(feld: HTMLInputElement, liste: HTMLElement, { orte, land, bild, waehle }: Auftrag<T>) {
  let treffer: T[] = [];
  let aktiv = 0;

  const schliesse = () => {
    liste.hidden = true;
    feld.setAttribute("aria-expanded", "false");
    feld.removeAttribute("aria-activedescendant");
  };
  const markiere = (nummer: number) => {
    aktiv = nummer;
    [...liste.querySelectorAll("[role=option]")].forEach((e, i) => {
      e.setAttribute("aria-selected", String(i === aktiv));
      if (i === aktiv) e.scrollIntoView({ block: "nearest" });
    });
    if (treffer.length) feld.setAttribute("aria-activedescendant", `treffer-${aktiv}`);
    else feld.removeAttribute("aria-activedescendant");
  };
  const zeige = () => {
    treffer = sucheStaedte(feld.value, orte(), land(), bild);
    liste.replaceChildren(
      ...treffer.map((o, i) => html("li", { role: "option", id: `treffer-${i}`, "aria-selected": "false", "data-nummer": i }, stadtname(o.name), html("span", {}, landname(o.land)))),
      ...(treffer.length ? [] : [html("li", { class: "leer", role: "presentation" }, t("Keine Stadt gefunden", "No city found"))]),
    );
    liste.hidden = false;
    feld.setAttribute("aria-expanded", "true");
    markiere(0);
  };
  const nimm = (ort: T | undefined) => {
    if (!ort) return;
    feld.value = "";
    schliesse();
    feld.blur();
    waehle(ort);
  };

  feld.addEventListener("focus", zeige);
  feld.addEventListener("click", () => liste.hidden && zeige());
  feld.addEventListener("input", zeige);
  feld.addEventListener("blur", schliesse);
  feld.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (liste.hidden) zeige();
      else if (treffer.length) markiere((aktiv + (e.key === "ArrowDown" ? 1 : -1) + treffer.length) % treffer.length);
    } else if (e.key === "Enter" && !liste.hidden) nimm(treffer[aktiv]);
    else if (e.key === "Escape") schliesse();
  });
  // Sonst verliert das Feld beim Antippen den Fokus und die Liste ist zu, bevor der Klick ankommt.
  liste.addEventListener("pointerdown", (e) => e.pointerType === "mouse" && e.preventDefault());
  liste.addEventListener("mousedown", (e) => e.preventDefault());
  liste.addEventListener("click", (e) => {
    const zeile = (e.target as Element).closest<HTMLElement>("[data-nummer]");
    if (zeile) nimm(treffer[Number(zeile.dataset.nummer)]);
  });
}
