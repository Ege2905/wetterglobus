import * as THREE from "three";
import { himmel } from "../glsl.ts";
import { beleuchtung, type Gemeinsam } from "../material.ts";
import { pfuetzen, type Boden } from "../tal.ts";
import type { Farbe } from "./form.ts";
import { bodenschatten, laternen, type Lebenslicht } from "./licht.ts";

/** Belag der Gehwege. */
const belaege = { platten: 0, kopfstein: 1, wellen: 2, ziegel: 3, sechseck: 4, erde: 5, holz: 6, mosaik: 7 } as const;
export type Belag = keyof typeof belaege;
const fahrbahnen = { asphalt: 0, stein: 1, staub: 2 } as const;
export type Fahrbahn = keyof typeof fahrbahnen;

/** Ein Streifen entlang der Straße, von `von` bis `bis` quer dazu. */
export type Streifen = { von: number; bis: number; hoch: number; art: "gehweg" | "fahrbahn" | "gleis" | "rad" | "gras" };
const arten = { gehweg: 0, fahrbahn: 1, gleis: 2, rad: 3, gras: 4, kante: 5, mauer: 6 } as const;

export type Plattenplan = {
  streifen: Streifen[];
  /** Von wo bis wo die Straße reicht. */
  anfang: number; ende: number;
  belag: Belag; ton: Farbe; zweitton: Farbe;
  fahrbahn: Fahrbahn; linien: "weiss" | "gelb" | "keine"; spuren: number;
  zebra: number | null;
  /** Kaimauer am letzten Streifen, so tief. */
  mauer: number;
  mauerton: Farbe;
};

/** Straße, Gehwege und Kaimauer unter den Füßen der Menschen. */
export class Platte {
  readonly netz: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;

