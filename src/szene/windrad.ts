import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { bodenhoehe } from "./gelaende.ts";
import { faerbe, matt, zufallsfolge, type Gemeinsam } from "./material.ts";

const NABE = 108;
const LAENGE = 58;

/** Ein Flügel, aus Querschnitten geformt: an der Nabe rund, dann breit und verdreht, vorn spitz. */
function fluegel(): THREE.BufferGeometry {
  const schnitte = 36;
  const punkte = 18;
  const orte: number[] = [];
  const farben: number[] = [];
  const ecken: number[] = [];
  for (let s = 0; s <= schnitte; s++) {
    const t = s / schnitte;
    const rund = Math.max(0, 1 - t / 0.16) ** 2;
    const breite = t < 0.2 ? 2.4 + 2.6 * Math.sin((t / 0.2) * (Math.PI / 2)) : 5 * (1 - (t - 0.2) / 0.8) ** 0.8 + 0.35;
    const dicke = breite * (0.34 * (1 - t) ** 1.5 + 0.13) * (1 - rund) + breite * rund;
    const drehung = 0.42 * (1 - t) ** 2 + 0.03;
    const biegung = 2.6 * t * t; // Die Spitze zeigt etwas nach vorn, weg vom Turm.
    for (let p = 0; p < punkte; p++) {
      const w = (p / punkte) * Math.PI * 2;
      // Tropfenform: vorn rund, hinten schmal.
      const laengs = Math.cos(w) * 0.5 - 0.18 * (1 - rund);
      const quer = Math.sin(w) * 0.5 * (1 - rund) * (0.62 + 0.38 * Math.cos(w)) + Math.sin(w) * 0.5 * rund;
      const [x, z] = [laengs * breite, quer * dicke];
      orte.push(x * Math.cos(drehung) - z * Math.sin(drehung), 1.6 + t * LAENGE, x * Math.sin(drehung) + z * Math.cos(drehung) + biegung);
      const rot = (t > 0.74 && t < 0.84) || t > 0.93;
      farben.push(...(rot ? [0.62, 0.035, 0.025] : [0.78, 0.79, 0.8]));
      if (s < schnitte) {
        const a = s * punkte + p;
        const b = s * punkte + ((p + 1) % punkte);
        ecken.push(a, b, a + punkte, b, b + punkte, a + punkte);
      }
    }
  }
  const form = new THREE.BufferGeometry();
  form.setAttribute("position", new THREE.Float32BufferAttribute(orte, 3));
  form.setAttribute("color", new THREE.Float32BufferAttribute(farben, 3));
  form.setIndex(ecken);
  form.computeVertexNormals();
  return form;
}

const weiss = (): [number, number, number] => [0.76, 0.77, 0.79];

/** Entfernt Angaben, die nicht alle Teile haben. Sonst lassen sie sich nicht verbinden. */
function verbinde(teile: THREE.BufferGeometry[]): THREE.BufferGeometry {
  for (const teil of teile) teil.deleteAttribute("uv");
  return mergeGeometries(teile);
}

function rotor(): THREE.BufferGeometry {
  const blaetter = [0, 1, 2].map((i) => fluegel().rotateZ((i * Math.PI * 2) / 3));
  const kappe = faerbe(new THREE.SphereGeometry(2.5, 28, 18), weiss).scale(1, 1, 1.35);
  return verbinde([...blaetter, kappe]);
}

function mast(): THREE.BufferGeometry {
  const turm = faerbe(new THREE.CylinderGeometry(1.6, 3.1, NABE - 1, 40, 12).translate(0, (NABE - 1) / 2, 0), (_x, y) =>
    y > 34 && y < 44 ? [0.62, 0.035, 0.025] : weiss(),
  );
  const gondel = faerbe(new THREE.CapsuleGeometry(2.3, 9, 8, 24).rotateX(Math.PI / 2).scale(1, 1.02, 1).translate(0, NABE, -1.5), weiss);
  const sockel = faerbe(new THREE.CylinderGeometry(6.5, 7.5, 1.4, 40), () => [0.3, 0.3, 0.3]);
  return verbinde([turm, gondel, sockel]);
}

