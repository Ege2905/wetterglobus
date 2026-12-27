import type { BufferGeometry } from "three";

/** Wo die Straße liegt. Alles Lebendige rechnet entlang der Straße (x) und quer dazu (z). */
export class Lage {
  readonly x: number;
  readonly z: number;
  readonly dreh: number;
  readonly c: number;
  readonly s: number;
  constructor(x = 0, z = 0, dreh = 0) {
    [this.x, this.z, this.dreh, this.c, this.s] = [x, z, dreh, Math.cos(dreh), Math.sin(dreh)];
  }
  welt(x: number, z: number): [number, number] {
    return [this.x + x * this.c + z * this.s, this.z - x * this.s + z * this.c];
  }
  innen(x: number, z: number): [number, number] {
    const [dx, dz] = [x - this.x, z - this.z];
    return [dx * this.c - dz * this.s, dx * this.s + dz * this.c];
  }
}

/** Karte aus kleinen Feldern: Wo steht etwas im Weg? */
export class Raster {
  private voll: Uint8Array;
  private nx: number;
  private nz: number;
  readonly x0: number;
  readonly z0: number;
  readonly feld: number;

  constructor(x0: number, x1: number, z0: number, z1: number, feld: number) {
    [this.x0, this.z0, this.feld] = [x0, z0, feld];
    this.nx = Math.ceil((x1 - x0) / feld);
    this.nz = Math.ceil((z1 - z0) / feld);
    this.voll = new Uint8Array(this.nx * this.nz);
  }

  private stelle(x: number, z: number) {
    const [i, k] = [Math.floor((x - this.x0) / this.feld), Math.floor((z - this.z0) / this.feld)];
    return i < 0 || k < 0 || i >= this.nx || k >= this.nz ? -1 : k * this.nx + i;
  }
  sperre(x: number, z: number) {
    const s = this.stelle(x, z);
    if (s >= 0) this.voll[s] = 1;
  }
  sperreKasten(x0: number, x1: number, z0: number, z1: number) {
    for (let x = x0; x <= x1 + this.feld * 0.5; x += this.feld * 0.5) for (let z = z0; z <= z1 + this.feld * 0.5; z += this.feld * 0.5) this.sperre(Math.min(x, x1), Math.min(z, z1));
  }
  frei(x: number, z: number, rand = 0): boolean {
    if (!rand) {
      const s = this.stelle(x, z);
      return s >= 0 && !this.voll[s];
    }
    for (const [a, b] of [[0, 0], [rand, 0], [-rand, 0], [0, rand], [0, -rand]]) if (!this.frei(x + a, z + b)) return false;
    return true;
  }
  /** Ist der gerade Weg von a nach b frei? */
  weg(ax: number, az: number, bx: number, bz: number, rand = 0): boolean {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / this.feld);
    for (let i = 0; i <= n; i++) if (!this.frei(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n, rand)) return false;
    return true;
  }
  /** Trägt alle Dreiecke ein, die zwischen `tief` und `hoch` über dem Boden liegen. */
  sperreForm(form: BufferGeometry, lage: Lage, boden: number, tief: number, hoch: number) {
    const ort = form.getAttribute("position");
    const index = form.index;
    const anzahl = index ? index.count : ort.count;
    const [x1, z1] = [this.x0 + this.nx * this.feld, this.z0 + this.nz * this.feld];
    const p = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < anzahl; i += 3) {
      let [y0, y1] = [1e9, -1e9];
      for (let k = 0; k < 3; k++) {
        const e = index ? index.getX(i + k) : i + k;
        const y = ort.getY(e) - boden;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        const [x, z] = lage.innen(ort.getX(e), ort.getZ(e));
        p[k * 2] = x;
        p[k * 2 + 1] = z;
      }
      if (y0 > hoch || y1 < tief) continue;
      const [ax, bx] = [Math.min(p[0], p[2], p[4]), Math.max(p[0], p[2], p[4])];
      const [az, bz] = [Math.min(p[1], p[3], p[5]), Math.max(p[1], p[3], p[5])];
      if (bx < this.x0 || ax > x1 || bz < this.z0 || az > z1) continue;
      // Kanten
      for (let k = 0; k < 3; k++) {
        const j = (k + 1) % 3;
        const [dx, dz] = [p[j * 2] - p[k * 2], p[j * 2 + 1] - p[k * 2 + 1]];
        const n = Math.min(4000, Math.ceil(Math.hypot(dx, dz) / (this.feld * 0.6)));
        for (let q = 0; q <= n; q++) this.sperre(p[k * 2] + (dx * q) / (n || 1), p[k * 2 + 1] + (dz * q) / (n || 1));
      }
      // Fläche
      const flaeche = (p[2] - p[0]) * (p[5] - p[1]) - (p[4] - p[0]) * (p[3] - p[1]);
      if (Math.abs(flaeche) < this.feld * this.feld) continue;
      for (let x = Math.max(ax, this.x0) + this.feld / 2; x < Math.min(bx, x1); x += this.feld)
        for (let z = Math.max(az, this.z0) + this.feld / 2; z < Math.min(bz, z1); z += this.feld) {
          const u = ((x - p[0]) * (p[5] - p[1]) - (p[4] - p[0]) * (z - p[1])) / flaeche;
          const v = ((p[2] - p[0]) * (z - p[1]) - (x - p[0]) * (p[3] - p[1])) / flaeche;
          if (u >= 0 && v >= 0 && u + v <= 1) this.sperre(x, z);
        }
    }
  }
  /** Sperrt alles, was man von den Startpunkten aus nicht erreichen kann, zum Beispiel das Innere von Häusern. */
  sperreUnerreichbares(starts: [number, number][]) {
    const gut = new Uint8Array(this.voll.length);
    const stapel = starts.map(([x, z]) => this.stelle(x, z)).filter((s) => s >= 0 && !this.voll[s]);
    for (const s of stapel) gut[s] = 1;
    while (stapel.length) {
      const s = stapel.pop()!;
      const x = s % this.nx;
      for (const [n, da] of [[s - 1, x > 0], [s + 1, x < this.nx - 1], [s - this.nx, s >= this.nx], [s + this.nx, s < this.voll.length - this.nx]] as [number, boolean][])
        if (da && !this.voll[n] && !gut[n]) {
          gut[n] = 1;
          stapel.push(n);
        }
    }
    for (let i = 0; i < gut.length; i++) if (!gut[i]) this.voll[i] = 1;
  }
}
