import { expect, it } from "vitest";
import { darfZaehlen, ohneAnhang } from "./besuche.ts";

it("zählt nur auf der echten Seite", () => {
  expect(darfZaehlen({ hostname: "www.glbes.com", doNotTrack: null })).toBe(true);
  for (const hostname of ["localhost", "127.0.0.1", "wetterglobus-kappa.vercel.app"]) expect(darfZaehlen({ hostname })).toBe(false);
});

it("zählt nicht, wenn der Browser um Ruhe bittet", () => {
  expect(darfZaehlen({ hostname: "www.glbes.com", doNotTrack: "1" })).toBe(false);
  expect(darfZaehlen({ hostname: "www.glbes.com", globalPrivacyControl: true })).toBe(false);
});

it("schickt nichts mit, was hinter der Adresse steht", () => {
  expect(ohneAnhang("https://www.glbes.com/?name=a#b")).toBe("https://www.glbes.com/");
  expect(ohneAnhang("https://www.glbes.com/#b?c")).toBe("https://www.glbes.com/");
});