  constructor(gemeinsam: Gemeinsam, boden: Boden, licht: Lebenslicht, spiegel: THREE.Texture, spiegelmatrix: THREE.Matrix4) {
    this.netz = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.ShaderMaterial({
        defines: { SPIEGEL: "" },
        side: THREE.DoubleSide,
        uniforms: {
          ...gemeinsam, ...boden, ...licht,
          uSpiegel: { value: spiegel }, uSpiegelung: { value: spiegelmatrix }, uSpiegelda: { value: 0 },
          uBelag: { value: 0 }, uFahrbahn: { value: 0 }, uTon: { value: new THREE.Color() }, uZweitton: { value: new THREE.Color() }, uMauerton: { value: new THREE.Color() },
          uBahn: { value: new THREE.Vector4() }, uLinien: { value: new THREE.Vector3() },
        },
        vertexShader: /* glsl */ `
          attribute float aArt;
          varying vec3 vOrt, vNormale;
          varying vec2 vStelle;
          varying float vArt;
          void main() {
            vArt = aArt;
            vStelle = position.xz;
            vec4 ort = modelMatrix * vec4(position, 1.0);
            vOrt = ort.xyz;
            vNormale = mat3(modelMatrix) * normal;
            gl_Position = projectionMatrix * viewMatrix * ort;
          }`,
        fragmentShader: /* glsl */ `
          varying vec3 vOrt, vNormale;
          varying vec2 vStelle;
          varying float vArt;
          uniform float uSchnee, uNass, uNacht, uRegen, uFallzeit, uPfuetzen, uEis, uBelag, uFahrbahn;
          uniform vec3 uTon, uZweitton, uMauerton, uLinien, uWiese;
          uniform vec4 uBahn; // Fahrbahn von und bis, Lage und Vorhandensein des Zebrastreifens
          ${himmel}
          ${beleuchtung}
          ${laternen}
          ${bodenschatten}
          ${pfuetzen}
          float strich(float d, float halb) { float b = fwidth(d); return smoothstep(halb + b, halb - b, abs(d)); }
          void main() {
            int art = int(vArt + 0.5);
            vec2 p = vStelle;
            vec3 blick = vOrt - cameraPosition;
            float weite = length(blick);
            blick /= weite;
            vec3 n = normalize(vNormale);
            float nah = exp(-weite * 0.035);
            float grob = gestein(p * 0.7), fein = gestein(p * 11.0);
            vec3 farbe = uTon;
            float fuge = 1.0;
            bool eben = n.y > 0.5;
            if (art == 0) {
              float hell = 0.5, gross = nah;
              if (uBelag < 0.5) {
                vec2 q = p / vec2(0.9, 0.6);
                q.x += 0.5 * mod(floor(q.y), 2.0);
                vec2 r = min(fract(q), 1.0 - fract(q)) * vec2(0.9, 0.6);
                fuge = smoothstep(0.006, 0.02, min(r.x, r.y));
                hell = zufall(floor(q));
                gross = exp(-weite * 0.014);
              } else if (uBelag < 1.5) {
                vec2 q = p * 6.5;
                q.x += 0.5 * mod(floor(q.y), 2.0);
                vec2 r = abs(fract(q) - 0.5);
                fuge = smoothstep(0.5, 0.36, max(r.x, r.y) + 0.06 * rauschen(q * 3.0));
                hell = zufall(floor(q));
              } else if (uBelag < 2.5) {
                // Wellen aus schwarzen und weißen Steinen wie in Lissabon und Rio.
                float w = sin(p.y * 1.45 + sin(p.x * 1.1) * 1.6);
                farbe = mix(uZweitton, uTon, smoothstep(-0.06 - fwidth(w), 0.06 + fwidth(w), w));
                hell = zufall(floor(p * 14.0));
              } else if (uBelag < 3.5) {
                vec2 q = p * vec2(4.6, 9.2);
                q.x += 0.5 * mod(floor(q.y), 2.0);
                vec2 r = min(fract(q), 1.0 - fract(q)) / vec2(4.6, 9.2);
                fuge = smoothstep(0.002, 0.012, min(r.x, r.y));
                hell = zufall(floor(q));
                farbe = mix(uTon, uZweitton, step(0.72, hell) * 0.6);
              } else if (uBelag < 4.5) {
                vec2 q = p * 2.6, s = vec2(1.0, 1.732);
                vec2 a = mod(q, s) - s * 0.5, b = mod(q - s * 0.5, s) - s * 0.5;
                vec2 g = dot(a, a) < dot(b, b) ? a : b;
                vec2 z = q - g;
                g = abs(g);
                fuge = smoothstep(0.5, 0.45, max(dot(g, vec2(0.5, 0.866)), g.x));
                hell = zufall(floor(z * 3.0 + 0.5));
              } else if (uBelag < 5.5) {
                farbe = mix(uTon, uZweitton, grob * 0.7 + fein * 0.3);
                hell = fein;
              } else if (uBelag < 6.5) {
                float q = p.x * 6.0;
                fuge = smoothstep(0.5, 0.44, abs(fract(q) - 0.5));
                hell = zufall(vec2(floor(q), floor(p.y * 0.4 + zufall(vec2(floor(q), 3.0)) * 5.0)));
                farbe *= 0.8 + 0.3 * rauschen(vec2(q * 4.0, p.y * 1.2));
              } else {
                vec2 q = abs(fract(p * 0.28) - 0.5);
                float raute = q.x + q.y;
                float w = fwidth(raute);
                farbe = mix(uTon, uZweitton, max(smoothstep(0.05 + w, 0.05 - w, abs(raute - 0.42)), smoothstep(0.14 + w, 0.14 - w, raute)));
                hell = zufall(floor(p * 9.0));
              }
              farbe *= 0.82 * mix(1.0, 0.72 + 0.5 * hell, gross * 0.8 + 0.1) * mix(1.0, 0.45 + 0.55 * fuge, gross) * (0.86 + 0.28 * grob);
            } else if (art == 1 || art == 3) {
              vec3 asphalt = vec3(0.046, 0.047, 0.050) * (0.75 + 0.5 * mix(0.5, fein, nah) + 0.35 * grob);
              if (uFahrbahn > 1.5) asphalt = mix(uTon, uZweitton, 0.3 + 0.5 * grob) * (0.75 + 0.4 * fein);
              else if (uFahrbahn > 0.5) {
                vec2 q = p * vec2(4.2, 5.4);
                q.y += 0.5 * mod(floor(q.x), 2.0);
                vec2 r = abs(fract(q) - 0.5);
                asphalt = vec3(0.115, 0.108, 0.10) * (0.7 + 0.5 * mix(0.5, zufall(floor(q)), nah)) * mix(1.0, 0.45 + 0.55 * smoothstep(0.5, 0.38, max(r.x, r.y)), nah);
              }
              // Reifen haben die Spuren glatt und dunkel gefahren.
              float breit = (uBahn.x - uBahn.y) / uLinien.y;
              float spur = abs(abs(fract((uBahn.x - p.y) / breit) - 0.5) * breit - 0.85);
              if (art == 1) asphalt *= mix(1.0, uFahrbahn > 1.5 ? 1.18 : 0.86, smoothstep(0.55, 0.1, spur));
              // Geflickte Stellen
              asphalt *= 1.0 - 0.22 * step(0.86, zufall(floor(p * vec2(0.16, 0.45)))) * step(uFahrbahn, 0.5);
              farbe = art == 3 ? mix(vec3(0.24, 0.055, 0.04), asphalt, 0.35) : asphalt;
              if (uLinien.x > 0.5 && art == 1) {
                float abgenutzt = smoothstep(0.24, 0.5, grob * 0.5 + fein * 0.5 + 0.12);
                float mitte = (uBahn.x + uBahn.y) * 0.5;
                vec3 weiss = vec3(0.46, 0.45, 0.42), gelb = vec3(0.52, 0.32, 0.03);
                float z = uBahn.w > 0.5 ? step(2.6, abs(p.x - uBahn.z)) : 1.0;
                float m = 0.0;
                if (uLinien.x > 1.5) m = max(strich(p.y - mitte - 0.13, 0.055), strich(p.y - mitte + 0.13, 0.055));
                else m = strich(p.y - mitte, 0.06) * (uLinien.y > 2.5 ? 1.0 : step(0.55, fract(p.x / 7.0)));
                farbe = mix(farbe, uLinien.x > 1.5 ? gelb : weiss, m * z * abgenutzt);
                if (uLinien.y > 2.5) farbe = mix(farbe, weiss, max(strich(p.y - uBahn.x + breit, 0.055), strich(p.y - uBahn.y - breit, 0.055)) * step(0.6, fract(p.x / 8.0)) * z * abgenutzt);
                farbe = mix(farbe, weiss, max(strich(p.y - uBahn.x + 0.28, 0.05), strich(p.y - uBahn.y - 0.28, 0.05)) * z * abgenutzt * 0.8);
                if (uBahn.w > 0.5) {
                  float l = p.y * 1.05;
                  float kante = fwidth(l);
                  float s = mix(smoothstep(0.25 - kante, 0.25 + kante, abs(fract(l) - 0.5)), 0.5, smoothstep(0.3, 0.8, kante));
                  farbe = mix(farbe, weiss, s * smoothstep(2.05, 2.0, abs(p.x - uBahn.z)) * abgenutzt);
                  // Haltelinien
                  float links = step(p.y, mitte);
                  farbe = mix(farbe, weiss, strich(p.x - uBahn.z - (links > 0.5 ? uLinien.z : -uLinien.z) * 3.6, 0.16) * abgenutzt);
                }
              }
              if (art == 3) farbe = mix(farbe, vec3(0.46), strich(p.y - uBahn.y + 0.35, 0.05));
            } else if (art == 2) {
              vec2 q = p * vec2(4.2, 5.4);
              farbe = vec3(0.12, 0.115, 0.108) * (0.7 + 0.5 * mix(0.5, zufall(floor(q)), nah));
              float mitte = mod(uBahn.y - p.y, 3.2) - 1.6;
              float schiene = strich(abs(mitte) - 0.72, 0.045);
              farbe = mix(farbe, vec3(0.30, 0.31, 0.33), schiene);
              farbe *= 1.0 - 0.6 * strich(abs(mitte) - 0.64, 0.03);
            } else if (art == 4) farbe = mix(vec3(0.026, 0.055, 0.014), vec3(0.07, 0.10, 0.026), rauschen(p * 0.6) * 0.5 + fein * 0.5) * uWiese;
            else {
              vec2 q = art == 6 ? vec2(p.x / 1.6, vOrt.y / 0.55) : vec2(p.x / 1.1, 0.5);
              q.x += 0.5 * mod(floor(q.y), 2.0);
              vec2 r = min(fract(q), 1.0 - fract(q)) * vec2(1.6, 0.55);
              farbe = (art == 6 ? uMauerton : vec3(0.27, 0.265, 0.25)) * (0.75 + 0.35 * zufall(floor(q)) + 0.2 * grob) * mix(1.0, smoothstep(0.0, 0.03, art == 6 ? min(r.x, r.y) : r.x) * 0.5 + 0.5, nah);
              if (art == 6) farbe *= mix(vec3(0.35, 0.42, 0.30), vec3(1.0), smoothstep(0.2, 1.3, vOrt.y + grob * 0.5));
            }
            farbe *= 1.0 - 0.45 * uNass;
            farbe = mix(farbe, vec3(0.40, 0.44, 0.50), uEis * smoothstep(0.42, 0.75, fein * 0.6 + rauschen(p * 3.0) * 0.4) * 0.6);
            float spuren = 0.0;
            if (art == 1) { float breit = (uBahn.x - uBahn.y) / uLinien.y; spuren = smoothstep(0.6, 0.15, abs(abs(fract((uBahn.x - p.y) / breit) - 0.5) * breit - 0.85)); }
            if (art == 0) spuren = 0.45 * smoothstep(0.45, 0.7, gestein(p * vec2(0.5, 2.2)));
            float liegt = eben ? smoothstep(1.0 - uSchnee, 1.18 - uSchnee, grob * 0.5 + 0.42) * (1.0 - 0.75 * spuren) : 0.0;
            farbe = mix(farbe, vec3(0.62, 0.66, 0.72), liegt);
            if (eben) setzeSchatten(vOrt);
            vec3 huckel = vec3(gestein((p + vec2(0.02, 0.0)) * 9.0) - gestein(p * 9.0), 0.0, gestein((p + vec2(0.0, 0.02)) * 9.0) - gestein(p * 9.0)) * 50.0;
            vec3 m = normalize(n - (eben ? huckel * mix(0.06, 0.022, uNass) * nah : vec3(0.0)));
            vec3 licht = beleuchte(farbe, m, blick, uNass * 0.2);
            licht += farbe * laternenlicht(vOrt) * uNacht * gKontakt;
            if (eben) {
              float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(-blick, m), 0.0), 5.0);
              float naesse = uNass * (1.0 - liegt) * (art == 4 ? 0.1 : 1.0);
              if (uSpiegelda > 0.5 && naesse > 0.02) {
                // Lichter verschwimmen auf nassem Boden zu langen Streifen.
                vec4 ziel = uSpiegelung * vec4(vOrt, 1.0);
                vec2 stelle = ziel.xy / ziel.w;
                vec3 schein = vec3(0.0);
                for (int i = 0; i < 5; i++) {
                  float k = float(i) - 2.0 + (zufall(p * 40.0) - 0.5);
                  schein += min(texture2D(uSpiegel, clamp(stelle + vec2(0.004 * sin(k * 5.0), k * 0.024) + huckel.xz * 0.004 * nah, 0.002, 0.998)).rgb, vec3(3.0));
                }
                licht += schein / 5.0 * (0.06 + 0.8 * fresnel) * naesse;
              } else {
                vec3 r = reflect(blick, m);
                licht += himmelsfarbe(vec3(r.x, abs(r.y), r.z)) * fresnel * naesse * 0.8;
                licht += laternenlicht(vOrt + r * 6.0) * uNacht * naesse * (0.02 + 0.4 * fresnel);
              }
              if (art != 4) licht = mitPfuetzen(licht, p, vOrt, blick, rauschen(p * 0.62 + 3.0) * 0.68 + rauschen(p * 1.9) * 0.24 + fein * 0.08 + (art == 1 ? 0.1 : 0.02), smoothstep(60.0, 34.0, weite) * (1.0 - liegt));
            }
            gl_FragColor = vec4(licht, 1.0);
          }`,
      }),
    );
    this.netz.frustumCulled = false;
  }

  /** Baut die Straße neu. `lage` ist die Mitte und die Richtung. */
  setze(plan: Plattenplan, lage: { x: number; z: number; dreh: number; y: number }) {
    const { streifen, anfang, ende } = plan;
    const [orte, normalen, sorte]: number[][] = [[], [], []];
    const flaeche = (a: number[], b: number[], c: number[], d: number[], n: number[], art: number) => {
      for (const p of [a, b, c, a, c, d]) { orte.push(...p); normalen.push(...n); sorte.push(art); }
    };
    streifen.forEach(({ von, bis, hoch, art }, i) => {
      flaeche([anfang, hoch, von], [ende, hoch, von], [ende, hoch, bis], [anfang, hoch, bis], [0, 1, 0], arten[art]);
      const danach = streifen[i + 1];
      const unten = danach ? danach.hoch : plan.mauer ? hoch - plan.mauer : 0;
      if (unten === hoch) return;
      const [oben, tief] = [Math.max(hoch, unten), Math.min(hoch, unten)];
      flaeche([anfang, tief, bis], [ende, tief, bis], [ende, oben, bis], [anfang, oben, bis], [0, 0, hoch > unten ? -1 : 1], danach || !plan.mauer ? arten.kante : arten.mauer);
      // Bordstein als heller Streifen oben auf der Kante
      const innen = hoch > unten ? bis + 0.16 : bis - 0.16;
      flaeche([anfang, oben + 0.004, bis], [ende, oben + 0.004, bis], [ende, oben + 0.004, innen], [anfang, oben + 0.004, innen], [0, 1, 0], arten.kante);
    });
    this.netz.geometry.dispose();
    const g = (this.netz.geometry = new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(orte), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(normalen), 3));
    g.setAttribute("aArt", new THREE.BufferAttribute(new Float32Array(sorte), 1));
    this.netz.position.set(lage.x, lage.y, lage.z);
    this.netz.rotation.y = lage.dreh;
    this.netz.updateMatrixWorld();
    const u = this.netz.material.uniforms;
    u.uBelag.value = belaege[plan.belag];
    u.uFahrbahn.value = fahrbahnen[plan.fahrbahn];
    u.uTon.value.setRGB(...plan.ton);
    u.uZweitton.value.setRGB(...plan.zweitton);
    u.uMauerton.value.setRGB(...plan.mauerton);
    const bahn = streifen.find((s) => s.art === "fahrbahn");
    u.uBahn.value.set(bahn?.von ?? 0, bahn?.bis ?? -1, plan.zebra ?? 0, plan.zebra === null ? 0 : 1);
    u.uLinien.value.set(plan.linien === "keine" ? 0 : plan.linien === "weiss" ? 1 : 2, plan.spuren, 1);
  }
}
