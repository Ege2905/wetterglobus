import * as THREE from "three";
import { himmel } from "./glsl.ts";
import { beleuchtung, faerbe, matt, zufallsfolge, type Gemeinsam } from "./material.ts";

/** Mitte und halbe Größe des Solarfelds. Dort ist der Boden eben. */
export const SOLARFELD = { x: 420, z: -250, breite: 270, tiefe: 235 };

const glatt = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Sanfte Hügel, in der Ferne höher. */
export function bodenhoehe(x: number, z: number): number {
  const feld = Math.max(
    Math.abs(x - SOLARFELD.x) - SOLARFELD.breite,
    Math.abs(z - SOLARFELD.z) - SOLARFELD.tiefe,
  );
  const eben = Math.min(glatt(10, 260, feld), glatt(40, 320, Math.hypot(x, z)));
  const wellen =
    Math.sin(x * 0.0041 + 1.3) * Math.cos(z * 0.0037) * 16 +
    Math.sin(x * 0.0093 + z * 0.0061) * 7 +
    Math.sin(x * 0.0017 - z * 0.0023 + 2) * 20;
  const fern = glatt(1700, 5200, Math.hypot(x, z));
  const berge = (Math.sin(x * 0.0016 + 0.6) * 0.5 + 0.5 + Math.sin(x * 0.0043 + z * 0.001) * 0.25) * 230 * fern;
  return (wellen + 8) * eben + berge - 0.2;
}

export function baueGelaende(gemeinsam: Gemeinsam): THREE.Object3D {
  const gruppe = new THREE.Group();
  const form = new THREE.PlaneGeometry(14000, 14000, 220, 220).rotateX(-Math.PI / 2);
  const ort = form.getAttribute("position");
  for (let i = 0; i < ort.count; i++) {
    // In der Mitte liegen die Punkte dichter, dort ist die Kamera.
    const ziehe = (v: number) => Math.sign(v) * (Math.abs(v) / 7000) ** 1.9 * 7000;
    const [x, z] = [ziehe(ort.getX(i)), ziehe(ort.getZ(i))];
    ort.setXYZ(i, x, bodenhoehe(x, z), z);
  }
  form.computeVertexNormals();

  const boden = new THREE.Mesh(
    form,
    new THREE.ShaderMaterial({
      uniforms: gemeinsam,
      vertexShader: /* glsl */ `
        varying vec3 vOrt, vNormale;
        void main() {
          vOrt = position;
          vNormale = normal;
          gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vOrt, vNormale;
        ${himmel}
        ${beleuchtung}
        uniform float uSchnee;
        void main() {
          vec2 p = vOrt.xz;
          float weite = length(vOrt - cameraPosition);
          // Äcker: ein verzerrtes Raster, jede Parzelle mit eigener Farbe und Richtung der Furchen.
          vec2 q = mat2(0.94, 0.34, -0.34, 0.94) * p + (rauschen(p * 0.004) - 0.5) * 60.0;
          vec2 masse = vec2(210.0, 130.0);
          q.x += 90.0 * step(0.5, fract(floor(q.y / masse.y) * 0.5));
          vec2 zelle = floor(q / masse);
          vec2 innen = abs(fract(q / masse) - 0.5) * masse;
          float art = zufall(zelle + 3.7);
          vec3 farbe = mix(vec3(0.030, 0.062, 0.018), vec3(0.078, 0.092, 0.026), smoothstep(0.35, 0.6, art));
          farbe = mix(farbe, vec3(0.070, 0.048, 0.030), step(0.80, art));
          float quer = zufall(zelle) > 0.5 ? q.x : q.y;
          float nah = exp(-weite * 0.0035);
          farbe *= 1.0 + nah * 0.28 * sin(quer * 1.6);
          farbe *= 0.72 + 0.56 * rauschen(p * 0.045);
          farbe *= 1.0 - nah * 0.35 * rauschen(p * 0.9);
          float weg = smoothstep(2.6, 1.2, min(masse.x * 0.5 - innen.x, masse.y * 0.5 - innen.y));
          farbe = mix(farbe, vec3(0.028, 0.050, 0.020), weg);
          vec3 n = normalize(vNormale);
          n = normalize(n + vec3(rauschen(p * 0.35) - 0.5, 0.0, rauschen(p.yx * 0.35 + 9.0) - 0.5) * 0.5 * nah);
          float liegt = smoothstep(1.0 - uSchnee, 1.25 - uSchnee, rauschen(p * 0.02) * 0.6 + rauschen(p * 0.13) * 0.4 + 0.12);
          farbe = mix(farbe, vec3(0.62, 0.66, 0.72), liegt * smoothstep(0.55, 0.85, n.y));
          vec3 blick = normalize(vOrt - cameraPosition);
          // Wolkenschatten wandern über das Land.
          float fleck = smoothstep(0.35, 0.65, rauschen(p * 0.0042 + uZeit * 0.018));
          vec3 licht = beleuchte(farbe, n, blick, 0.0);
          gl_FragColor = vec4(licht * mix(1.0, 0.55, fleck * uDecke), 1.0);
        }`,
    }),
  );
  boden.frustumCulled = false;
  gruppe.add(boden, baueBaeume(gemeinsam));
  return gruppe;
}

