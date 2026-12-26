import * as THREE from "three";
import { himmel } from "./glsl.ts";

export type Gemeinsam = Record<
  "uSonne" | "uZeit" | "uDecke" | "uRauschen" | "uNacht",
  THREE.IUniform
>;

/** Licht für alles aus mattem Material: Sonne, Himmel von oben, etwas Gegenlicht am Rand. */
export const beleuchtung = /* glsl */ `
vec3 beleuchte(vec3 farbe, vec3 n, vec3 blick, float glanz) {
  vec3 sonne = sonnenlicht();
  float schatten = mix(1.0, 0.45, uDecke); // Unter vielen Wolken kommt weniger direktes Licht an.
  float direkt = max(dot(n, uSonne), 0.0) * schatten;
  vec3 oben = himmelsfarbe(normalize(vec3(n.x * 0.4, 0.9, n.z * 0.4)));
  vec3 seite = himmelsfarbe(normalize(vec3(n.x, 0.12, n.z)));
  vec3 umgebung = mix(seite * 0.75, oben, n.y * 0.5 + 0.5);
  float rand = pow(1.0 - max(dot(n, -blick), 0.0), 3.0) * pow(max(dot(blick, uSonne), 0.0), 3.0);
  vec3 spiegel = reflect(blick, n);
  float punkt = pow(max(dot(spiegel, uSonne), 0.0), 40.0);
  return farbe * (sonne * direkt * 0.55 + umgebung * 0.85) + sonne * (rand * 0.35 + punkt * 0.25) * glanz * schatten;
}
`;

/** Mattes Material mit Farbe je Ecke und je Exemplar. */
export function matt(gemeinsam: Gemeinsam, glanz = 0): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...gemeinsam, uGlanz: { value: glanz } },
    vertexColors: true,
    vertexShader: /* glsl */ `
      varying vec3 vOrt, vNormale, vFarbe;
      void main() {
        mat4 m = modelMatrix;
        #ifdef USE_INSTANCING
          m = m * instanceMatrix;
        #endif
        vFarbe = color.rgb;
        #ifdef USE_INSTANCING_COLOR
          vFarbe *= instanceColor;
        #endif
        vec4 ort = m * vec4(position, 1.0);
        vOrt = ort.xyz;
        vNormale = mat3(m) * normal;
        gl_Position = projectionMatrix * viewMatrix * ort;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vOrt, vNormale, vFarbe;
      uniform float uGlanz;
      ${himmel}
      ${beleuchtung}
      void main() {
        vec3 n = normalize(vNormale) * (gl_FrontFacing ? 1.0 : -1.0);
        gl_FragColor = vec4(beleuchte(vFarbe, n, normalize(vOrt - cameraPosition), uGlanz), 1.0);
      }`,
  });
}

/** Gibt einer Form eine Farbe je Ecke. */
export function faerbe<T extends THREE.BufferGeometry>(form: T, farbe: (x: number, y: number, z: number) => [number, number, number]): T {
  const ort = form.getAttribute("position");
  const farben = new Float32Array(ort.count * 3);
  for (let i = 0; i < ort.count; i++) farben.set(farbe(ort.getX(i), ort.getY(i), ort.getZ(i)), i * 3);
  form.setAttribute("color", new THREE.BufferAttribute(farben, 3));
  return form;
}

/** Fester Zufall: Die Landschaft sieht bei jedem Besuch gleich aus. */
export function zufallsfolge(start: number): () => number {
  let a = start;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
