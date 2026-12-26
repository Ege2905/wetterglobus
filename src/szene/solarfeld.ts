import * as THREE from "three";
import { SOLARFELD } from "./gelaende.ts";
import { himmel } from "./glsl.ts";
import { faerbe, matt, type Gemeinsam } from "./material.ts";

const TISCH = { breite: 25, tiefe: 4.6, abstandX: 26.5, abstandZ: 6.6 };

/** Reihen von Solarmodulen. Sie drehen sich mit der Sonne und spiegeln denselben Himmel, den man oben sieht. */
export function baueSolarfeld(gemeinsam: Gemeinsam): { objekt: THREE.Object3D; neigung: THREE.IUniform<number> } {
  const neigung = { value: 0.15 };
  const orte: THREE.Vector3[] = [];
  for (let z = -SOLARFELD.tiefe; z <= SOLARFELD.tiefe; z += TISCH.abstandZ)
    for (let x = -SOLARFELD.breite; x <= SOLARFELD.breite; x += TISCH.abstandX)
      orte.push(new THREE.Vector3(SOLARFELD.x + x, 2.5, SOLARFELD.z + z));

  const material = new THREE.ShaderMaterial({
    uniforms: { ...gemeinsam, uNeigung: neigung },
    vertexShader: /* glsl */ `
      uniform float uNeigung, uZeit;
      varying vec3 vOrt, vNormale;
      varying vec2 vPlatte;
      varying float vOben, vNummer;
      void main() {
        vec3 mitte = instanceMatrix[3].xyz;
        // Jeder Tisch steht minimal anders. Dadurch glitzert das Feld, wenn die Kamera fährt.
        float eigen = sin(mitte.x * 12.9 + mitte.z * 78.2) * 0.010;
        float w = -uNeigung + eigen;
        mat3 kippe = mat3(1, 0, 0, 0, cos(w), sin(w), 0, -sin(w), cos(w));
        vec3 ort = kippe * position + mitte;
        vOrt = ort;
        vNormale = kippe * normal;
        vOben = step(0.5, normal.y);
        vPlatte = position.xz;
        vNummer = mitte.x + mitte.z * 3.1;
        gl_Position = projectionMatrix * viewMatrix * vec4(ort, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vOrt, vNormale;
      varying vec2 vPlatte;
      varying float vOben, vNummer;
      ${himmel}
      uniform sampler3D uRauschen;
      uniform float uSchnee;
      vec3 beleuchteSchnee(vec3 n) {
        return vec3(0.62, 0.66, 0.72) * (sonnenlicht() * max(dot(n, uSonne), 0.0) * 0.55 + himmelsfarbe(vec3(0, 1, 0)) * 0.85);
      }
      // Eine Linie, die in der Ferne weich verschwindet, statt zu flimmern.
      float linie(float x, float abstand, float dicke) {
        float d = abs(fract(x / abstand - 0.5) - 0.5) * abstand;
        float w = fwidth(x);
        return smoothstep(dicke + w, dicke - w * 0.2, d) * clamp(dicke * 4.0 / w, 0.0, 1.0);
      }
      void main() {
        vec3 blick = normalize(vOrt - cameraPosition);
        vec3 n = normalize(vNormale);
        if (vOben < 0.5) {
          gl_FragColor = vec4(himmelsfarbe(vec3(0.0, 0.3, 0.0)) * 0.10, 1.0);
          return;
        }
        // Module von 1 x 2,3 m, darin Zellen von rund 16 cm.
        float rahmen = max(linie(vPlatte.x, 1.04, 0.022), linie(vPlatte.y + 1.15, 2.30, 0.026));
        float zellen = max(linie(vPlatte.x, 0.173, 0.0035), linie(vPlatte.y, 0.173, 0.0035));
        float modul = zufall(floor(vec2(vPlatte.x / 1.04, vPlatte.y / 2.3)) + vNummer);
        n = normalize(n + vec3(modul - 0.5, 0.0, fract(modul * 7.0) - 0.5) * 0.010);
        vec3 r = reflect(blick, n);
        r.y = abs(r.y);
        float schraeg = 1.0 - max(dot(-blick, n), 0.0);
        float fresnel = 0.05 + 0.95 * pow(schraeg, 5.0);
        vec3 spiegel = himmelsfarbe(r);
        // Auch die Wolken spiegeln sich.
        vec2 oben = vOrt.xz + r.xz / max(r.y, 0.06) * 300.0;
        float wolke = texture(uRauschen, vec3(oben * 0.00125 + vec2(uZeit * 0.0035, 0.0), 0.4)).r;
        wolke = smoothstep(1.02 - uDecke, 1.32 - uDecke, wolke * 1.12);
        spiegel = mix(spiegel, sonnenlicht() * 0.11 + himmelsfarbe(vec3(0, 1, 0)) * 0.9, wolke * 0.75);
        // Glas streut die Sonne etwas: scharfer Kern und breiter Schein.
        float zurSonne = max(dot(r, uSonne), 0.0);
        vec3 glanz = sonnenlicht() * (pow(zurSonne, 3000.0) * 24.0 + pow(zurSonne, 500.0) * 0.7 + pow(zurSonne, 60.0) * 0.045);
        vec3 silizium = vec3(0.005, 0.017, 0.055) + vec3(0.0, 0.003, 0.012) * modul;
        vec3 farbe = silizium * (0.6 + 2.0 * sonnenlicht() * max(dot(n, uSonne), 0.0)) + spiegel * (fresnel * 1.0 + 0.07);
        farbe += glanz * mix(1.0, 0.25, uDecke * 0.6);
        vec3 metall = himmelsfarbe(vec3(0, 1, 0)) * 0.55 + sonnenlicht() * 0.10;
        farbe = mix(farbe, farbe * 0.6 + metall * 0.10, zellen * 0.6);
        farbe = mix(farbe, metall, rahmen * 0.8);
        // Schnee rutscht nach unten, die Oberkante der Module bleibt länger frei.
        float weiss = smoothstep(1.0 - uSchnee, 1.3 - uSchnee, rauschen(vOrt.xz * 0.5) * 0.7 + vPlatte.y * 0.12 + 0.2);
        farbe = mix(farbe, beleuchteSchnee(n), weiss * 0.95);
        gl_FragColor = vec4(farbe, 1.0);
      }`,
  });
  const platten = new THREE.InstancedMesh(new THREE.BoxGeometry(TISCH.breite, 0.08, TISCH.tiefe), material, orte.length);
  const stuetze = faerbe(new THREE.BoxGeometry(0.16, 2.5, 0.16).translate(0, -1.25, 0), () => [0.35, 0.36, 0.38]);
  const stuetzen = new THREE.InstancedMesh(stuetze, matt(gemeinsam), orte.length * 3);
  const m = new THREE.Matrix4();
  orte.forEach((ort, i) => {
    platten.setMatrixAt(i, m.makeTranslation(ort.x, ort.y, ort.z));
    for (let k = 0; k < 3; k++) stuetzen.setMatrixAt(i * 3 + k, m.makeTranslation(ort.x + (k - 1) * 9, ort.y, ort.z));
  });
  platten.frustumCulled = false;
  stuetzen.frustumCulled = false;
  const objekt = new THREE.Group();
  objekt.add(platten, stuetzen);
  return { objekt, neigung };
}
