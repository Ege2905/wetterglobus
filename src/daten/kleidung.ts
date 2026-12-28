import { sprache, t } from "../sprache.ts";
import { regnet, schneit } from "./lage.ts";
import type { Vorhersage } from "./orte.ts";

/** „Für draußen“: was man in einer Stadt anziehen und mitnehmen sollte. Die Menschen im Bild richten sich nach denselben Werten. */

export type Teil = "winter" | "mantel" | "jacke" | "uebergang" | "tshirt" | "rutschfest" | "fest" | "schirm" | "sonnencreme";
/** `ab` ist die Stunde, ab der man es braucht, wenn das nicht sofort ist. */
export type Stueck = { teil: Teil; ab?: number };

/** So weit wird vorausgeschaut: Wer jetzt losgeht, soll auch später nicht nass werden. */
const VORAUS = 12;
/** Ab diesem UV-Index soll man die Haut schützen, so rät es die Weltgesundheitsorganisation. */
const UV_SCHUTZ = 3;

/** Bis zu welcher gefühlten Temperatur was passt. Ab 5 Grad abwärts tragen auch im Bild alle Mantel und Mütze. */
const stufen: [bis: number, teil: Teil][] = [[-5, "winter"], [5, "mantel"], [13, "jacke"], [19, "uebergang"], [Infinity, "tshirt"]];

export function kleidung(werte: Vorhersage["werte"], stunde: number, glatt: boolean): Stueck[] {
  const gefuehlt = werte.gefuehlt[stunde] ?? werte.temperatur[stunde];
  if (gefuehlt == null) return [];
  const stuecke: Stueck[] = [{ teil: stufen.find(([bis]) => gefuehlt <= bis)![1] }];
  if (glatt) stuecke.push({ teil: "rutschfest" });
  else if (schneit(werte.code[stunde] ?? 0) || (werte.schneehoehe[stunde] ?? 0) >= 0.03) stuecke.push({ teil: "fest" });

  const abWann = (reihe: (number | null)[], braucht: (wert: number) => boolean) =>
    reihe.slice(stunde, stunde + VORAUS).findIndex((wert) => wert !== null && braucht(wert));
  const regen = abWann(werte.code, regnet);
  if (regen >= 0) stuecke.push(regen ? { teil: "schirm", ab: stunde + regen } : { teil: "schirm" });
  const sonne = abWann(werte.uv, (uv) => uv >= UV_SCHUTZ);
  if (sonne >= 0) stuecke.push(sonne ? { teil: "sonnencreme", ab: stunde + sonne } : { teil: "sonnencreme" });
  return stuecke;
}

const namen: Record<Teil, string> = {
  winter: t("dicker Mantel, Mütze und Handschuhe", "heavy coat, hat and gloves"),
  mantel: t("Mantel und Mütze", "coat and hat"),
  jacke: t("Jacke", "jacket"),
  uebergang: t("leichte Jacke", "light jacket"),
  tshirt: t("T-Shirt", "T-shirt"),
  rutschfest: t("rutschfeste Schuhe", "non-slip shoes"),
  fest: t("feste Schuhe", "sturdy shoes"),
  schirm: t("Schirm", "umbrella"),
  sonnencreme: t("Sonnencreme", "sunscreen"),
};
const KOMMA: Record<string, string> = { ar: "، ", zh: "、", ja: "、" };

/** Alles in einer Zeile. `uhr` macht aus der Nummer einer Stunde die Uhrzeit am Ort. */
export function kleidungstext(stuecke: Stueck[], uhr: (stunde: number) => string): string {
  if (!stuecke.length) return "";
  const teile = stuecke.map(({ teil, ab }) => (ab === undefined ? namen[teil] : t("ab {0} {1}", "{1} from {0}", uhr(ab), namen[teil])));
  return t("Für draußen: {0}", "For outside: {0}", teile.join(KOMMA[sprache] ?? ", "));
}
