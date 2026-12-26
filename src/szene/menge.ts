import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { himmel } from "./glsl.ts";
import { beleuchtung, zufallsfolge, type Gemeinsam } from "./material.ts";
import type { Boden } from "./tal.ts";

type Punkt = [x: number, z: number];
/** Wege über die Kreuzung: Anfang, Ende, halbe Breite und Anteil an allen Leuten. Die Enden liegen außerhalb des Bildes. */
const wege: { von: Punkt; nach: Punkt; halb: number; anteil: number }[] = [
  { von: [-1, 9], nach: [-6, -140], halb: 6, anteil: 0.36 },
  { von: [-46, -1], nach: [46, -57], halb: 4, anteil: 0.22 },
  { von: [46, -3], nach: [-46, -53], halb: 4, anteil: 0.18 },
  { von: [-50, -56.5], nach: [50, -56.5], halb: 2.4, anteil: 0.18 },
  { von: [-48, -9], nach: [48, -11], halb: 2, anteil: 0.06 },
];

/** Körperteile. Der Shader bewegt sie verschieden und färbt sie je Person. */
const teile = { jacke: 0, beinLinks: 1, beinRechts: 2, armLinks: 3, armRechts: 4, haut: 5, haar: 6, mantel: 7, tasche: 8, schirm: 9, schuhLinks: 10, schuhRechts: 11 } as const;

/** Eine einfache Figur, 1,72 Meter groß. Sie läuft in Richtung +z. */
function figur(): THREE.BufferGeometry {
  const formen: THREE.BufferGeometry[] = [];
  const dazu = (g: THREE.BufferGeometry, teil: number) => {
    const form = g.index ? g.toNonIndexed() : g;
    form.deleteAttribute("uv");
    form.setAttribute("aTeil", new THREE.BufferAttribute(new Float32Array(form.getAttribute("position").count).fill(teil), 1));
    formen.push(form);
  };
  const drehkoerper = (punkte: [number, number][], ecken = 12) => new THREE.LatheGeometry(punkte.map(([r, y]) => new THREE.Vector2(r, y)), ecken);
  dazu(drehkoerper([[0.15, 0.8], [0.175, 0.9], [0.165, 1.05], [0.205, 1.28], [0.19, 1.4], [0.075, 1.47], [0.06, 1.54]]).scale(1.05, 1, 0.66), teile.jacke);
  dazu(drehkoerper([[0.25, 0.5], [0.21, 0.75], [0.18, 1]]).scale(1.02, 1, 0.75), teile.mantel);
  for (const [s, bein, schuh, arm] of [[-1, teile.beinLinks, teile.schuhLinks, teile.armLinks], [1, teile.beinRechts, teile.schuhRechts, teile.armRechts]]) {
    dazu(new THREE.CylinderGeometry(0.088, 0.058, 0.84, 8).translate(s * 0.095, 0.47, 0), bein);
    dazu(new THREE.BoxGeometry(0.095, 0.08, 0.25).translate(s * 0.095, 0.04, 0.045), schuh);
    dazu(new THREE.CylinderGeometry(0.058, 0.042, 0.6, 7).rotateZ(s * 0.1).translate(s * 0.245, 1.1, 0), arm);
  }
  dazu(new THREE.SphereGeometry(0.1, 12, 9).scale(0.92, 1.25, 1).translate(0, 1.62, 0.01), teile.haut);
  dazu(new THREE.SphereGeometry(0.112, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62).scale(0.98, 1.2, 1.05).rotateX(-0.42).translate(0, 1.635, -0.008), teile.haar);
  dazu(new THREE.BoxGeometry(0.28, 0.4, 0.15).translate(0, 1.18, -0.2), teile.tasche);
  dazu(drehkoerper([[0.56, 1.86], [0.48, 1.97], [0.3, 2.07], [0, 2.12]], 8), teile.schirm);
  dazu(new THREE.CylinderGeometry(0.009, 0.009, 1, 5).translate(0.02, 1.62, 0.12), teile.schirm);
  return mergeGeometries(formen);
}

