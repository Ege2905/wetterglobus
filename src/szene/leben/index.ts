import * as THREE from "three";
import { baumformen, type Baumart } from "../baeume.ts";
import { matt, zufallsfolge, type Gemeinsam } from "../material.ts";
import type { Boden } from "../tal.ts";
import { gehhoehe, LANDHOEHE, seeabstand, type Grund, type Vorne } from "../talform.ts";
import type { Bootsart } from "./boote.ts";
import { dingstoff } from "./dingstoff.ts";
import { stoffe } from "./fahrzeuge.ts";
import { begleite, Fauna } from "./fauna.ts";
import { Flotte } from "./flotte.ts";
import { Form } from "./form.ts";
import { belebe, belebeNatur, belebeStrand, moebliere, type Buehne, type Zonen } from "./kulisse.ts";
import { neuesLebenslicht } from "./licht.ts";
import { Menschen, type Umfeld } from "./menschen.ts";
import { ortsplan, type Ortsplan } from "./plan.ts";
import { Platte, type Streifen } from "./platte.ts";
import { Lage, Raster } from "./raster.ts";
import { Schattenbild } from "./schatten.ts";
import { broadway, shibuya } from "./kreuzung.ts";
import { dingschatten, dingschwarm, Verkehr } from "./verkehr.ts";

export type Ort = { name: string; land: string; grund: Grund; boden: string; baum: Baumart | null | undefined; strasse?: "shibuya" | "broadway"; form: THREE.BufferGeometry };
/** Was die Szene über den Aufbau wissen muss, um Boden und Kamera einzustellen. */
export type Aufbau = { art: Ortsplan["art"] | "kreuzung"; vorne: Vorne; kai: number; tiefe: number };

/** Kleine Boote bleiben nah am Ufer, große weit draußen. */
const bootsweite: Partial<Record<Bootsart, [number, number]>> = {
  frachter: [-420, -300], faehre: [-300, -170], dampfer: [-280, -170], dschunke: [-230, -120], ausflug: [-230, -110], schlepper: [-260, -140], eisscholle: [-240, -60],
};

/** Alles, was sich in einer Stadt bewegt: Menschen, Verkehr, Tiere und Boote, dazu Straße und Ausstattung. */
export class Leben {
  readonly objekt = new THREE.Group();
  readonly licht: ReturnType<typeof neuesLebenslicht>;
  readonly platte: Platte;
  private amBoden = new THREE.Group();
  private schatten: Schattenbild;
  private menschen: Menschen;
  private verkehr: Verkehr;
  private fauna: Fauna;
  private flotte: Flotte;
  private stoff: THREE.ShaderMaterial;
  private baumstoff: THREE.ShaderMaterial;
  private baumschatten: THREE.ShaderMaterial[];
  private formschatten: THREE.ShaderMaterial[];
  private fest: { netze: THREE.Object3D[]; schatten: THREE.Object3D[]; formen: THREE.BufferGeometry[] } = { netze: [], schatten: [], formen: [] };
  private ball = dingschwarm(new Form().mit({ stoff: stoffe.matt, farbe: [0.56, 0.54, 0.46] }).kugel(0.13, 0, 0, 0, 9).fertig(), 8);
  private baelle: Buehne["baelle"] = [];
  private takte: { zeit: number }[] = [];
  private lage = new Lage();
  private basis = LANDHOEHE;
  private zufall = zufallsfolge(5);
  private handy: boolean;
  private strand = false;

