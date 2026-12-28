import * as THREE from "three";

/**
 * Lässt die Grafikkarte alle Shader einer Szene übersetzen, ohne dass die Seite solange stillsteht.
 * `ziel` ist das Bild, in das später gezeichnet wird. Davon hängt ab, welche Fassung der Shader gebraucht wird.
 * Mit `nurSichtbares` wartet niemand auf Dinge, die gerade ausgeblendet sind.
 */
export async function uebersetze(
  renderer: THREE.WebGLRenderer, szene: THREE.Object3D, kamera: THREE.Camera, ziel: THREE.WebGLRenderTarget, nurSichtbares = false,
) {
  const vorher = renderer.getRenderTarget();
  renderer.setRenderTarget(ziel);
  // three.js nimmt immer alles. Diese Hülle ist dieselbe Szene, geht aber nur durch die sichtbaren Teile.
  const huelle = Object.create(szene) as THREE.Object3D;
  if (nurSichtbares) huelle.traverse = (besuche) => szene.traverseVisible(besuche);
  const fertig = renderer.compileAsync(huelle, kamera);
  renderer.setRenderTarget(vorher);
  await fertig;
}

/** Dasselbe für Shader, die nur eine Fläche über das ganze Bild legen. */
export function uebersetzeFlaechen(renderer: THREE.WebGLRenderer, stoffe: THREE.Material[], ziel: THREE.WebGLRenderTarget) {
  // Ohne Normalen, wie die Fläche von three.js. Sonst entsteht eine andere Fassung, und alles wird doppelt übersetzt.
  const form = new THREE.PlaneGeometry(2, 2).deleteAttribute("normal");
  return uebersetze(renderer, new THREE.Group().add(...stoffe.map((s) => new THREE.Mesh(form, s))), new THREE.Camera(), ziel);
}
