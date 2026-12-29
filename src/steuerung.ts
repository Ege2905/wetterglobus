/** Rechnet Bewegungen von Maus, Finger und Touchpad um. Gezeichnet wird hier nichts. */

const AUSLAUF = 0.4; // Sekunden, nach denen der Schwung noch gut ein Drittel hat
const HOECHSTENS = 1600; // Bildpunkte je Sekunde
const RUECKBLICK = 100; // Millisekunden

/** Misst, wie schnell gezogen wird. Nach dem Loslassen dreht sich der Globus mit diesem Tempo weiter. */
export class Zugtempo {
  private proben: { dx: number; dy: number; zeit: number }[] = [];

  beginne() {
    this.proben = [];
  }

  merke(dx: number, dy: number, zeit: number) {
    this.proben = [...this.proben.filter((p) => zeit - p.zeit < RUECKBLICK), { dx, dy, zeit }];
  }

  /** Bildpunkte je Sekunde beim Loslassen. Wer vorher anhält, gibt keinen Schwung. */
  beim(zeit: number): [number, number] {
    const { proben } = this;
    if (proben.length < 2 || zeit - proben.at(-1)!.zeit > 50) return [0, 0];
    // Die erste Probe zählt nur als Startzeit, ihr Weg liegt davor.
    const dauer = Math.max(8, proben.at(-1)!.zeit - proben[0].zeit) / 1000;
    const [x, y] = proben.slice(1).reduce(([a, b], p) => [a + p.dx, b + p.dy], [0, 0]).map((weg) => weg / dauer);
    const tempo = Math.hypot(x, y);
    if (tempo < 60) return [0, 0];
    const kappe = Math.min(1, HOECHSTENS / tempo);
    return [x * kappe, y * kappe];
  }
}

/** Lässt ein Tempo auslaufen. Gibt den Weg in dieser Zeit und das Tempo danach zurück, egal wie viele Bilder es je Sekunde sind. */
export function laufeAus(tempo: number, dt: number): [weg: number, danach: number] {
  const danach = tempo * Math.exp(-dt / AUSLAUF);
  return [(tempo - danach) * AUSLAUF, Math.abs(danach) < 4 ? 0 : danach];
}

type Rolle = Pick<WheelEvent, "deltaX" | "deltaY" | "deltaMode" | "ctrlKey" | "timeStamp"> & { wheelDeltaY?: number };

/**
 * Mausrad und Touchpad melden dasselbe Ereignis, und kein Browser sagt, welches es war. Ein Mausrad springt aber in festen
 * Stufen und nur senkrecht, zwei Finger gleiten in kleinen, krummen Schritten.
 */
export class Rollart {
  private touchpad = false;
  private zuletzt = -Infinity;

  erkenne(e: Rolle): "zoomen" | "drehen" {
    // Firefox meldet beim Mausrad nur dann Zeilen, wenn `deltaMode` zuerst gelesen wird.
    const zeilen = e.deltaMode !== 0;
    if (e.ctrlKey) return "zoomen"; // So melden Browser auch das Auseinanderziehen zweier Finger.
    if (e.timeStamp - this.zuletzt > 300) this.touchpad = false;
    this.zuletzt = e.timeStamp;
    const grob = Math.abs(e.deltaY) >= 30 && !!e.wheelDeltaY && e.wheelDeltaY % 120 === 0;
    const amMac = e.deltaY !== 0 && e.deltaY % 4.000244140625 === 0; // So krumm ist dort eine Stufe.
    const stufe = zeilen || (e.deltaX === 0 && (grob || amMac));
    // Mitten im Wischen kann ein Schritt zufällig wie eine Stufe aussehen.
    this.touchpad ||= !stufe;
    return this.touchpad ? "drehen" : "zoomen";
  }
}
