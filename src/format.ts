import { gebiet as GEBIET, sprache } from "./sprache.ts";

/** Auf Deutsch gilt die Zeit in Deutschland, sonst die Zeit des Geräts, denn dann schaut jemand von irgendwo auf der Welt zu. */
const zeitformat = (optionen: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat(GEBIET, { timeZone: sprache === "de" ? "Europe/Berlin" : undefined, hourCycle: "h23", ...optionen });
  return (zeit: number) => format.format(zeit * 1000);
};

export const wochentagKurz = zeitformat({ weekday: "short", day: "numeric" });
export const datumUhrzeit = zeitformat({ dateStyle: sprache === "de" ? "short" : "medium", timeStyle: "short" });
const wochentag = zeitformat({ weekday: "short", day: "numeric", month: "long" });
const uhrzeit = zeitformat({ hour: "2-digit", minute: "2-digit" });

export const UHR = sprache === "de" ? " Uhr" : "";
export const stundeText = (zeit: number) => `${wochentag(zeit)}, ${uhrzeit(zeit)}${UHR}`;

/** Uhrzeit und Wochentag an einem Ort der Welt. */
export function ortszeit(zone: string) {
  const stunde = new Intl.DateTimeFormat(GEBIET, { timeZone: zone, hourCycle: "h23", hour: "2-digit", minute: "2-digit" });
  const tag = new Intl.DateTimeFormat(GEBIET, { timeZone: zone, weekday: "short", day: "numeric", month: "long" });
  const kurz = new Intl.DateTimeFormat(GEBIET, { timeZone: zone, weekday: "short", day: "numeric" });
  return {
    stundeText: (zeit: number) => `${tag.format(zeit * 1000)}, ${stunde.format(zeit * 1000)}${UHR}`,
    uhrzeit: (zeit: number) => stunde.format(zeit * 1000),
    wochentagKurz: (zeit: number) => kurz.format(zeit * 1000),
  };
}

const mitStellen = (stellen: number) => {
  const format = new Intl.NumberFormat(GEBIET, { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
  // Aus −0,3 würde sonst „-0“. Auf Arabisch steht vor dem Minus ein unsichtbares Zeichen für die Schreibrichtung.
  return (wert: number) => format.format(wert).replace(/\u200e|\u061c/g, "").replace(/^-(?=[0.,]+$)/, "").replace("-", "−");
};
export const ganz = mitStellen(0);
export const eine = mitStellen(1);
export const zwei = mitStellen(2);
export const prozent = (wert: number) => `${ganz(wert * 100)} %`;