  constructor(gemeinsam: Gemeinsam, boden: Boden, spiegel: THREE.Texture, spiegelmatrix: THREE.Matrix4, handy: boolean) {
    this.handy = handy;
    this.licht = neuesLebenslicht(boden.uFallzeit, boden.uNass);
    this.schatten = new Schattenbild(gemeinsam, this.licht, handy);
    this.licht.uSchattenfeld.value.w = 1;
    const zufall = () => this.zufall();
    this.stoff = dingstoff(gemeinsam, this.licht);
    this.platte = new Platte(gemeinsam, boden, this.licht, spiegel, spiegelmatrix);
    this.menschen = new Menschen(gemeinsam, this.licht, this.schatten, zufall, handy);
    this.verkehr = new Verkehr(gemeinsam, this.licht, this.stoff, this.schatten, zufall);
    this.fauna = new Fauna(gemeinsam, this.licht, this.schatten, zufall);
    this.flotte = new Flotte(this.stoff, zufall);
    this.baumstoff = matt(gemeinsam);
    const baum = this.schatten.stoff("", "p = (instanceMatrix * vec4(position, 1.0)).xyz; unten = instanceMatrix[3].y;");
    this.baumschatten = [baum(false), baum(true)];
    // Bei fester Ausstattung steht die Höhe des Bodens in jeder Ecke, am Strand ist sie überall anders.
    this.formschatten = dingschatten(this.schatten, "aOrt.y + aTeil.y");
    const ball = new THREE.Mesh(this.ball.form, this.stoff);
    ball.frustumCulled = false;
    this.schatten.dazu(this.ball.form, dingschatten(this.schatten, `${LANDHOEHE.toFixed(2)}`));
    this.ball.werte.aLack.fill(1);
    this.ball.werte.aLack2.fill(1);
    this.amBoden.add(this.platte.netz, this.verkehr.objekt, this.fauna.objekt, ball);
    this.objekt.add(this.amBoden, this.menschen.objekt, this.flotte.objekt);
  }

  private leere() {
    const { fest } = this;
    for (const n of fest.netze) this.amBoden.remove(n);
    for (const s of fest.schatten) this.schatten.weg(s);
    for (const g of fest.formen) g.dispose();
    this.fest = { netze: [], schatten: [], formen: [] };
    this.verkehr.leere();
    this.fauna.leere();
    this.flotte.leere();
    this.menschen.leere();
    this.baelle = [];
    this.takte = [];
  }

  /** Belebt eine Stadt neu. `form` sind die Wahrzeichen, damit niemand durch Wände läuft. */
  setze(ort: Ort): Aufbau {
    this.leere();
    const { menschen, verkehr, licht } = this;
    this.zufall = zufallsfolge([...ort.name].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 99991, 7));
    const zufall = () => this.zufall();
    this.strand = false;
    const welt = new Raster(-130, 130, -118, 22, 0.5);
    welt.sperreForm(ort.form, new Lage(), ort.strasse ? 0 : LANDHOEHE, ort.strasse ? 0.4 : -LANDHOEHE - 0.5, 2.3);

    if (ort.strasse) {
      this.basis = 0;
      this.platte.netz.visible = false;
      licht.uLampen.value.w = 0;
      licht.uSchein.value = 0.5;
      const plan = ortsplan(ort.name, ort.land, { grund: "platz", boden: "wiese", baum: null });
      this.lage = ort.strasse === "broadway" ? new Lage(0, 0, Math.PI / 2) : new Lage();
      const raster = this.oertlich(welt, this.lage, ort.strasse === "broadway" ? [-8, 122, -30, 30] : [-75, 75, -118, 22]);
      menschen.hoehe = null;
      (ort.strasse === "broadway" ? broadway : shibuya)({ plan, raster, menschen, verkehr, zufall, handy: this.handy });
      verkehr.fertig();
      this.fauna.fertig();
      return { art: "kreuzung", vorne: "eben", kai: 0, tiefe: 0 };
    }

    licht.uSchein.value = 0;
    const plan = ortsplan(ort.name, ort.land, ort);
    const nass = ort.grund === "see" || ort.grund === "meer";
    if (nass && (plan.art === "strasse" || plan.art === "platz")) plan.art = "kai";
    if (!nass && plan.art === "kai") plan.art = "strasse";
    if (!nass && plan.art === "strand") plan.art = "natur";
    const vorne: Vorne = plan.art === "kai" ? "kai" : plan.art === "strand" ? "strand" : nass ? "natur" : "eben";
    this.strand = plan.art === "strand";
    this.basis = LANDHOEHE + 0.03;

    // Wie nah kommt das vorderste Bauwerk?
    let naechstes = -118;
    suche: for (let z = -13; z > -118; z -= 0.5) for (let x = -40; x <= 40; x += 0.5) if (!welt.frei(x, z)) { naechstes = z; break suche; }

