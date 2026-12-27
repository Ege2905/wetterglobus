import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { wetterorte } from "./daten/orte.ts";

const lies = (pfad: string) => readFileSync(new URL(`../${pfad}`, import.meta.url));

it("zeigt beim Verschicken eines Links ein passendes Bild", () => {
  const seite = lies("index.html").toString();
  const angabe = (name: string) => new RegExp(`property="og:${name}" content="([^"]+)"`).exec(seite)?.[1];
  const bild = lies(`public/${angabe("image")!.replace("https://www.glbes.com/", "")}`);
  expect([...bild.subarray(0, 2)]).toEqual([0xff, 0xd8]); // So beginnt jedes JPEG.
  expect(bild.length).toBeLessThan(300_000); // Größere Bilder lassen manche Dienste weg.
  expect(angabe("description")).toContain(`${wetterorte.length} `);
});
