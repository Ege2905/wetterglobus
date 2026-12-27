import { expect, it } from "vitest";
import { wetterorte } from "./daten/orte.ts";
import { stadtAus, stadtlink } from "./stadtlink.ts";

const name = (anhang: string) => stadtAus(anhang, wetterorte)?.name;

it("führt mit dem Link jeder Stadt genau dorthin zurück", () => {
  expect(stadtlink("Los Angeles")).toBe("#los-angeles");
  for (const o of wetterorte) expect(name(stadtlink(o.name))).toBe(o.name);
});

it("versteht auch von Hand getippte Namen", () => {
  expect(name("#tokyo")).toBe("Tokio");
  expect(name("#Los-Angeles")).toBe("Los Angeles");
  expect(name("#M%C3%BCnchen")).toBe("München");
  expect(name("#new%20york")).toBe("New York");
});

it("bleibt ohne passende Stadt auf dem Globus", () => {
  for (const anhang of ["", "#", "#a", "#%", "#%E0%A4%A", "#gibtesnicht"]) expect(name(anhang)).toBeUndefined();
});
