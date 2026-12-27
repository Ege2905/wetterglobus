import { readFileSync } from "node:fs";
import { defineConfig } from "vitest/config";

type Vercel = { headers: { source: string; headers: { key: string; value: string }[] }[] };
const vercel = JSON.parse(readFileSync(new URL("vercel.json", import.meta.url), "utf8")) as Vercel;
const schutz = vercel.headers.find((h) => h.source === "/(.*)")!.headers;

// Relative Pfade, damit die Seite auch in einem Unterordner läuft.
export default defineConfig({
  base: "./",
  // Nichts als `data:` in die Dateien einbetten, denn das verbietet die Content Security Policy.
  build: { assetsInlineLimit: 0, rolldownOptions: { input: ["index.html", "datenschutz/index.html"] } },
  // `npm run preview` schickt dieselben Schutz-Header wie Vercel. So fällt ein Fehler schon vor dem Hochladen auf.
  preview: { headers: Object.fromEntries(schutz.map(({ key, value }) => [key, value])) },
  // Manche Tests bauen ganze Städte auf. Auf einem ausgelasteten Rechner dauert das länger als die üblichen 5 Sekunden.
  test: { testTimeout: 30_000 },
});
