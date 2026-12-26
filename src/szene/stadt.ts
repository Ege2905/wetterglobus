import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { bodenhoehe } from "./gelaende.ts";
import { himmel } from "./glsl.ts";
import { beleuchtung, faerbe, matt, zufallsfolge, type Gemeinsam } from "./material.ts";

const KRAFTWERK = { x: 830, z: -980 };
const TUERME: [number, number][] = [[0, 0], [150, -70]];

/** Kraftwerk mit Dampf, eine Stadt am Horizont und die Stromleitung dazwischen. */
export function baueStadt(gemeinsam: Gemeinsam): { objekt: THREE.Object3D; dampf: THREE.IUniform<number> } {
  const objekt = new THREE.Group();
  const dampf = { value: 0.5 };
  objekt.add(kraftwerk(gemeinsam), dampfwolken(gemeinsam, dampf), haeuser(gemeinsam), leitung(gemeinsam));
  return { objekt, dampf };
}

function kraftwerk(gemeinsam: Gemeinsam): THREE.Object3D {
  const profil = Array.from({ length: 24 }, (_, i) => {
    const h = i / 23;
    return new THREE.Vector2(27 * Math.sqrt(1 + ((h - 0.76) / 0.62) ** 2), h * 125);
  });
  const beton = (): [number, number, number] => [0.36, 0.35, 0.34];
  const teile: THREE.BufferGeometry[] = TUERME.map(([x, z]) => faerbe(new THREE.LatheGeometry(profil, 48), beton).translate(x, 0, z));
  const block = (b: number, h: number, t: number, x: number, z: number) =>
    faerbe(new THREE.BoxGeometry(b, h, t).translate(x, h / 2, z), () => [0.17, 0.18, 0.2]);
  teile.push(block(62, 88, 46, -120, -20), block(96, 34, 40, -165, 30), block(40, 52, 36, -70, 40));
  teile.push(faerbe(new THREE.CylinderGeometry(4, 6.5, 170, 24).translate(-175, 85, -40), beton));
  for (const teil of teile) teil.deleteAttribute("uv");
  const netz = new THREE.Mesh(mergeGeometries(teile.map((t) => (t.index ? t.toNonIndexed() : t))), matt(gemeinsam));
  (netz.material as THREE.ShaderMaterial).side = THREE.DoubleSide;
  netz.position.set(KRAFTWERK.x, bodenhoehe(KRAFTWERK.x, KRAFTWERK.z) - 3, KRAFTWERK.z);
  return netz;
}

