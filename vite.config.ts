import { defineConfig } from "vitest/config";

// Relative Pfade, damit die Seite auch in einem Unterordner läuft (GitHub Pages).
export default defineConfig({
  base: "./",
  build: { rollupOptions: { input: ["index.html", "energie.html"] } },
});
