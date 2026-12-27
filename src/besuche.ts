import { inject } from "@vercel/analytics";

type Browser = { hostname: string; doNotTrack?: string | null; globalPrivacyControl?: boolean };

/** Gezählt wird nur auf der echten Seite, und nur, wenn der Browser nicht um Ruhe bittet. */
export const darfZaehlen = ({ hostname, doNotTrack, globalPrivacyControl }: Browser) =>
  hostname === "www.glbes.com" && doNotTrack !== "1" && !globalPrivacyControl;

/** Alles nach `?` oder `#` geht niemanden etwas an. */
export const ohneAnhang = (adresse: string) => adresse.split(/[?#]/)[0];

/** Zählt den Aufruf bei Vercel, ohne Cookie. Das Skript kommt von der eigenen Adresse. */
export function zaehleBesuch() {
  const { doNotTrack, globalPrivacyControl } = navigator as Navigator & Pick<Browser, "globalPrivacyControl">;
  if (!darfZaehlen({ hostname: location.hostname, doNotTrack, globalPrivacyControl })) return;
  inject({ mode: "production", beforeSend: (ereignis) => ({ ...ereignis, url: ohneAnhang(ereignis.url) }) });
}
