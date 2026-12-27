import { defineConfig } from "vitest/config";

// Relative Pfade, damit die Seite auch in einem Unterordner läuft (GitHub Pages).
export default defineConfig({
  base: "./",
  // Manche Tests bauen ganze Städte auf. Auf einem ausgelasteten Rechner dauert das länger als die üblichen 5 Sekunden.
  test: { testTimeout: 30_000 },
  build: { rollupOptions: { input: ["index.html", "energie.html"] } },
});
