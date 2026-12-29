import { describe, expect, it } from "vitest";
import { laufeAus, Rollart, Zugtempo } from "./steuerung.ts";

describe("Schwung", () => {
  const ziehe = (schritt: number, bis = 10) => {
    const t = new Zugtempo();
    for (let i = 0; i <= bis; i++) t.merke(schritt, 0, i * 16);
    return t;
  };

  it("misst das Tempo beim Loslassen", () => {
    expect(ziehe(8).beim(165)[0]).toBeCloseTo(500, 0);
    expect(ziehe(-8).beim(165)[0]).toBeCloseTo(-500, 0);
  });

  it("gibt keinen Schwung, wenn man vor dem Loslassen anhält oder nur tippt", () => {
    expect(ziehe(8).beim(400)).toEqual([0, 0]);
    expect(ziehe(8, 0).beim(5)).toEqual([0, 0]);
    expect(ziehe(0.3).beim(165)).toEqual([0, 0]);
  });

  it("begrenzt sehr schnelle Würfe", () => {
    expect(ziehe(200).beim(165)[0]).toBeCloseTo(1600, 0);
  });

  it("läuft bei 30 und 120 Bildern je Sekunde gleich weit und kommt zum Stehen", () => {
    const strecke = (bilder: number) => {
      let [tempo, weit, zeit] = [800, 0, 0];
      while (tempo && zeit < 10) {
        const [weg, danach] = laufeAus(tempo, 1 / bilder);
        [tempo, weit, zeit] = [danach, weit + weg, zeit + 1 / bilder];
      }
      expect(zeit).toBeLessThan(3);
      return weit;
    };
    expect(strecke(30)).toBeCloseTo(strecke(120), -1);
    expect(strecke(60)).toBeGreaterThan(300);
  });
});

describe("Mausrad oder Touchpad", () => {
  const rolle = (deltaX: number, deltaY: number, mehr = {}) => ({ deltaX, deltaY, deltaMode: 0, ctrlKey: false, timeStamp: 1000, wheelDeltaY: -deltaY * 3, ...mehr });

  it("erkennt das Mausrad in Chrome, Firefox und am Mac", () => {
    expect(new Rollart().erkenne(rolle(0, 100, { wheelDeltaY: -120 }))).toBe("zoomen");
    expect(new Rollart().erkenne(rolle(0, 80, { wheelDeltaY: -120 }))).toBe("zoomen");
    expect(new Rollart().erkenne(rolle(0, 3, { deltaMode: 1, wheelDeltaY: -144 }))).toBe("zoomen");
    expect(new Rollart().erkenne(rolle(0, 4.000244140625, { wheelDeltaY: -12 }))).toBe("zoomen");
  });

  it("dreht beim Wischen mit zwei Fingern, auch wenn ein Schritt wie eine Stufe aussieht", () => {
    const art = new Rollart();
    expect(art.erkenne(rolle(1, 3))).toBe("drehen");
    expect(art.erkenne(rolle(0, 40, { timeStamp: 1016 }))).toBe("drehen");
    expect(art.erkenne(rolle(0, 100, { timeStamp: 2000, wheelDeltaY: -120 }))).toBe("zoomen");
    expect(new Rollart().erkenne(rolle(0, 7, { wheelDeltaY: -120 }))).toBe("drehen");
  });

  it("zoomt beim Auseinanderziehen zweier Finger", () => {
    expect(new Rollart().erkenne(rolle(0, 1.7, { ctrlKey: true }))).toBe("zoomen");
  });
});
