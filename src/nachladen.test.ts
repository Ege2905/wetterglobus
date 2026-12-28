import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const lies = (pfad: string) => readFileSync(new URL(`../${pfad}`, import.meta.url), "utf8");
const code = lies("public/nachladen.js");

/** Startet das Skript wie beim Laden einer Seite. Der Verlauf bleibt über mehrere Starts erhalten. */
function seite(history: { state: unknown; replaceState: (stand: unknown) => void }, onLine = true) {
  const hoerer = new Map<string, (e: unknown) => void>();
  const reload = vi.fn();
  runInNewContext(code, {
    history, navigator: { onLine }, location: { reload }, document: { documentElement: { style: {} } }, setTimeout, Date,
    addEventListener: (art: string, tu: (e: unknown) => void) => hoerer.set(art, tu),
  });
  return { reload, fehlt: (src: string) => hoerer.get("error")!({ target: { src } }), teilFehlt: () => hoerer.get("vite:preloadError")!({}) };
}
const neuerVerlauf = () => {
  const history = { state: null as unknown, replaceState: (stand: unknown) => void (history.state = stand) };
  return history;
};

describe("Neu laden, wenn eine Datei fehlt", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("lädt einmal neu, auch wenn mehrere Dateien fehlen", () => {
    const { reload, fehlt, teilFehlt } = seite(neuerVerlauf());
    fehlt("https://x.test/assets/a.js");
    fehlt("https://x.test/assets/b.css");
    teilFehlt();
    vi.runAllTimers();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("gibt nach vier Versuchen auf und fängt später wieder von vorn an", () => {
    const history = neuerVerlauf();
    const versuche = () => {
      const { reload, fehlt } = seite(history);
      fehlt("https://x.test/assets/a.js");
      vi.runAllTimers();
      return reload.mock.calls.length;
    };
    expect([1, 2, 3, 4, 5, 6].map(versuche)).toEqual([1, 1, 1, 1, 0, 0]);
    vi.advanceTimersByTime(61_000);
    expect(versuche()).toBe(1);
  });

  it("stört nicht bei anderen Fehlern oder ohne Netz", () => {
    const a = seite(neuerVerlauf());
    a.fehlt("https://x.test/vorschau.jpg");
    const b = seite(neuerVerlauf(), false);
    b.fehlt("https://x.test/assets/a.js");
    vi.runAllTimers();
    expect(a.reload).not.toHaveBeenCalled();
    expect(b.reload).not.toHaveBeenCalled();
  });

  it.each(["index.html", "datenschutz/index.html", "impressum/index.html", "lizenzen/index.html", "en/privacy/index.html", "en/legal-notice/index.html", "en/licenses/index.html"])("steht in %s vor allen anderen Dateien", (pfad) => {
    const kopf = lies(pfad);
    const stelle = kopf.indexOf("nachladen.js");
    expect(stelle).toBeGreaterThan(0);
    expect(stelle).toBeLessThan(kopf.search(/rel="stylesheet"|type="module"/));
  });
});
