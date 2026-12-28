import * as THREE from "three";
import { himmel } from "../glsl.ts";
import { beleuchtung, type Gemeinsam } from "../material.ts";
import type { Strasse } from "./index.ts";

/** Ein Material für alle Gebäude. `aArt` sagt je Fläche, ob sie Fenster hat, spiegelt oder leuchtet. */
export function baustoff(gemeinsam: Gemeinsam): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...gemeinsam, uReklame: { value: null }, uAnzeige: { value: null }, uSchein: { value: 0 } },
    vertexColors: true,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute float aArt;
      varying vec3 vOrt, vNormale, vFarbe;
      varying float vArt;
      void main() {
        vFarbe = color.rgb;
        vArt = aArt;
        vOrt = position;
        vNormale = normal;
        gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vOrt, vNormale, vFarbe;
      varying float vArt;
      uniform float uSchnee, uNacht, uSchein;
      uniform sampler2D uReklame, uAnzeige;
      ${himmel}
      ${beleuchtung}
      void main() {
        int art = int(vArt + 0.5);
        vec3 weg = vOrt - cameraPosition;
        float weite = length(weg);
        vec3 blick = weg / weite;
        vec3 n = normalize(vNormale) * (gl_FrontFacing ? 1.0 : -1.0);
        // Nachts ist die Kamera empfindlicher, deshalb brauchen Lampen dann weniger Licht.
        float lampe = mix(0.8, 0.5, uNacht);
        if (art == 5) { gl_FragColor = vec4(vFarbe * lampe, 1.0); return; }
        if (art == 4) {
          vec3 bild = texture2D(uReklame, vFarbe.xy).rgb;
          float puls = 0.9 + 0.1 * sin(uZeit * 0.8 + vOrt.y * 0.4 + vOrt.z);
          gl_FragColor = vec4(bild * lampe * 1.25 * puls + 0.01, 1.0);
          return;
        }
        if (art == 7) { gl_FragColor = vec4(texture2D(uAnzeige, vFarbe.xy).rgb * lampe * 1.35 + 0.01, 1.0); return; }
        if (art == 6) {
          // Videowand: Alle paar Sekunden schiebt sich das nächste quadratische Werbebild herein.
          float zeit = uZeit * 0.16 + vFarbe.z;
          float schub = smoothstep(0.86, 1.0, fract(zeit));
          float u = vFarbe.x + schub;
          float nummer = mod(floor(zeit) + floor(u), 4.0);
          vec3 bild = texture2D(uReklame, vec2((nummer + clamp(fract(u), 0.01, 0.99)) / 4.0, 0.375 + clamp(vFarbe.y, 0.01, 0.99) * 0.25)).rgb;
          bild *= 0.85 + 0.3 * smoothstep(0.12, 0.0, abs(fract(vFarbe.x * 0.7 + vFarbe.y * 0.5 - uZeit * 0.11) - 0.5));
          gl_FragColor = vec4(bild * lampe * 1.45 + 0.01, 1.0);
          return;
        }
        vec3 farbe = vFarbe;
        vec3 zusatz = vec3(0.0);
        // Berge und Dächer sind nicht einfarbig.
        if (art == 0) {
          vec2 q = vec2(vOrt.x + vOrt.z * 0.6, vOrt.y * 0.7 + vOrt.z * 0.5);
          farbe *= 0.62 + 0.45 * rauschen(q * 0.035) + 0.35 * mix(0.5, rauschen(q * 0.21), smoothstep(3000.0, 900.0, weite));
        }
        bool wand = abs(n.y) < 0.5;
        if ((art == 1 || art == 2) && wand) {
          // Fensterraster entlang der Wand. In der Ferne geht es in einen Mittelwert über, sonst flimmert es.
          vec2 stelle = vec2(dot(vOrt.xz, normalize(vec2(-n.z, n.x))), vOrt.y) / (art == 1 ? vec2(3.0, 3.6) : vec2(3.4, 4.0));
          vec2 zelle = floor(stelle), innen = fract(stelle);
          vec2 breite = max(fwidth(stelle), vec2(1e-4));
          float nah = 1.0 - smoothstep(0.35, 0.9, max(breite.x, breite.y));
          vec2 von = art == 1 ? vec2(0.26, 0.24) : vec2(0.05, 0.10);
          vec2 kante = smoothstep(von - breite, von + breite, innen) * smoothstep(1.0 - von + 0.04 + breite, 1.0 - von + 0.04 - breite, innen);
          float mittel = art == 1 ? 0.28 : 0.72;
          float scheibe = mix(mittel, kante.x * kante.y, nah);
          vec3 r = reflect(blick, n);
          r.y = abs(r.y);
          vec3 himmelbild = himmelsfarbe(r) * (0.75 + 0.25 * rauschen(stelle * 0.35));
          float fresnel = 0.10 + 0.9 * pow(1.0 - max(dot(-blick, n), 0.0), 4.0);
          if (art == 1) farbe = mix(farbe, vec3(0.018, 0.022, 0.030), scheibe * 0.9);
          zusatz += himmelbild * scheibe * (art == 1 ? fresnel * 0.5 : 0.28 + fresnel * 0.6) * (1.0 - 0.3 * uGrau);
          float glanz = pow(max(dot(r, uSonne), 0.0), 300.0);
          zusatz += sonnenlicht() * glanz * scheibe * 0.8 * (1.0 - uDecke * 0.6);
          float los = zufall(zelle * 0.37 + floor(n.xz * 5.0) + 3.1);
          float an = mix(0.34, step(0.66, los), nah);
          vec3 warm = mix(vec3(1.0, 0.56, 0.22), vec3(1.0, 0.86, 0.66), fract(los * 9.0));
          zusatz += warm * scheibe * an * uNacht * 0.42;
        }
        // Angestrahlt: Nachts leuchten Scheinwerfer die Wahrzeichen von unten an.
        if (art == 3) zusatz += farbe * vec3(1.0, 0.70, 0.40) * uNacht * (0.55 + 0.45 * abs(dot(n, normalize(vec3(0.5, -0.35, 0.8)))));
        // Zwischen Leuchttafeln kommt von beiden Seiten buntes Licht.
        vec3 bunt = mix(vec3(1.0, 0.55, 0.75), vec3(0.55, 0.65, 1.0), n.x * 0.5 + 0.5) * (0.35 + 0.65 * max(abs(n.x), n.y));
        zusatz += farbe * bunt * uSchein * mix(0.25, 0.62, uNacht);
        float liegt = uSchnee * smoothstep(0.30, 0.65, n.y + (rauschen(vOrt.xz * 0.6 + vOrt.y) - 0.5) * 0.4);
        farbe = mix(farbe, vec3(0.62, 0.66, 0.72), liegt);
        gl_FragColor = vec4(beleuchte(farbe, n, blick, art == 2 ? 0.3 : 0.0) + zusatz * (1.0 - liegt), 1.0);
      }`,
  });
}

export type Kachel = { x: number; y: number; b: number; h: number };
const GROSS = 2048;
/** Aufteilung der Werbebilder: sechs breite, vier quadratische, acht hohe. */
export const kacheln: Kachel[] = [
  ...Array.from({ length: 6 }, (_, i) => ({ x: (i % 2) * 1024, y: Math.floor(i / 2) * 256, b: 1024, h: 256 })),
  ...Array.from({ length: 4 }, (_, i) => ({ x: i * 512, y: 768, b: 512, h: 512 })),
  ...Array.from({ length: 8 }, (_, i) => ({ x: i * 256, y: 1280, b: 256, h: 768 })),
];

/** Sucht ein Werbebild, das ungefähr die Form der Tafel hat, und gibt seinen Ausschnitt von 0 bis 1 zurück. */
export function kachelFuer(seite: number, los: number): Kachel {
  const abweichung = (k: Kachel) => Math.abs(Math.log(k.b / k.h / seite));
  const beste = Math.min(...kacheln.map(abweichung));
  const passend = kacheln.filter((k) => abweichung(k) < beste + 0.01);
  const k = passend[Math.floor(los * passend.length)];
  return { x: k.x / GROSS, y: 1 - (k.y + k.h) / GROSS, b: k.b / GROSS, h: k.h / GROSS };
}

const worte: Record<Strasse, string[]> = {
  broadway: ["BROADWAY", "TIMES SQUARE", "LIVE TONIGHT", "NEW YORK", "MUSICAL", "OPEN 24 HOURS", "JAZZ", "NOW", "SHOW", "NYC", "THEATRE", "MANHATTAN", "TICKETS", "BALLET", "CINEMA", "CONCERT", "PREMIERE", "DINER"],
  // Karaoke, Spielhalle, heute geöffnet, Shibuya, Musikfest, Tokio bei Nacht; Shibuya, Sushi, Fest, Musik;
  // Ramen, Kneipe, Café, Karaoke, Grillfleisch, Buchladen, Kino, Apotheke
  shibuya: ["カラオケ", "ゲームセンター", "本日営業中", "SHIBUYA", "音楽祭", "東京の夜", "渋谷", "寿司", "祭", "音楽", "ラーメン", "居酒屋", "喫茶店", "カラオケ", "焼肉", "書店", "映画館", "薬局"],
};

const gemalt = new Map<Strasse, THREE.Texture>();
/** Die Werbebilder einer Straße. Gemalt wird erst, wenn man die Stadt zum ersten Mal besucht. */
export function reklameFuer(strasse: Strasse): THREE.Texture {
  if (!gemalt.has(strasse)) gemalt.set(strasse, maleReklame(worte[strasse]));
  return gemalt.get(strasse)!;
}

/** Malt erfundene Leuchtreklame. Echte Marken kommen nicht vor. */
function maleReklame(worte: string[]): THREE.Texture {
  const leinwand = document.createElement("canvas");
  leinwand.width = leinwand.height = GROSS;
  const s = leinwand.getContext("2d")!;
  const paare = [["#ff2d55", "#3a0010"], ["#ffd21f", "#c22f00"], ["#19d3ff", "#062a78"], ["#ffffff", "#e0102a"], ["#ff7ad9", "#4a0a8a"], ["#eafff2", "#067a4a"], ["#111318", "#ffc400"], ["#ffffff", "#1246ff"], ["#ffe9c9", "#a8124f"]];
  kacheln.forEach(({ x, y, b, h }, i) => {
    const [vorne, hinten] = paare[i % paare.length];
    s.save();
    s.beginPath();
    s.rect(x, y, b, h);
    s.clip();
    const verlauf = s.createLinearGradient(x, y, x + b, y + h);
    verlauf.addColorStop(0, hinten);
    verlauf.addColorStop(1, paare[(i + 4) % paare.length][1]);
    s.fillStyle = verlauf;
    s.fillRect(x, y, b, h);
    // Große Formen im Hintergrund
    s.globalAlpha = 0.35;
    s.fillStyle = paare[(i + 2) % paare.length][0];
    if (i % 3 === 0) for (let k = 0; k < 7; k++) s.fillRect(x + (k * b) / 6 - 30, y, b / 20, h);
    else if (i % 3 === 1) for (let r = 4; r > 0; r--) { s.beginPath(); s.arc(x + b * 0.75, y + h * 0.35, Math.max(b, h) * 0.13 * r, 0, 7); s.globalAlpha = 0.16; s.fill(); }
    else { s.beginPath(); s.moveTo(x, y + h); s.lineTo(x + b, y + h * 0.25); s.lineTo(x + b, y + h); s.fill(); }
    s.globalAlpha = 1;
    s.fillStyle = vorne;
    s.textAlign = "center";
    s.textBaseline = "middle";
    s.translate(x + b / 2, y + h / 2);
    const hoch = h > b;
    const schrift = '"Hanken Grotesk Variable", "Yu Gothic", "Hiragino Sans", "Noto Sans CJK JP", "Noto Sans JP", Meiryo, sans-serif';
    if (hoch && worte[i].charCodeAt(0) > 0x2fff) {
      // Japanisch steht auf hohen Schildern von oben nach unten, das Dehnungszeichen dann senkrecht.
      const zeichen = [...worte[i].replace("ー", "｜")];
      const gross = Math.min(b * 0.78, (h * 0.9) / zeichen.length);
      s.font = `800 ${gross}px ${schrift}`;
      zeichen.forEach((z, k) => s.fillText(z, 0, (k - (zeichen.length - 1) / 2) * gross * 1.04));
      s.restore();
      return;
    }
    if (hoch) s.rotate(-Math.PI / 2);
    const [breit, platz] = hoch ? [h, b] : [b, h];
    s.font = `800 ${platz * 0.62}px ${schrift}`;
    const mass = Math.min(1, (breit * 0.88) / s.measureText(worte[i]).width);
    s.scale(mass, mass);
    s.fillText(worte[i], 0, 0);
    s.restore();
  });
  const t = new THREE.CanvasTexture(leinwand);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
