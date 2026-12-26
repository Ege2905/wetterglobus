import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

const GROESSE = 64;

/**
 * Ein Würfel aus Rauschen, aus dem die Wolken entstehen. Die Grafikkarte berechnet ihn beim Start
 * in 64 Scheiben. Er ist kachelbar, der rechte Rand passt also nahtlos an den linken.
 */
export function baueRauschen(renderer: THREE.WebGLRenderer): THREE.WebGL3DRenderTarget {
  const ziel = new THREE.WebGL3DRenderTarget(GROESSE, GROESSE, GROESSE, {
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  });
  ziel.texture.wrapR = THREE.RepeatWrapping;
  const material = new THREE.ShaderMaterial({
    uniforms: { uTiefe: { value: 0 } },
    depthTest: false,
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTiefe;
      vec3 streu(vec3 p) {
        p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
        return fract(sin(p) * 43758.5453);
      }
      // Abstand zum nächsten Zufallspunkt, ergibt runde Blumenkohlformen.
      float zellen(vec3 p, float n) {
        p *= n;
        vec3 i = floor(p), f = fract(p);
        float naechster = 1.0;
        for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
          vec3 o = vec3(x, y, z);
          vec3 d = o + streu(mod(i + o, n)) - f;
          naechster = min(naechster, dot(d, d));
        }
        return 1.0 - sqrt(naechster);
      }
      float wert(vec3 p, float n) {
        p *= n;
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        #define E(a, b, c) streu(mod(i + vec3(a, b, c), n)).x
        return mix(mix(mix(E(0, 0, 0), E(1, 0, 0), f.x), mix(E(0, 1, 0), E(1, 1, 0), f.x), f.y),
                   mix(mix(E(0, 0, 1), E(1, 0, 1), f.x), mix(E(0, 1, 1), E(1, 1, 1), f.x), f.y), f.z);
      }
      void main() {
        vec3 p = vec3(vUv, uTiefe);
        float weich = wert(p, 4.0) * 0.55 + wert(p, 8.0) * 0.28 + wert(p, 16.0) * 0.17;
        float rund = zellen(p, 4.0) * 0.6 + zellen(p, 8.0) * 0.3 + zellen(p, 16.0) * 0.1;
        float fein = zellen(p, 6.0) * 0.6 + zellen(p, 12.0) * 0.4;
        gl_FragColor = vec4(mix(weich, rund, 0.62), fein, 0.0, 1.0);
      }`,
  });
  const flaeche = new FullScreenQuad(material);
  for (let i = 0; i < GROESSE; i++) {
    material.uniforms.uTiefe.value = (i + 0.5) / GROESSE;
    renderer.setRenderTarget(ziel, i);
    flaeche.render(renderer);
  }
  renderer.setRenderTarget(null);
  material.dispose();
  flaeche.dispose();
  return ziel;
}