export class Windpark {
  readonly objekt = new THREE.Group();
  private rotoren: THREE.InstancedMesh;
  private stellen: { x: number; y: number; z: number; dreh: number; groesse: number; phase: number }[];
  private winkel = 0;
  private hilfe = new THREE.Object3D();

  constructor(gemeinsam: Gemeinsam) {
    const zufall = zufallsfolge(21);
    const rest: [number, number][] = [
      [-260, -240], [-520, -60], [-430, -560], [-120, -640], [-780, -420], [150, -1050],
      [-340, -1050], [-700, -960], [-1080, -760], [-60, -1500], [-560, -1560], [-1150, -1350], [980, -760], [1250, -420],
    ];
    this.stellen = [[0, 0] as [number, number], ...rest].map(([x, z], i) => ({
      x,
      z,
      y: i ? bodenhoehe(x, z) : 0,
      dreh: 0.12 + (i ? (zufall() - 0.5) * 0.12 : 0),
      groesse: i ? 0.94 + zufall() * 0.12 : 1,
      phase: zufall() * 6.28,
    }));
    const material = matt(gemeinsam, 0.5);
    const masten = new THREE.InstancedMesh(mast(), material, this.stellen.length);
    this.rotoren = new THREE.InstancedMesh(rotor(), material, this.stellen.length);
    this.stellen.forEach((s, i) => {
      this.hilfe.position.set(s.x, s.y, s.z);
      this.hilfe.rotation.set(0, s.dreh, 0);
      this.hilfe.scale.setScalar(s.groesse);
      this.hilfe.updateMatrix();
      masten.setMatrixAt(i, this.hilfe.matrix);
    });
    masten.frustumCulled = false;
    this.rotoren.frustumCulled = false;
    this.rotoren.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.objekt.add(masten, this.rotoren, this.warnlichter(gemeinsam));
    this.drehe(0, 0);
  }

  /** Dreht alle Rotoren weiter. Von vorn gesehen drehen Windräder im Uhrzeigersinn. */
  drehe(umdrehungenProMinute: number, sekunden: number) {
    this.winkel -= ((umdrehungenProMinute * Math.PI * 2) / 60) * sekunden;
    const { hilfe } = this;
    this.stellen.forEach((s, i) => {
      const vor = 6.6 * s.groesse;
      hilfe.position.set(s.x + Math.sin(s.dreh) * vor, s.y + NABE * s.groesse, s.z + Math.cos(s.dreh) * vor);
      hilfe.rotation.set(0, s.dreh, 0);
      hilfe.rotateZ(this.winkel * (0.94 + (i % 4) * 0.03) + s.phase);
      hilfe.scale.setScalar(s.groesse);
      hilfe.updateMatrix();
      this.rotoren.setMatrixAt(i, hilfe.matrix);
    });
    this.rotoren.instanceMatrix.needsUpdate = true;
  }

  /** Rote Lichter auf den Gondeln, die nachts gemeinsam blinken. */
  private warnlichter(gemeinsam: Gemeinsam): THREE.Points {
    const form = new THREE.BufferGeometry();
    form.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.stellen.flatMap((s) => [s.x, s.y + (NABE + 3.6) * s.groesse, s.z]), 3),
    );
    const lichter = new THREE.Points(
      form,
      new THREE.ShaderMaterial({
        uniforms: gemeinsam,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          void main() {
            gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
            gl_PointSize = clamp(2600.0 / gl_Position.w, 3.0, 16.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform float uZeit, uNacht;
          void main() {
            float d = length(gl_PointCoord - 0.5) * 2.0;
            float an = smoothstep(0.0, 0.15, sin(uZeit * 2.1));
            gl_FragColor = vec4(vec3(9.0, 0.35, 0.2) * exp(-d * d * 5.0) * an * uNacht, 1.0);
          }`,
      }),
    );
    lichter.frustumCulled = false;
    return lichter;
  }
}