    // ---- Straße: so viel, wie davor Platz hat ----
    const SPUR = 3.4;
    let spuren: 0 | 2 | 4 = plan.verkehr.length ? (plan.art === "strand" ? 0 : plan.spuren) : 0;
    let [tram, rad] = [plan.tram && spuren ? 6.4 : 0, plan.radweg && spuren ? 2.2 : 0];
    if (plan.art === "natur") { [tram, rad] = [0, 0]; if (nass) spuren = 0; }
    const breite = () => spuren * SPUR + tram + rad;
    let nah = plan.art === "natur" ? -19 : -16;
    let kai = 0;
    this.lage = new Lage();
    if (plan.art === "kai") {
      kai = Math.max(-58, Math.min(-14, naechstes + 2.5));
      const passt = () => nah - breite() - 9 >= kai;
      if (!passt()) tram = 0;
      if (!passt()) rad = 0;
      if (!passt() && spuren === 4) spuren = 2;
      if (!passt()) { nah = -13; if (nah - breite() - 7 < kai) spuren = 0; }
    } else if (spuren) {
      const frei = (lage: Lage, von: number, bis: number) => {
        for (let x = -66; x <= 66; x += 1) for (let z = bis - 0.5; z <= von + 0.5; z += 1) if (!welt.frei(...lage.welt(x, z))) return false;
        return true;
      };
      const finde = (): boolean => {
        for (const dreh of [plan.schraeg, 0]) for (const schub of [0, 3, -6, -14, -22]) {
          const lage = new Lage(0, 0, dreh);
          if (!frei(lage, nah + schub, nah + schub - breite())) continue;
          this.lage = lage;
          nah += schub;
          return true;
        }
        return false;
      };
      if (!finde()) { tram = rad = 0; if (!finde()) { spuren = 2; if (!finde()) spuren = 0; } }
    }
    if (!spuren) tram = rad = 0;
    const lage = this.lage;
    const bahn = nah - spuren * SPUR;
    const fern = spuren ? nah - breite() : (nah = plan.art === "kai" ? Math.max(kai + 5, -16) : -16);
    const zebra = spuren && plan.fahrbahn !== "staub" && plan.art !== "natur" ? -5 + zufall() * 16 : null;

    const streifen: Streifen[] = [];
    const [weg, danach] = [0.14, 0.14];
    if (plan.art === "natur" && spuren) streifen.push({ von: nah, bis: bahn, hoch: 0, art: "fahrbahn" });
    else if (plan.art === "kai" || spuren) {
      streifen.push({ von: 60, bis: spuren ? nah : kai, hoch: weg, art: "gehweg" });
      if (spuren) {
        streifen.push({ von: nah, bis: bahn, hoch: 0, art: "fahrbahn" });
        if (tram) streifen.push({ von: bahn, bis: bahn - tram, hoch: 0.02, art: "gleis" });
        if (rad) streifen.push({ von: bahn - tram, bis: fern, hoch: 0.1, art: "rad" });
        streifen.push({ von: fern, bis: plan.art === "kai" ? kai : fern - 6, hoch: danach, art: "gehweg" });
      }
    }
    this.platte.netz.visible = streifen.length > 0;
    if (streifen.length) this.platte.setze({
      streifen, anfang: -260, ende: 260, belag: plan.belag, ton: plan.ton, zweitton: plan.zweitton, mauerton: plan.mauerton, fahrbahn: plan.fahrbahn,
      linien: plan.art === "natur" ? "keine" : plan.linien, spuren: spuren || 2, zebra, mauer: plan.art === "kai" ? 6 : 0,
    }, { x: 0, z: 0, dreh: lage.dreh, y: this.basis });

    const hoehe = (x: number, z: number) => {
      for (const s of streifen) if (z <= s.von && z > s.bis) return this.basis + s.hoch;
      return gehhoehe(...lage.welt(x, z), ort.grund, vorne);
    };
    menschen.hoehe = hoehe;

