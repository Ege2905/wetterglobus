import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const lies = (pfad: string) => readFileSync(new URL(`../${pfad}`, import.meta.url), "utf8");

/** Darf der Browser einen neuen Dienst fragen, muss der auch in der Datenschutzerklärung stehen. */
it("nennt jeden Dienst, den der Browser fragen darf", () => {
  const dienste = [.../connect-src ([^;]+)/.exec(lies("vercel.json"))![1].matchAll(/https:\/\/(?:[\w-]+\.)*([\w-]+\.\w+)/g)].map((t) => t[1]);
  expect(dienste).toContain("open-meteo.com");
  for (const seite of ["datenschutz/index.html", "en/privacy/index.html"]) for (const dienst of dienste) expect(lies(seite)).toContain(dienst);
});
