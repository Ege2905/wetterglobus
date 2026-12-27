import * as THREE from "three";
import { himmel } from "../glsl.ts";
import { beleuchtung, type Gemeinsam } from "../material.ts";
import { laternen, type Lebenslicht } from "./licht.ts";
import { stoffe } from "./fahrzeuge.ts";

/** `aOrt` ist x, y, z und Drehung. `aStand` ist Bremse, Neigung nach vorn, Neigung zur Seite und Zufall. */
export const dingbewegung = /* glsl */ `
attribute vec3 aFarbe, aTeil;
attribute vec4 aOrt, aStand;
uniform float uFallzeit;
void stelle(inout vec3 p, inout vec3 n) {
  if (aTeil.x > ${stoffe.tuch - 0.5} && aTeil.x < ${stoffe.tuch + 0.5} && aTeil.z > 0.5) {
    // Fahnen, Segel und Markisen bewegen sich im Wind.
    float z = uFallzeit * 3.2 + p.x * 1.7 + p.y * 1.1 + aStand.w * 20.0 + aOrt.x;
    p += n * sin(z) * 0.07 * aTeil.z;
  }
  float a = aStand.y, b = aStand.z;
  p.yz = vec2(p.y * cos(a) + p.z * sin(a), p.z * cos(a) - p.y * sin(a));
  p.xy = vec2(p.x * cos(b) - p.y * sin(b), p.y * cos(b) + p.x * sin(b));
  float c = cos(aOrt.w), s = sin(aOrt.w);
  p.xz = vec2(p.x * c + p.z * s, p.z * c - p.x * s);
  n.xz = vec2(n.x * c + n.z * s, n.z * c - n.x * s);
  p += aOrt.xyz;
}
`;

