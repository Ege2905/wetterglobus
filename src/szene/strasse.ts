import * as THREE from "three";
import { himmel } from "./glsl.ts";
import { bodenschatten, type Lebenslicht } from "./leben/licht.ts";
import { beleuchtung, type Gemeinsam } from "./material.ts";
import { pfuetzen, wasserwerte, type Boden } from "./tal.ts";

/** Asphalt für Szenen mitten in der Stadt. Nass spiegelt er die Leuchtreklame, bei Eis friert er zu. */
export function baueStrasse(gemeinsam: Gemeinsam, boden: Boden, spiegel: THREE.Texture, spiegelmatrix: THREE.Matrix4, licht: Lebenslicht): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  const netz = new THREE.Mesh(
    new THREE.PlaneGeometry(700, 1400).rotateX(-Math.PI / 2).translate(0, 0, -500),
    new THREE.ShaderMaterial({
      defines: { SPIEGEL: "" },
      uniforms: { ...gemeinsam, ...boden, uSpiegel: { value: spiegel }, uSpiegelung: { value: spiegelmatrix }, uKreuzung: { value: 0 }, uSpiegelda: { value: 1 }, ...licht },
      vertexShader: `varying vec3 vOrt; void main() { vOrt = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        varying vec3 vOrt;
        uniform float uSchnee, uNass, uNacht, uKreuzung;
        ${himmel}
        ${beleuchtung}
        ${wasserwerte}
        ${pfuetzen}
        ${bodenschatten}
        // Zebrastreifen von a nach b. In der Ferne verschwimmen sie zu Grau, sonst flimmern sie.
        void ueberweg(inout float z, vec2 p, vec2 a, vec2 b, float halb) {
          vec2 d = normalize(b - a);
          float l = dot(p - a, d), q = dot(p - a, vec2(-d.y, d.x));
          float kante = fwidth(l), rand = fwidth(q);
          float streifen = smoothstep(0.25 - kante, 0.25 + kante, abs(fract(l) - 0.5));
          streifen = mix(streifen, 0.5, smoothstep(0.3, 0.8, kante));
          float drin = smoothstep(halb + rand, halb - rand, abs(q)) * step(0.0, l) * step(l, length(b - a));
          z = mix(z, streifen, drin);
        }
        void main() {
          vec2 p = vOrt.xz;
          vec3 blick = vOrt - cameraPosition;
          float weite = length(blick);
          blick /= weite;
          float nah = exp(-weite * 0.05), fein = gestein(p * 11.0), grob = gestein(p * 0.7);
          vec3 farbe = vec3(0.040, 0.041, 0.044) * (0.75 + 0.5 * mix(0.5, fein, nah) + 0.35 * grob);
          // Fahrbahnstreifen und Zebrastreifen, etwas abgefahren.
          float b = 0.01 + weite * 0.0012;
          float reihe = abs(abs(p.x + 0.4) - 3.4);
          float strich = smoothstep(0.075 + b, 0.075 - b, reihe) * step(0.5, fract(p.y / 9.0));
          float zebra = step(-9.5, p.y) * step(p.y, -6.3) * smoothstep(0.24, 0.26, abs(fract(p.x / 1.3) - 0.5)) * step(abs(p.x), 11.8);
          if (uKreuzung > 0.5) {
            strich = zebra = 0.0;
            ueberweg(zebra, p, vec2(-34.0, -10.0), vec2(34.0, -10.0), 2.6);
            ueberweg(zebra, p, vec2(-25.0, -50.0), vec2(-25.0, -8.0), 3.5);
            ueberweg(zebra, p, vec2(27.0, -50.0), vec2(27.0, -8.0), 3.5);
            ueberweg(zebra, p, vec2(30.0, -10.0), vec2(-26.0, -48.0), 4.5);
            ueberweg(zebra, p, vec2(-26.0, -12.0), vec2(30.0, -48.0), 4.5);
            ueberweg(zebra, p, vec2(-0.5, -3.0), vec2(-3.0, -53.0), 6.0);
          }
          farbe = mix(farbe, vec3(0.42, 0.41, 0.38), max(strich, zebra) * smoothstep(0.30, 0.55, grob * 0.5 + fein * 0.5 + 0.12));
          farbe *= 1.0 - 0.5 * uNass;
          farbe = mix(farbe, vec3(0.40, 0.44, 0.50), uEis * smoothstep(0.42, 0.75, fein * 0.6 + rauschen(p * 3.0) * 0.4) * 0.6);
          // Schnee, in den Fahrspuren festgefahren und grau.
          float spur = smoothstep(0.55, 0.15, abs(abs(fract((p.x + 0.4) / 3.4) - 0.5) - 0.24) * 3.4) * step(abs(p.x), 12.0);
          float liegt = smoothstep(1.0 - uSchnee, 1.18 - uSchnee, grob * 0.5 + 0.42) * (1.0 - 0.72 * spur);
          farbe = mix(farbe, vec3(0.62, 0.66, 0.72), liegt);
          vec3 huckel = vec3(gestein((p + vec2(0.02, 0.0)) * 9.0) - gestein(p * 9.0), 0.0, gestein((p + vec2(0.0, 0.02)) * 9.0) - gestein(p * 9.0)) * 50.0;
          vec3 n = normalize(vec3(0.0, 1.0, 0.0) - huckel * 0.08 * nah);
          setzeSchatten(vOrt);
          vec3 licht = beleuchte(farbe, n, blick, uNass * 0.2);
          licht *= mix(1.0, gKontakt, 0.6);
          licht += farbe * vec3(0.85, 0.62, 0.80) * mix(0.15, 0.45, uNacht) * exp(-weite * 0.006);
          // Das Licht der Tafeln verschwimmt auf rauem Asphalt zu langen Streifen.
          vec4 ziel = uSpiegelung * vec4(vOrt, 1.0);
          vec2 stelle = ziel.xy / ziel.w;
          vec3 schein = vec3(0.0);
          for (int i = 0; i < 7; i++) {
            float k = float(i) - 3.0 + (zufall(p * 40.0) - 0.5);
            schein += min(texture2D(uSpiegel, clamp(stelle + vec2(0.004 * sin(k * 5.0), k * 0.022) + huckel.xz * 0.004 * nah, 0.002, 0.998)).rgb, vec3(3.0));
          }
          float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(-blick, n), 0.0), 5.0);
          licht += schein / 7.0 * (0.05 + (0.10 + 0.75 * fresnel) * uNass) * (1.0 - liegt);
          float mulde = rauschen(p * 0.62 + 3.0) * 0.68 + rauschen(p * 1.9) * 0.24 + fein * 0.08 + 0.12;
          licht = mitPfuetzen(licht, p, vOrt, blick, mulde, smoothstep(46.0, 22.0, length(p)) * (1.0 - liegt));
          gl_FragColor = vec4(licht, 1.0);
        }`,
    }),
  );
  netz.frustumCulled = false;
  return netz;
}