/** Eine unregelmäßige Kugel, die von Weitem wie eine Baumkrone wirkt. */
function baumkrone(): THREE.BufferGeometry {
  const form = new THREE.IcosahedronGeometry(1, 3);
  const ort = form.getAttribute("position");
  for (let i = 0; i < ort.count; i++) {
    const [x, y, z] = [ort.getX(i), ort.getY(i), ort.getZ(i)];
    const beule = 1 + 0.17 * Math.sin(x * 5 + y * 3) * Math.cos(z * 6 - y * 2) + 0.09 * Math.sin(x * 13 + z * 11 + y * 9);
    const unten = y < 0 ? 0.75 : 1;
    ort.setXYZ(i, x * beule * unten, y * beule, z * beule * unten);
  }
  form.computeVertexNormals();
  return form;
}

/** Baumgruppen und Hecken, damit man die Größe des Windrads sieht. */
function baueBaeume(gemeinsam: Gemeinsam): THREE.Object3D {
  const zufall = zufallsfolge(7);
  const form = faerbe(baumkrone(), (_x, y) => {
    const h = 0.55 + y * 0.35;
    return [0.036 * h, 0.062 * h, 0.022 * h];
  });
  const stellen: [number, number, number][] = [];
  for (let gruppe = 0; gruppe < 90; gruppe++) {
    const winkel = zufall() * Math.PI * 2;
    const weit = 130 + zufall() ** 1.5 * 2300;
    const [mx, mz] = [Math.cos(winkel) * weit, Math.sin(winkel) * weit];
    const lang = 20 + zufall() * 110;
    const dreh = zufall() < 0.5 ? 0.35 : 0.35 + Math.PI / 2;
    for (let i = 0; i < 22; i++) {
      const s = (zufall() - 0.5) * lang;
      const x = mx + Math.cos(dreh) * s + (zufall() - 0.5) * 12;
      const z = mz + Math.sin(dreh) * s + (zufall() - 0.5) * 12;
      const imFeld = Math.abs(x - SOLARFELD.x) < SOLARFELD.breite + 25 && Math.abs(z - SOLARFELD.z) < SOLARFELD.tiefe + 25;
      const imWeg = x > -90 && x < 520 && z > -30 && z < 320; // Hier fliegt die Kamera tief.
      if (!imFeld && !imWeg) stellen.push([x, z, 3 + zufall() ** 2 * 6]);
    }
  }
  const baeume = new THREE.InstancedMesh(form, matt(gemeinsam), stellen.length);
  const hilfe = new THREE.Object3D();
  stellen.forEach(([x, z, hoehe], i) => {
    hilfe.position.set(x, bodenhoehe(x, z) + hoehe * 0.75, z);
    hilfe.scale.set(hoehe * 0.75, hoehe, hoehe * 0.75);
    hilfe.rotation.y = x;
    hilfe.updateMatrix();
    baeume.setMatrixAt(i, hilfe.matrix);
  });
  baeume.frustumCulled = false;
  return baeume;
}
