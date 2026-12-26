import { describe, expect, it } from "vitest";
import { drehzahl, poseAn, sonnenhoehe, strecke } from "./fahrt.ts";
import { wertAuf } from "../punktwolke.ts";

const sekunden = (text: string) => Date.parse(text) / 1000;

describe("Kamerafahrt", () => {
  it("beginnt über den Wolken und endet darunter", () => {
    expect(poseAn(0).ort[1]).toBeGreaterThan(425);
    for (const stelle of [1, 1.5, 2.5, 4]) expect(poseAn(stelle).ort[1]).toBeLessThan(225);
  });

  it("bleibt vor dem Anfang und nach dem Ende stehen", () => {
    expect(poseAn(-1)).toEqual(poseAn(0));
    expect(poseAn(9)).toEqual(poseAn(4));
  });

  it("ruckt nirgends und fliegt nie in den Boden", () => {
    let vorher = poseAn(0);
    for (let stelle = 0.002; stelle <= 4; stelle += 0.002) {
      const pose = poseAn(stelle);
      const sprung = Math.hypot(...pose.ort.map((wert, i) => wert - vorher.ort[i]));
      expect(sprung).toBeLessThan(4);
      expect(pose.ort[1]).toBeGreaterThan(12);
      vorher = pose;
    }
  });
});

describe("Sonnenhöhe über der Mitte Deutschlands", () => {
  it("stimmt mittags zur Sonnenwende", () => {
    // Höchststand: 90° − Breite ± 23,44°, um etwa 11:20 Uhr Weltzeit
    expect(sonnenhoehe(sekunden("2026-06-21T11:20:00Z"))).toBeCloseTo(62.2, 0);
    expect(sonnenhoehe(sekunden("2026-12-21T11:17:00Z"))).toBeCloseTo(15.4, 0);
  });

  it("ist nachts negativ", () => {
    expect(sonnenhoehe(sekunden("2026-06-21T23:20:00Z"))).toBeLessThan(-10);
  });
});

describe("Übergänge", () => {
  it("begrenzt die Strecke auf 0 bis 1", () => {
    expect([strecke(-5, 0, 10), strecke(5, 0, 10), strecke(50, 0, 10)]).toEqual([0, 0.5, 1]);
  });

  it("lässt den Rotor bei Flaute stehen und bei Sturm voll drehen", () => {
    expect(drehzahl(1.5)).toBe(0);
    expect(drehzahl(7)).toBeGreaterThan(drehzahl(5));
    expect(drehzahl(20)).toBe(15);
  });

  it("findet den Punkt auf der Kurve", () => {
    const linie = [{ x: 0, y: 0 }, { x: 10, y: 20 }, { x: 20, y: 20 }];
    expect(wertAuf(linie, 0)).toEqual({ x: 0, y: 0 });
    expect(wertAuf(linie, 0.25)).toEqual({ x: 5, y: 10 });
    expect(wertAuf(linie, 1)).toEqual({ x: 20, y: 20 });
    expect(wertAuf([], 0.5)).toBeNull();
    expect(wertAuf([{ x: 3, y: 4 }], 0.5)).toEqual({ x: 3, y: 4 });
  });
});
