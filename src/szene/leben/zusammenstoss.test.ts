import * as THREE from "three";
import { expect, it } from "vitest";
import { hindernisse, zusammenstoesse } from "./pruefung.ts";
import { Lage } from "./raster.ts";
import type { Spur, Wagen } from "./verkehr.ts";

const wagen = (s: number, v: number): Wagen => ({ art: "limousine", s, v, wunsch: 10, lang: 4.6, seite: 0, lack: [1, 1, 1], lack2: [1, 1, 1], los: 0, bremse: 0, neigung: 0, insassen: [] });
const spur = (z: number, hin: 1 | -1, ...liste: Wagen[]): Spur => ({ z, hin, tempo: 10, ampel: false, wagen: liste });

it("bemerkt ein fahrendes Auto in einem stehenden", () => {
  expect(zusammenstoesse([spur(0, 1, wagen(0, 0), wagen(3, 8))])).toHaveLength(1);
  expect(zusammenstoesse([spur(0, 1, wagen(0, 0), wagen(8, 8))])).toEqual([]);
});
it("bemerkt Autos aus verschiedenen Spuren, die sich in die Quere kommen", () => {
  // Bei Gegenverkehr zählt s rückwärts: 20 und -20 sind derselbe Ort.
  expect(zusammenstoesse([spur(0, 1, wagen(20, 5)), spur(1, -1, wagen(-20, 5))])).toHaveLength(1);
  expect(zusammenstoesse([spur(0, 1, wagen(20, 5)), spur(3.4, -1, wagen(-20, 5))])).toEqual([]);
});
it("bemerkt, was fest auf der Fahrbahn steht, aber nichts daneben oder darüber", () => {
  const kasten = (x: number, y: number, z: number) => ({ form: new THREE.BoxGeometry(4, 1.4, 1.8).translate(x, y, z) as THREE.BufferGeometry, lage: new Lage(), boden: 0 });
  const bahn = [spur(0, 1, wagen(0, 5))];
  expect(hindernisse(bahn, [kasten(30, 0.8, 0)])).toHaveLength(1);
  expect(hindernisse(bahn, [kasten(30, 0.8, 2.5), kasten(30, 6, 0)])).toEqual([]);
});