    // ---- Wo man laufen kann ----
    const raster = this.oertlich(welt, lage, [-75, 75, -118, 22]);
    if (spuren) raster.sperreKasten(-75, 75, fern, nah);
    if (plan.art === "kai") raster.sperreKasten(-75, 75, -118, kai);
    if (plan.art === "strand" || (plan.art === "natur" && nass))
      for (let x = -75; x < 75; x += 0.5) for (let z = -118; z < 0; z += 0.5) if (hoehe(x, z) < 0.1) raster.sperre(x, z);
    const starts: [number, number][] = [];
    for (let x = -66; x <= 66; x += 6) starts.push([x, nah + 1.5], [x, fern - 1.5], [x, -6]);
    raster.sperreUnerreichbares(starts);

    const ende = plan.art === "kai" ? kai : plan.art === "strand" ? -50 : nass ? -32 : -106;
    const gebiete: Umfeld["gebiete"] =
      plan.art === "kai" ? [{ feld: [-34, 34, nah + 0.7, 3], gewicht: 0.36, laengs: true }, { feld: [-44, 44, kai + 1, spuren ? fern - 0.6 : Math.max(kai + 4, nah)], gewicht: 0.76, laengs: true }]
      : plan.art === "strand" ? [{ feld: [-34, 34, -40, -8], gewicht: 0.4 }, { feld: [-44, 44, -52, -44], gewicht: 0.6, laengs: true }]
      : plan.art === "natur" && nass ? [{ feld: [-26, 26, -31, -3], gewicht: 1 }]
      : [{ feld: [-34, 34, nah + 0.7, 3], gewicht: 0.32, laengs: true }, { feld: [-44, 44, fern - 5.6, fern - 0.6], gewicht: 0.36, laengs: true }, { feld: [-52, 52, Math.max(-104, naechstes - 40), fern - 6], gewicht: 0.44 }];
    const umfeld: Umfeld = { raster, hoehe, gebiete, zebra: zebra === null ? null : { x: zebra, nah, fern }, gruen: () => verkehr.gruen(), zufall };

    // ---- Verkehr ----
    if (spuren) {
      verkehr.zebra = zebra;
      const auswahl = rad ? plan.verkehr.filter(([a]) => a !== "fahrrad" && a !== "lastenrad") : plan.verkehr;
      const dichte = plan.dichte * (this.handy ? 0.6 : 1);
      for (let i = 0; i < spuren; i++) {
        const vorn = i < spuren / 2;
        verkehr.fuelle({ z: nah - (i + 0.5) * SPUR, hin: vorn !== plan.links ? 1 : -1, tempo: plan.tempo * (plan.art === "natur" ? 0.7 : 1), ampel: zebra !== null }, auswahl, dichte, plan.lacke, menschen, plan.tracht, this.basis);
      }
      if (tram) for (const [k, hin] of [[1.6, 1], [4.8, -1]] as const) verkehr.fuelle({ z: bahn - k, hin: plan.links ? (-hin as 1 | -1) : hin, tempo: 8, ampel: zebra !== null }, [[plan.tram!, 1]], 0.06, plan.lacke, menschen, plan.tracht, this.basis + 0.02);
      if (rad) verkehr.fuelle({ z: fern + rad / 2, hin: 1, tempo: 5, ampel: zebra !== null }, [["fahrrad", 6], ["lastenrad", 1]], 0.5, plan.lacke, menschen, plan.tracht, this.basis + 0.1);
      for (const spur of verkehr.spuren) for (const w of spur.wagen) if (w.tier) {
        const art = w.art === "kutsche" ? "pferd" : "esel";
        const tier = this.fauna.dazu(art, 0, this.basis, 0, { tu: begleite(w.tier, 0, 0, true), groesse: 1 });
        tier.schwung = 1;
      }
    }

    // ---- Boote, bevor die Plätze für Menschen knapp werden ----
    if (nass) this.setzeFlotte(ort, plan, kai || -54);

