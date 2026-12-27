import { readFileSync } from "node:fs";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { anschriftZeilen, mitImpressum } from "./skripte/impressum.ts";

const lies = (pfad: string) => readFileSync(new URL(pfad, import.meta.url), "utf8");

type Vercel = { headers: { source: string; headers: { key: string; value: string }[] }[] };
const vercel = JSON.parse(lies("vercel.json")) as Vercel;
const schutz = vercel.headers.find((h) => h.source === "/(.*)")!.headers;

/** Setzt die Lizenztexte aller Pakete ein, die beim Besucher ankommen. Fehlt einer, bricht der Bau ab. */
const lizenztexte: Plugin = {
  name: "lizenztexte",
  transformIndexHtml(seite) {
    const { dependencies } = JSON.parse(lies("package.json")) as { dependencies: Record<string, string> };
    const texte = [
      ...Object.keys(dependencies).map((name) => [name, lies(`node_modules/${name}/LICENSE`)]),
      ["world-atlas", lies("lizenzen/world-atlas.txt")],
    ];
    const sicher = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").trim();
    return seite.replace("<!--lizenztexte-->", () =>
      texte.map(([name, text]) => `<details><summary>${sicher(name)}</summary><pre>${sicher(text)}</pre></details>`).join("\n"),
    );
  },
};

// Die Anschrift steht nur in den Einstellungen bei Vercel, nicht im öffentlichen Code. Ohne sie wird kein Impressum gebaut.
const anschrift = anschriftZeilen(process.env.IMPRESSUM_ANSCHRIFT);
const impressum: Plugin = { name: "impressum", transformIndexHtml: (seite) => mitImpressum(seite, anschrift) };

const seiten = ["index.html", "datenschutz/index.html", "lizenzen/index.html", "en/privacy/index.html", "en/licenses/index.html"];
const impressumseiten = ["impressum/index.html", "en/legal-notice/index.html"];

// Relative Pfade, damit die Seite auch in einem Unterordner läuft.
export default defineConfig({
  base: "./",
  plugins: [lizenztexte, impressum],
  build: {
    // Nichts als `data:` in die Dateien einbetten, denn das verbietet die Content Security Policy.
    assetsInlineLimit: 0,
    rolldownOptions: { input: [...seiten, ...(anschrift ? impressumseiten : [])] },
  },
  // `npm run preview` schickt dieselben Schutz-Header wie Vercel. So fällt ein Fehler schon vor dem Hochladen auf.
  preview: { headers: Object.fromEntries(schutz.map(({ key, value }) => [key, value])) },
  // Manche Tests bauen ganze Städte auf. Auf einem ausgelasteten Rechner dauert das länger als die üblichen 5 Sekunden.
  test: { testTimeout: 30_000 },
});