/** Die Menschen auf der Shibuya-Kreuzung. Jeder geht seinen Weg auf und ab, alles rechnet die Grafikkarte. */
export function baueMenge(gemeinsam: Gemeinsam, boden: Boden, handy: boolean): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  const anzahl = handy ? 170 : 340;
  const zufall = zufallsfolge(815);
  const form = new THREE.InstancedBufferGeometry();
  const vorlage = figur();
  for (const name of ["position", "normal", "aTeil"]) form.setAttribute(name, vorlage.getAttribute(name));
  form.instanceCount = anzahl;
  const [weg, gang, jacke, hose, art] = [4, 3, 3, 3, 4].map((n) => new Float32Array(anzahl * n));
  // Im Winter tragen viele Schwarz, Grau und Beige, wenige etwas Buntes.
  const jacken = [[0.02, 0.021, 0.026], [0.035, 0.04, 0.06], [0.12, 0.12, 0.125], [0.3, 0.23, 0.15], [0.45, 0.42, 0.37], [0.05, 0.075, 0.13], [0.33, 0.045, 0.04], [0.08, 0.13, 0.08], [0.42, 0.24, 0.05]];
  const hosen = [[0.018, 0.018, 0.022], [0.03, 0.045, 0.085], [0.06, 0.06, 0.065], [0.17, 0.14, 0.1]];
  for (let i = 0; i < anzahl; i++) {
    let los = zufall();
    const w = wege.find(({ anteil }) => (los -= anteil) < 0) ?? wege[0];
    const [dx, dz] = [w.nach[0] - w.von[0], w.nach[1] - w.von[1]];
    const lang = Math.hypot(dx, dz);
    let quer = (zufall() * 2 - 1) * w.halb;
    // Niemand läuft durch die Kamera.
    if (w === wege[0] && Math.abs(quer) < 2.2) quer = Math.sign(quer || 1) * (2.2 + zufall() * 3.4);
    const [ox, oz] = [(-dz / lang) * quer, (dx / lang) * quer];
    const hin = [w.von[0] + ox, w.von[1] + oz], her = [w.nach[0] + ox, w.nach[1] + oz];
    weg.set(zufall() < 0.5 ? [...hin, ...her] : [...her, ...hin], i * 4);
    gang.set([zufall(), 1.05 + zufall() * 0.5, lang], i * 3);
    jacke.set(jacken[Math.floor(zufall() ** 1.5 * jacken.length)], i * 3);
    hose.set(hosen[Math.floor(zufall() * hosen.length)], i * 3);
    art.set([0.9 + zufall() * 0.15, zufall(), zufall(), zufall()], i * 4);
  }
  const dazu = (name: string, werte: Float32Array, n: number) => form.setAttribute(name, new THREE.InstancedBufferAttribute(werte, n));
  dazu("aWeg", weg, 4);
  dazu("aGang", gang, 3);
  dazu("aJacke", jacke, 3);
  dazu("aHose", hose, 3);
  dazu("aArt", art, 4);
  const netz = new THREE.Mesh(
    form,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { ...gemeinsam, uFallzeit: boden.uFallzeit, uSchirme: { value: 0 } },
      vertexShader: /* glsl */ `
        attribute float aTeil;
        attribute vec4 aWeg, aArt;
        attribute vec3 aGang, aJacke, aHose;
        uniform float uFallzeit, uSchirme;
        varying vec3 vOrt, vNormale, vFarbe;
        vec3 kippe(vec3 p, float hoehe, float w) {
          p.y -= hoehe;
          p.yz = vec2(p.y * cos(w) - p.z * sin(w), p.y * sin(w) + p.z * cos(w));
          p.y += hoehe;
          return p;
        }
        void main() {
          int teil = int(aTeil + 0.5);
          float meter = aGang.x * aGang.z + uFallzeit * aGang.y;
          float schritt = sin(meter * 4.3);
          vec3 p = position, n = normal;
          bool links = teil == 1 || teil == 3 || teil == 10;
          float w = schritt * (links ? 1.0 : -1.0);
          bool mitSchirm = aArt.w < uSchirme * 0.85;
          if (teil == 1 || teil == 2 || teil == 10 || teil == 11) p = kippe(p, 0.88, w * 0.42);
          if (teil == 3 || teil == 4) p = kippe(p, 1.38, mitSchirm && teil == 4 ? -0.9 : -w * 0.36);
          vec3 leer = vec3(0.0, 1.0, 0.0);
          if (teil == 7 && aArt.y > 0.45) p = leer;
          if (teil == 8 && aArt.z > 0.3) p = leer;
          if (teil == 9 && !mitSchirm) p = leer;
          vFarbe = aJacke;
          if (teil == 1 || teil == 2) vFarbe = aHose;
          if (teil == 5) vFarbe = vec3(0.52, 0.34, 0.24);
          if (teil == 6) vFarbe = aArt.z > 0.88 ? vec3(0.20, 0.10, 0.04) : vec3(0.012, 0.010, 0.010);
          if (teil == 8) vFarbe = aHose.zyx * 1.4;
          if (teil == 9) vFarbe = aArt.y < 0.55 ? vec3(0.50, 0.53, 0.56) : aArt.y < 0.8 ? vec3(0.02, 0.02, 0.03) : aJacke * 1.3 + 0.03;
          if (teil >= 10) vFarbe = aArt.y > 0.7 ? vec3(0.42) : vec3(0.02);
          p.y += abs(schritt) * -0.025;
          p *= aArt.x;
          vec2 d = normalize(aWeg.zw - aWeg.xy);
          mat2 dreh = mat2(d.y, -d.x, d.x, d.y);
          p.xz = dreh * p.xz;
          n.xz = dreh * n.xz;
          p.xz += aWeg.xy + d * mod(meter, aGang.z);
          vOrt = p;
          vNormale = n;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vOrt, vNormale, vFarbe;
        uniform float uSchnee, uNacht;
        ${himmel}
        ${beleuchtung}
        void main() {
          vec3 blick = normalize(vOrt - cameraPosition);
          vec3 n = normalize(vNormale) * (gl_FrontFacing ? 1.0 : -1.0);
          // Buntes Licht der Tafeln, am stärksten von vorne und von oben.
          vec3 bunt = mix(vec3(1.0, 0.5, 0.75), vec3(0.5, 0.7, 1.0), n.x * 0.5 + 0.5) * (0.3 + 0.7 * max(max(abs(n.x), n.y), -n.z * 0.8));
          vec3 farbe = mix(vFarbe, vec3(0.6, 0.64, 0.7), uSchnee * smoothstep(0.55, 0.9, n.y) * 0.8);
          gl_FragColor = vec4(beleuchte(farbe, n, blick, 0.0) + (farbe + 0.012) * bunt * mix(0.25, 0.75, uNacht), 1.0);
        }`,
    }),
  );
  netz.frustumCulled = false;
  netz.visible = false;
  return netz;
}