    // ---- Ausstattung und Leute ----
    const f = new Form();
    const zonen: Zonen = { nah, fern, ende, kai: plan.art === "kai" ? kai : null, zebra };
    const b: Buehne = { plan, grund: ort.grund, zonen, f, raster, umfeld, basis: this.basis, hoehe, menschen, fauna: this.fauna, zufall, baeume: [], baelle: this.baelle, taktgeber: this.takte, handy: this.handy };
    if (plan.art === "strand") belebeStrand(b);
    else if (plan.art === "natur") belebeNatur(b);
    else moebliere(b);
    belebe(b, nass);
    this.fauna.fertig();
    verkehr.fertig();
    this.stelleAuf(f, b.baeume, plan.allee, hoehe);

    licht.uLage.value.set(lage.x, lage.z, lage.c, -lage.s);
    const beleuchtet = plan.art !== "strand" && plan.art !== "natur";
    licht.uLampen.value.set(18, spuren ? nah + 0.9 : -14, fern - 0.9, beleuchtet ? 1 : 0.12);
    return { art: plan.art, vorne, kai: plan.art === "kai" ? kai : 0, tiefe: naechstes };
  }

  /** Überträgt die belegten Felder in Straßenkoordinaten. */
  private oertlich(welt: Raster, lage: Lage, [x0, x1, z0, z1]: [number, number, number, number]): Raster {
    const r = new Raster(x0, x1, z0, z1, 0.5);
    for (let x = x0 + 0.25; x < x1; x += 0.5) for (let z = z0 + 0.25; z < z1; z += 0.5) if (!welt.frei(...lage.welt(x, z))) r.sperre(x, z);
    return r;
  }

  private setzeFlotte(ort: Ort, plan: Ortsplan, ufer: number) {
    const wasser = new Raster(-330, 330, -440, 0, 5);
    wasser.sperreForm(ort.form, new Lage(), 0, -0.5, 16);
    for (let x = -327.5; x < 330; x += 5) for (let z = -437.5; z < 0; z += 5) if (z > ufer - 3 || (ort.grund === "see" && seeabstand(x, z) > 0.95)) wasser.sperre(x, z);
    const dazu = (art: Bootsart, fest: boolean) => {
      const weite = bootsweite[art] ?? [-175, ufer - 9];
      this.flotte.dazu(art, wasser, art === "surfbrett" || art === "stehpaddel" ? [ufer - 34, ufer - 10] : weite, this.menschen, plan.tracht, fest);
    };
    for (const [art, n] of plan.boote) for (let i = 0; i < Math.ceil(n * (this.handy ? 0.6 : 1.25)); i++) dazu(art, art === "eisscholle" || (["segel", "fischer", "kanu", "ruder", "langboot"].includes(art) && this.zufall() < 0.4));
    if (plan.szenen.includes("surfer")) for (let i = 0; i < 6; i++) dazu("surfbrett", false);
    this.flotte.fertig();
  }

  /** Stellt die feste Ausstattung und die Bäume in die Szene. */
  private stelleAuf(f: Form, baeume: Buehne["baeume"], art: Baumart | null, hoehe: (x: number, z: number) => number) {
    const { fest, lage } = this;
    if (f.ecken) {
      const form = f.fertig();
      const schwarm = dingschwarm(form, 1);
      schwarm.werte.aOrt.set([lage.x, this.basis, lage.z, lage.dreh]);
      schwarm.werte.aStand.set([0, 0, 0, 0.5]);
      schwarm.werte.aLack.fill(1);
      schwarm.werte.aLack2.fill(1);
      schwarm.sende(1);
      const netz = new THREE.Mesh(schwarm.form, this.stoff);
      netz.frustumCulled = false;
      this.amBoden.add(netz);
      fest.netze.push(netz);
      fest.formen.push(schwarm.form);
      fest.schatten.push(this.schatten.dazu(schwarm.form, this.formschatten));
    }
    if (!art || !baeume.length) return;
    const vorlage = baumformen(art).nah;
    const netz = new THREE.InstancedMesh(vorlage, this.baumstoff, baeume.length);
    const hilfe = new THREE.Object3D();
    baeume.forEach(([x, z, hoch], i) => {
      const [wx, wz] = lage.welt(x, z);
      hilfe.position.set(wx, hoehe(x, z) - 0.05, wz);
      hilfe.scale.set(hoch * (0.9 + this.zufall() * 0.25), hoch, hoch * (0.9 + this.zufall() * 0.25));
      hilfe.rotation.y = this.zufall() * 6.28;
      hilfe.updateMatrix();
      netz.setMatrixAt(i, hilfe.matrix);
    });
    netz.frustumCulled = false;
    this.amBoden.add(netz);
    fest.netze.push(netz);
    for (const stoff of this.baumschatten) {
      const dunkel = new THREE.InstancedMesh(vorlage, stoff, baeume.length);
      dunkel.instanceMatrix = netz.instanceMatrix;
      dunkel.frustumCulled = false;
      this.schatten.setze(dunkel);
      fest.schatten.push(dunkel);
    }
  }

  /** `wetter` bestimmt, wie viele Leute draußen sind, was sie tragen und ob sie Schirme haben. */
  bewege(dt: number, wetter: { regen: number; flocken: number; gewitter: number; kaelte: number; wind: number }, nacht: number, auge: { x: number; z: number }) {
    const { menschen, licht, lage } = this;
    licht.uSchirme.value = Math.min(1, Math.max(wetter.regen * 3, wetter.flocken * 1.2));
    licht.uKaelte.value = wetter.kaelte;
    const drin = this.strand ? Math.max(nacht * 0.6, wetter.regen, wetter.kaelte * 0.6) * 0.65 : nacht * 0.25 + wetter.regen * 0.25 + wetter.gewitter * 0.25;
    menschen.anteil = Math.max(0.35, 1 - drin);
    // Nach einem Ruckler nicht alles auf einmal nachholen.
    const schritt = Math.min(dt, 0.1);
    for (const t of this.takte) t.zeit += schritt;
    this.verkehr.bewege(schritt, lage, this.basis);
    this.flotte.bewege(schritt, wetter.wind);
    menschen.bewege(schritt, lage, auge);
    this.fauna.bewege(schritt, lage);
    this.wirf(schritt);
  }

  private wirf(dt: number) {
    const { baelle, ball, lage } = this;
    baelle.slice(0, 8).forEach((b, i) => {
      b.t += dt;
      const an = b.spieler[b.zu];
      const p = Math.min(1, b.t / b.dauer);
      const hand = b.hoch > 1 ? 1.9 : 0.13;
      const [x, z] = [b.von[0] + (an.x - b.von[0]) * p, b.von[1] + (an.z - b.von[1]) * p];
      b.ort = [x, an.y + hand + b.hoch * 4 * p * (1 - p) * (b.hoch > 1 ? 0.75 : 1), z];
      if (p >= 1) {
        b.von = [an.x, an.z];
        b.zu = (b.zu + 1 + Math.floor(this.zufall() * (b.spieler.length - 1))) % b.spieler.length;
        const [nx, nz] = [b.spieler[b.zu].x - an.x, b.spieler[b.zu].z - an.z];
        [b.t, b.dauer] = [0, 0.7 + Math.hypot(nx, nz) * 0.11];
      }
      const [wx, wz] = lage.welt(b.ort[0], b.ort[2]);
      ball.werte.aOrt.set([wx, b.ort[1], wz, 0], i * 4);
    });
    ball.sende(Math.min(8, baelle.length));
  }

  /** Wer und was gerade unterwegs ist. Für die Tests. */
  get stand() {
    return { leute: this.menschen.liste, verkehr: this.verkehr, lage: this.lage, basis: this.basis, ausstattung: this.fest.formen };
  }

  /** Für das Spiegelbild im See: Von unten verdeckt die Uferkante alles, was auf dem Land steht. */
  zeigeNurBoote(nur: boolean) {
    this.amBoden.visible = this.menschen.objekt.visible = !nur;
  }

  /** Muss vor dem eigentlichen Bild laufen. */
  bereiteVor(renderer: THREE.WebGLRenderer) {
    return this.schatten.bereiteVor(renderer);
  }

  zeichneSchatten(renderer: THREE.WebGLRenderer) {
    this.schatten.zeichne(renderer);
  }
}
