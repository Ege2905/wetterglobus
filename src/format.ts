const deutsch = (optionen: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", ...optionen });
  return (zeit: number) => format.format(zeit * 1000);
};

export const wochentagKurz = deutsch({ weekday: "short", day: "numeric" });
export const datumUhrzeit = deutsch({ dateStyle: "short", timeStyle: "short" });
const wochentag = deutsch({ weekday: "short", day: "numeric", month: "long" });
const uhrzeit = deutsch({ hour: "2-digit", minute: "2-digit" });

export const stundeText = (zeit: number) => `${wochentag(zeit)}, ${uhrzeit(zeit)} Uhr`;

/** Uhrzeit und Wochentag an einem Ort der Welt. */
export function ortszeit(zone: string) {
  const stunde = new Intl.DateTimeFormat("de-DE", { timeZone: zone, hour: "2-digit", minute: "2-digit" });
  const tag = new Intl.DateTimeFormat("de-DE", { timeZone: zone, weekday: "short", day: "numeric", month: "long" });
  const kurz = new Intl.DateTimeFormat("de-DE", { timeZone: zone, weekday: "short", day: "numeric" });
  return {
    stundeText: (zeit: number) => `${tag.format(zeit * 1000)}, ${stunde.format(zeit * 1000)} Uhr`,
    uhrzeit: (zeit: number) => stunde.format(zeit * 1000),
    wochentagKurz: (zeit: number) => kurz.format(zeit * 1000),
  };
}

const mitStellen = (stellen: number) => {
  const format = new Intl.NumberFormat("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
  // Aus −0,3 würde sonst „-0“.
  return (wert: number) => format.format(wert).replace(/^-(?=[0,]+$)/, "").replace("-", "−");
};
export const ganz = mitStellen(0);
export const eine = mitStellen(1);
export const zwei = mitStellen(2);
export const prozent = (wert: number) => `${ganz(wert * 100)} %`;