/** Dampf aus weichen Scheiben, die aufsteigen, größer werden und mit dem Wind ziehen. */
function dampfwolken(gemeinsam: Gemeinsam, dampf: THREE.IUniform<number>): THREE.Object3D {
  const proTurm = 34;
  const form = new THREE.InstancedBufferGeometry();
  form.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  form.setIndex([0, 1, 2, 0, 2, 3]);
  const daten: number[] = [];
  const zufall = zufallsfolge(5);
  const boden = bodenhoehe(KRAFTWERK.x, KRAFTWERK.z) - 3;
  for (const [x, z] of TUERME)
    for (let i = 0; i < proTurm; i++) daten.push(KRAFTWERK.x + x, boden + 120, KRAFTWERK.z + z, i / proTurm + zufall() * 0.02);
  form.setAttribute("aStart", new THREE.InstancedBufferAttribute(new Float32Array(daten), 4));
  const netz = new THREE.Mesh(
    form,
    new THREE.ShaderMaterial({
      uniforms: { ...gemeinsam, uDampf: dampf },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        attribute vec4 aStart;
        uniform float uZeit, uDampf;
        varying vec2 vUv;
        varying float vAlter, vZufall;
        void main() {
          float t = fract(aStart.w + uZeit * 0.022);
          vAlter = t;
          vZufall = fract(aStart.w * 91.7);
          vUv = position.xy;
          float hoch = 210.0 * (0.35 + 0.65 * uDampf);
          vec3 mitte = aStart.xyz + vec3(-190.0 * t * t, hoch * (1.0 - pow(1.0 - t, 1.6)), 30.0 * t);
          mitte.xy += (vec2(vZufall, fract(vZufall * 13.0)) - 0.5) * 34.0 * (0.3 + t);
          float gross = (21.0 + 62.0 * t) * (0.55 + 0.45 * uDampf);
          vec4 ort = viewMatrix * vec4(mitte, 1.0);
          ort.xy += position.xy * gross;
          gl_Position = projectionMatrix * ort;
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        varying float vAlter, vZufall;
        uniform float uDampf;
        uniform sampler3D uRauschen;
        ${himmel}
        void main() {
          float d = length(vUv);
          float n = texture(uRauschen, vec3(vUv * 0.22 + vZufall, vAlter * 0.7 + vZufall)).r;
          float a = smoothstep(1.0, 0.1, d + (0.55 - n) * 1.1) * smoothstep(0.0, 0.05, vAlter) * pow(1.0 - vAlter, 1.4);
          vec3 licht = sonnenlicht() * 0.16 * (0.6 + 0.4 * vUv.y) + himmelsfarbe(vec3(0, 1, 0)) * 1.4 + himmelsfarbe(vec3(0, 0.1, -1)) * 0.35;
          gl_FragColor = vec4(licht, a * 0.42 * smoothstep(0.0, 0.25, uDampf));
        }`,
    }),
  );
  netz.frustumCulled = false;
  return netz;
}

function haeuser(gemeinsam: Gemeinsam): THREE.Object3D {
  const zufall = zufallsfolge(99);
  const anzahl = 420;
  const material = new THREE.ShaderMaterial({
    uniforms: gemeinsam,
    vertexShader: /* glsl */ `
      varying vec3 vOrt, vNormale, vLokal, vMasse;
      void main() {
        vMasse = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vLokal = (position + vec3(0.5, 0.0, 0.5)) * vMasse;
        vec4 ort = instanceMatrix * vec4(position, 1.0);
        vOrt = ort.xyz;
        vNormale = normal;
        gl_Position = projectionMatrix * viewMatrix * ort;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vOrt, vNormale, vLokal, vMasse;
      uniform float uNacht;
      ${himmel}
      ${beleuchtung}
      void main() {
        vec3 licht = beleuchte(vec3(0.085, 0.09, 0.10), vNormale, normalize(vOrt - cameraPosition), 0.0);
        if (vNormale.y < 0.5) {
          vec2 wand = vec2(abs(vNormale.x) > 0.5 ? vLokal.z : vLokal.x, vLokal.y);
          vec2 fenster = floor(wand / vec2(4.0, 4.6));
          vec2 innen = fract(wand / vec2(4.0, 4.6));
          float los = zufall(fenster + floor(vOrt.xz * 0.02) * 7.0 + vMasse.y);
          float flaeche = step(0.18, innen.x) * step(innen.x, 0.82) * step(0.25, innen.y) * step(innen.y, 0.80);
          vec3 farbe = mix(vec3(1.0, 0.52, 0.18), vec3(1.0, 0.82, 0.55), fract(los * 9.0));
          licht += farbe * flaeche * step(0.52, los) * uNacht * 2.4;
        }
        gl_FragColor = vec4(licht, 1.0);
      }`,
  });
  const netz = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), material, anzahl);
  const hilfe = new THREE.Object3D();
  for (let i = 0; i < anzahl; i++) {
    const r = zufall() ** 0.7;
    const w = zufall() * Math.PI * 2;
    const [x, z] = [330 + Math.cos(w) * r * 720, -1950 + Math.sin(w) * r * 330];
    const mitte = Math.max(0, 1 - Math.hypot((x - 380) / 260, (z + 1950) / 190));
    hilfe.position.set(x, bodenhoehe(x, z) - 4, z);
    hilfe.scale.set(16 + zufall() * 26, 12 + zufall() * 18 + mitte * zufall() * 150, 16 + zufall() * 26);
    hilfe.updateMatrix();
    netz.setMatrixAt(i, hilfe.matrix);
  }
  netz.frustumCulled = false;
  return netz;
}

/** Freileitung vom Windpark am Solarfeld vorbei zur Stadt. */
function leitung(gemeinsam: Gemeinsam): THREE.Object3D {
  const strebe: number[] = [];
  const mastlinie = (a: number[], b: number[]) => strebe.push(...a, ...b);
  const weite = (h: number) => (h < 34 ? 4.2 - (h / 34) * 2.9 : 1.3 - ((h - 34) / 16) * 0.9);
  for (let h = 0; h < 50; h += 5) {
    const [a, b] = [weite(h), weite(h + 5)];
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      mastlinie([sx * a, h, sz * a], [sx * b, h + 5, sz * b]);
      mastlinie([sx * a, h, sz * a], [-sx * b, h + 5, sz * b]);
      mastlinie([sx * a, h, sz * a], [sx * b, h + 5, -sz * b]);
    }
  }
  const arme: [number, number][] = [[33, 10], [40, 13], [47, 8]];
  for (const [h, w] of arme)
    for (const s of [1, -1]) {
      mastlinie([0, h + 2, 0], [s * w, h, 0]);
      mastlinie([0, h - 0.5, 0], [s * w, h, 0]);
    }
  const strecke: [number, number][] = [[-150, -130], [40, -330], [90, -600], [140, -870], [190, -1140], [240, -1410], [290, -1680]];
  const punkte: number[] = [];
  const enden = strecke.map(([x, z], i) => {
    const [nx, nz] = strecke[Math.min(i + 1, strecke.length - 1)];
    const [vx, vz] = strecke[Math.max(i - 1, 0)];
    const w = Math.atan2(nx - vx, nz - vz);
    const y = bodenhoehe(x, z) - 1;
    const dreh = (p: number[]) => [x + p[0] * Math.cos(w) + p[2] * Math.sin(w), y + p[1], z - p[0] * Math.sin(w) + p[2] * Math.cos(w)];
    for (let k = 0; k < strebe.length; k += 3) punkte.push(...dreh(strebe.slice(k, k + 3)));
    return arme.flatMap(([h, breit]) => [dreh([breit, h - 2, 0]), dreh([-breit, h - 2, 0])]);
  });
  for (let i = 0; i + 1 < enden.length; i++)
    enden[i].forEach((a, k) => {
      const b = enden[i + 1][k];
      const seil = (t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * 11 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
      for (let s = 0; s < 14; s++) punkte.push(...seil(s / 14), ...seil((s + 1) / 14));
    });
  const form = new THREE.BufferGeometry();
  form.setAttribute("position", new THREE.Float32BufferAttribute(punkte, 3));
  const linien = new THREE.LineSegments(
    form,
    new THREE.ShaderMaterial({
      uniforms: gemeinsam,
      transparent: true,
      vertexShader: `varying float vWeite; void main() { gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); vWeite = gl_Position.w; }`,
      fragmentShader: /* glsl */ `
        varying float vWeite;
        ${himmel}
        void main() { gl_FragColor = vec4(himmelsfarbe(vec3(0, 1, 0)) * 0.25, clamp(420.0 / vWeite, 0.12, 0.85)); }`,
    }),
  );
  linien.frustumCulled = false;
  return linien;
}