/** Ein Material für Autos, Boote, Laternen, Stände und Bäume in Kübeln. */
export function dingstoff(gemeinsam: Gemeinsam, licht: Lebenslicht): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...gemeinsam, ...licht },
    vertexShader: /* glsl */ `
      ${dingbewegung}
      attribute vec3 aLack, aLack2;
      varying vec3 vOrt, vNormale, vFarbe, vStelle;
      varying vec3 vArt;
      void main() {
        vec3 p = position, n = normal;
        stelle(p, n);
        int stoff = int(aTeil.x + 0.5);
        vFarbe = stoff == ${stoffe.lack} ? aFarbe * aLack : stoff == ${stoffe.lack2} ? aFarbe * aLack2 : aFarbe;
        vStelle = position;
        vArt = vec3(aTeil.x, aStand.x, aStand.w);
        vOrt = p;
        vNormale = n;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vOrt, vNormale, vFarbe, vStelle;
      varying vec3 vArt;
      uniform float uSchnee, uNacht, uSchein, uNass, uFallzeit;
      ${himmel}
      ${beleuchtung}
      ${laternen}
      void main() {
        int stoff = int(vArt.x + 0.5);
        vec3 blick = normalize(vOrt - cameraPosition);
        float weite = distance(vOrt, cameraPosition);
        vec3 n = normalize(vNormale) * (gl_FrontFacing ? 1.0 : -1.0);
        float dunkel = max(uNacht, uGrau * 0.45);
        if (stoff == ${stoffe.neon}) { gl_FragColor = vec4(vFarbe * mix(0.7, 0.85, uNacht), 1.0); return; }
        if (stoff == ${stoffe.gischt}) {
          float g = rauschen(vStelle.xz * 2.2 + vec2(0.0, uFallzeit * 2.0)) * 0.6 + rauschen(vStelle.xz * 7.0 + uFallzeit) * 0.4;
          if (g < vFarbe.r) discard;
          gl_FragColor = vec4(beleuchte(vec3(0.62, 0.68, 0.72), vec3(0.0, 1.0, 0.0), blick, 0.0), 1.0);
          return;
        }
        vec3 r = reflect(blick, n);
        float fresnel = pow(1.0 - max(dot(-blick, n), 0.0), 5.0);
        // Was sich spiegelt: oben der Himmel, unten die dunkle Straße.
        vec3 bild = mix(himmelsfarbe(vec3(r.x, abs(r.y) * 0.4 + 0.02, r.z)) * 0.22, himmelsfarbe(vec3(r.x, max(r.y, 0.0), r.z)), smoothstep(-0.06, 0.05, r.y));
        bild += laternenlicht(vOrt + r * 4.0) * uNacht * 0.5;
        float sonne = max(dot(r, uSonne), 0.0) * step(0.0, uSonne.y);
        vec3 farbe = vFarbe, zusatz = vec3(0.0);
        float glanz = 0.0;
        if (stoff == ${stoffe.lack} || stoff == ${stoffe.lack2}) {
          glanz = 1.0;
          zusatz = bild * (0.05 + 0.75 * fresnel) + sonnenlicht() * (pow(sonne, 500.0) * 3.0 + pow(sonne, 24.0) * 0.05) * (1.0 - uDecke * 0.7);
        } else if (stoff == ${stoffe.glas} || stoff == ${stoffe.fenster}) {
          zusatz = bild * (0.16 + 0.8 * fresnel) + sonnenlicht() * pow(sonne, 700.0) * 4.0 * (1.0 - uDecke * 0.7);
          if (stoff == ${stoffe.fenster}) {
            // Im Bus brennt nachts Licht, davor sieht man Köpfe.
            float kopf = smoothstep(0.17, 0.13, length(vec2(fract(vStelle.z * 1.25 + vArt.z) - 0.5, (fract(vStelle.y * 0.62) - 0.12) * 1.3) * vec2(0.8, 1.0))) * step(0.45, zufall(vec2(floor(vStelle.z * 1.25 + vArt.z), vArt.z)));
            zusatz += vec3(0.95, 0.82, 0.58) * (0.5 * dunkel) * (1.0 - 0.75 * kopf);
          }
        } else if (stoff == ${stoffe.metall}) {
          zusatz = bild * farbe * 0.9 + sonnenlicht() * farbe * pow(sonne, 90.0) * 1.2 * (1.0 - uDecke * 0.7);
          farbe *= 0.45;
        } else if (stoff == ${stoffe.front}) {
          zusatz = bild * 0.3 + vFarbe * (0.25 + 4.5 * dunkel) * smoothstep(-0.2, 0.6, dot(-blick, n));
          farbe *= 0.5;
        } else if (stoff == ${stoffe.rueck}) {
          zusatz = bild * 0.08 + vFarbe * (0.02 + 0.7 * dunkel + 2.4 * vArt.y);
          farbe *= 0.35;
        } else if (stoff == ${stoffe.lampe}) {
          zusatz = vFarbe * 5.0 * smoothstep(0.25, 0.7, uNacht + uGrau * 0.2);
          farbe *= 0.6;
        } else if (stoff == ${stoffe.tuch}) {
          zusatz = farbe * sonnenlicht() * 0.16 * max(-dot(n, uSonne), 0.0) * (1.0 - uDecke * 0.6);
        }
        float liegt = uSchnee * smoothstep(0.45, 0.8, n.y + (rauschen(vStelle.xz * 5.0) - 0.5) * 0.4) * (stoff >= ${stoffe.glas} && stoff <= ${stoffe.rueck} ? 0.2 : 0.9);
        farbe = mix(farbe, vec3(0.62, 0.66, 0.72), liegt);
        vec3 licht = beleuchte(farbe, n, blick, glanz * 0.4) * mix(0.62, 1.0, smoothstep(0.0, 0.7, vStelle.y)) + zusatz * (1.0 - liegt);
        licht += farbe * laternenlicht(vOrt) * uNacht * (0.5 + 0.5 * n.y);
        vec3 bunt = mix(vec3(1.0, 0.5, 0.75), vec3(0.5, 0.7, 1.0), n.x * 0.5 + 0.5) * (0.3 + 0.7 * max(abs(n.x), n.y));
        licht += (farbe + 0.02 * glanz) * bunt * uSchein * mix(0.2, 0.6, uNacht);
        gl_FragColor = vec4(licht, 1.0);
      }`,
  });
}
