import * as THREE from "three";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";

/** Halber Blickwinkel des Fischauges in der Bildecke. */
const ECKE = THREE.MathUtils.degToRad(73);

/** Blickwinkel, den die Kamera für das Fischauge braucht. Die Linse staucht das Bild danach wieder. */
export function fischwinkel(seite: number): number {
  return THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(ECKE) / Math.hypot(seite, 1)));
}

/** Das Glas vor der Kamera: Fischauge, Regentropfen, Frost am Rand und weißer Nebel beim Flug durch die Wolken. */
export class Linse extends ShaderPass {
  constructor() {
    super(
      new THREE.ShaderMaterial({
        uniforms: {
          tDiffuse: { value: null },
          uSeite: { value: 1 },
          uFisch: { value: 0 },
          uTropfen: { value: 0 },
          uFrost: { value: 0 },
          uWeiss: { value: 0 },
          uWolkenfarbe: { value: new THREE.Color(0.8, 0.8, 0.85) },
          uSekunden: { value: 0 },
        },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          uniform sampler2D tDiffuse;
          uniform float uSeite, uFisch, uTropfen, uFrost, uWeiss, uSekunden;
          uniform vec3 uWolkenfarbe;
          float zufall(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
          float rauschen(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(zufall(i), zufall(i + vec2(1, 0)), f.x), mix(zufall(i + vec2(0, 1)), zufall(i + 1.0), f.x), f.y);
          }
          // Tropfen auf dem Glas: Jeder wölbt das Bild wie eine kleine Linse.
          vec3 tropfen(vec2 p, float gitter, float saat) {
            vec2 q = p * gitter;
            vec2 zelle = floor(q);
            float los = zufall(zelle + saat);
            float t = uSekunden * (0.07 + los * 0.10) + los * 11.0;
            vec2 mitte = 0.5 + (vec2(zufall(zelle + saat + floor(t)), zufall(zelle.yx + saat + floor(t) * 1.7)) - 0.5) * 0.4;
            float alter = fract(t);
            float groesse = (0.08 + 0.20 * zufall(zelle + saat + 4.0)) * smoothstep(0.0, 0.05, alter) * smoothstep(1.0, 0.55, alter);
            groesse *= step(zufall(zelle + saat + 9.0), uTropfen * 0.5);
            vec2 d = fract(q) - mitte;
            d.y *= 0.82;
            float maske = smoothstep(groesse, groesse * 0.72, length(d)) * step(0.001, groesse);
            return vec3(d / max(groesse, 0.001) * maske, maske);
          }
          void main() {
            vec2 p = (vUv * 2.0 - 1.0) * vec2(uSeite, 1.0);
            float ecke = length(vec2(uSeite, 1.0));
            float r = length(p);
            float winkel = r / ecke * ${ECKE.toFixed(4)};
            float stauchung = tan(winkel) / (tan(${ECKE.toFixed(4)}) / ecke) / max(r, 1e-4);
            vec2 q = p * mix(1.0, stauchung, uFisch);
            vec2 uv = q / vec2(uSeite, 1.0) * 0.5 + 0.5;
            vec3 tr = vec3(0.0);
            if (uTropfen > 0.01) tr = tropfen(p, 3.2, 1.0) + tropfen(p + 0.37, 6.5, 5.0) * 0.8;
            uv -= tr.xy * 0.06;
            float reif = 0.0;
            if (uFrost > 0.01) {
              vec2 q0 = p + (vec2(rauschen(p * 9.0), rauschen(p * 9.0 + 4.0)) - 0.5) * 0.22;
              // Feine Nadeln: Das Rauschen wird in drei Richtungen langgezogen.
              float nadeln = 0.0;
              for (int k = 0; k < 3; k++) {
                float w = float(k) * 1.05 + 0.3;
                vec2 d = mat2(cos(w), -sin(w), sin(w), cos(w)) * q0;
                nadeln = max(nadeln, pow(1.0 - abs(rauschen(d * vec2(7.0, 85.0)) - 0.5) * 2.0, 5.0));
              }
              float muster = rauschen(p * 4.0) * 0.5 + rauschen(p * 14.0) * 0.25 + nadeln * 0.25;
              float rand = max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)) * 2.0;
              reif = smoothstep(0.86, 1.22, rand * rand * 0.80 + muster * 0.62 - (1.0 - uFrost) * 0.8);
              uv += (vec2(rauschen(p * 30.0), rauschen(p * 30.0 + 9.0)) - 0.5) * 0.008 * reif;
            }
            vec3 farbe = texture2D(tDiffuse, clamp(uv, 0.001, 0.999)).rgb;
            farbe *= 1.0 + tr.z * 0.10;
            farbe = mix(farbe, farbe * 0.55 + uWolkenfarbe * 0.45, reif * 0.75);
            farbe *= 1.0 - uFisch * smoothstep(0.80, 1.02, r / ecke) * 0.92;
            farbe = mix(farbe, uWolkenfarbe, uWeiss);
            gl_FragColor = vec4(farbe, 1.0);
          }`,
      }),
    );
  }

  setze(name: "uFisch" | "uTropfen" | "uFrost" | "uWeiss" | "uSekunden" | "uSeite", wert: number) {
    this.uniforms[name].value = wert;
  }
}
