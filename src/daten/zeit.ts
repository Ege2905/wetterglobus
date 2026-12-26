/** Alle Zeiten sind Unix-Sekunden (UTC). Angezeigt und in Tage geteilt wird nach deutscher Zeit. */
export const STUNDE = 3600;

const tagFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Berlin",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Kalendertag in Deutschland, zum Beispiel `2026-12-24`. */
export function tagVon(zeit: number): string {
  return tagFormat.format(zeit * 1000);
}

/** Monat in UTC, zum Beispiel `2026-12`. So heißen die Datendateien. */
export function monatVon(zeit: number): string {
  return new Date(zeit * 1000).toISOString().slice(0, 7);
}

/** Beginn eines UTC-Monats. */
export function monatsbeginn(monat: string): number {
  return Date.parse(`${monat}-01T00:00:00Z`) / 1000;
}

/** Alle Monate, die den Zeitraum berühren. `bis` gehört nicht mehr dazu. */
export function monateZwischen(von: number, bis: number): string[] {
  const monate: string[] = [];
  const zeiger = new Date(`${monatVon(von)}-01T00:00:00Z`);
  while (zeiger.getTime() / 1000 < bis) {
    monate.push(zeiger.toISOString().slice(0, 7));
    zeiger.setUTCMonth(zeiger.getUTCMonth() + 1);
  }
  return monate;
}

export function tageImMonat(monat: string): number {
  const [jahr, nummer] = monat.split("-").map(Number);
  return new Date(Date.UTC(jahr, nummer, 0)).getUTCDate();
}
