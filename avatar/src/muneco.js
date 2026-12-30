/* Arma el muñeco 3D a partir de su receta. new Muneco(receta) → .grupo (para poner en cualquier escena), .anima(t), .suelta()
   Mide unas 3 unidades de alto, con los pies en y = 0, y mira hacia +z. */
import * as THREE from "three";
import { TINTA, limpia } from "./catalogo.js";
import { pintaCara, TELAS, lapiz, mezcla, luz } from "./cara.js";
import * as F from "./formas.js";
import { PELOS, SOMBREROS, LENTES } from "./piezas.js";
import { ESPALDAS, MANOS, MASCOTAS } from "./extras.js";
const { PI } = F, { sin, cos, abs } = Math;

export const CABEZAS = {
  persona: { d: [0.93, 0.86, 0.84], n: 2.35, bultos: [[0, 1.62, 0.05, 0.13]] }, robot: { d: [0.94, 0.8, 0.8], n: 5 },
  jaguar: { d: [0.95, 0.84, 0.82], n: 2.3, bultos: [[0, 1.98, 0.17, 0.42]] }, llama: { d: [0.8, 0.92, 0.78], n: 2.3, bultos: [[0, 1.92, 0.3, 0.42]] },
  condor: { d: [0.86, 0.84, 0.82], n: 2.2 }, oso: { d: [0.98, 0.86, 0.84], n: 2.25, bultos: [[0, 1.98, 0.24, 0.4]] },
  rana: { d: [1.04, 0.74, 0.82], n: 2.3 }, alien: { d: [1.02, 0.95, 0.84], n: 2.1, cono: -0.28 }, dragon: { d: [0.88, 0.84, 0.82], n: 2.3, bultos: [[0, 2.0, 0.34, 0.45]] },
  fantasma: { d: [0.9, 0.9, 0.82], n: 2.2 }, diablillo: { d: [0.93, 0.84, 0.82], n: 2.35, cono: 0.1 }, lapiz: { d: [0.78, 0.86, 0.76], n: 3.2, onda: [6, 0.025] },
  cacao: { d: [0.84, 0.98, 0.8], n: 2.1, onda: [9, 0.035] }, volcan: { d: [0.98, 0.86, 0.9], n: 2.6, cono: 0.36, onda: [7, 0.03] },
};
/* Figura de vinilo: cabeza grande, ancha y de esquinas redondas sobre un cuerpo chiquito */
for (const f of Object.values(CABEZAS)) { f.d = [f.d[0] * 1.13, f.d[1] * 1.0, f.d[2] * 1.08]; f.n = Math.max(f.n, Math.min(5, f.n + 0.75)); }
const TALLAS = { normal: [0.42, 0.74, 0.92, 0], bajo: [0.3, 0.62, 0.95, 0], alto: [0.7, 0.88, 0.9, 0], ancho: [0.38, 0.76, 1.25, 0], fuerte: [0.46, 0.82, 1.04, 1] };
const PERFIL = [[[0, 0.36], [0.12, 0.44], [0.35, 0.45], [0.65, 0.38], [0.88, 0.29], [1, 0.2]], [[0, 0.32], [0.12, 0.37], [0.35, 0.4], [0.7, 0.49], [0.9, 0.36], [1, 0.22]]];
/* La cabeza es plana por arriba: estos sombreros se estiran desde el borde para que la copa se vea */
const COPA = { gorra: 1.5, toquilla: 1.75, otavalo: 1.6, casco: 1.55, birrete: 1.45, helice: 1.45, pirata: 1.15, rescate: 1.5, chimeneas: 1.12 };
const MANGA = { camiseta: 1, rayas: 2, estrella: 1, futbol: 1, bordada: 2, capucha: 2, chaqueta: 2, overol: 1, poncho: 0, vestido: 1, bata: 2, leva: 2, heroe: 2, armadura: 2, espacial: 2, terno: 2 };

export class Muneco {
  constructor(receta, { borde = 0.011, tela = 512 } = {}) {
    const r = (this.r = limpia(receta)); this.grupo = new THREE.Group(); this.basura = []; this.mats = {}; this.borde = borde; this.T = tela; this.vivos = [];
    this.tinta = this.guarda(new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.BackSide })); this.tinta.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = position + normalize(normal) * ${borde.toFixed(4)};`); };
    const [pl, tt, an, tipo] = TALLAS[r.talla]; this.pl = r.especie === "fantasma" ? 0.55 : pl; this.tt = tt; this.an = an; this.tipo = tipo;
    this.cuerpo = this.nudo(this.grupo); this.tronco = this.nudo(this.cuerpo, 0, this.pl, 0); this.yCabeza = tt + CABEZAS[r.especie].d[1] * 0.86; this.f = CABEZAS[r.especie];
    this.cab = this.nudo(this.tronco, 0, tt - 0.02, 0); this.cabeza = this.nudo(this.cab, 0, this.yCabeza - tt + 0.02, 0); this.altoTotal = this.pl + this.yCabeza + this.f.d[1];
    this.piel = this.mat(r.c.piel, r.material); this.piel2 = this.mat(r.c.piel2, r.material);
    this.haceTronco(); this.haceBrazos(); this.hacePiernas(); this.haceCabeza();
    const s = r.sombrero, cubre = SOMBREROS[s] && SOMBREROS[s].cubre; if (r.pelo !== "no") PELOS[r.pelo](this, this.nudo(this.cabeza), !!cubre); if (s !== "no") { const g = this.nudo(this.cabeza), k = COPA[s] || 1; SOMBREROS[s].hace(this, g); g.scale.y = k; g.position.y = s === "corona" ? 0.1 : this.f.d[1] * 0.74 * (1 - k); } if (r.lentes !== "no") LENTES[r.lentes](this, this.nudo(this.cabeza));
    if (r.espalda !== "no") { const g = this.nudo(this.tronco, 0, tt * 0.62, -this.R(0.6) * 0.86 - 0.05); ESPALDAS[r.espalda](this, g); }
    if (r.mano !== "no") MANOS[r.mano](this, this.nudo(this.brazos[1].palma));
    if (r.mascota !== "no") { this.masc = this.nudo(this.grupo, -1.35, 0, 0.35); this.masc.rotation.y = 0.35; MASCOTAS[r.mascota](this, this.masc); }
    this.anima(0.6, true);
  }
  guarda(x) { this.basura.push(x); return x; }
  nudo(padre, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g); return g; }
  mat(color, tipo = "mate") {
    const k = color + tipo; if (this.mats[k]) return this.mats[k]; const c = new THREE.Color(color), o = { color: c, roughness: 0.4, metalness: 0 };
    if (tipo === "brillo") o.roughness = 0.22; if (tipo === "metal") Object.assign(o, { metalness: 0.85, roughness: 0.28 }); if (tipo === "neon") Object.assign(o, { emissive: c, emissiveIntensity: 0.75 }); if (tipo === "gelatina") Object.assign(o, { transparent: true, opacity: 0.72, roughness: 0.08 }); if (tipo === "luz") Object.assign(o, { emissive: c, emissiveIntensity: 0.9 }); if (tipo === "vidrio") Object.assign(o, { transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false });
    return (this.mats[k] = this.guarda(new THREE.MeshStandardMaterial(o)));
  }
  /* Pone una pieza con su contorno de tinta. `mat`: material o color */
  pon(padre, geo, mat, { p, r, s, borde = true, sombra = true } = {}) {
    if (!geo.userData.compartida) this.guarda(geo); const m = new THREE.Mesh(geo, typeof mat === "string" ? this.mat(mat) : mat); if (p) m.position.set(...p); if (r) m.rotation.set(...r); if (s) typeof s === "number" ? m.scale.setScalar(s) : m.scale.set(...s); m.castShadow = sombra; m.receiveShadow = sombra; padre.add(m);
    if (borde && this.borde) { const g = geo.userData.contorno; if (g && !geo.userData.compartida) this.guarda(g); const b = new THREE.Mesh(g || geo, this.tinta); m.add(b); } return m;
  }
  lienzo(w, h, pinta) { const c = document.createElement("canvas"); c.width = w; c.height = h; pinta(c.getContext("2d")); const t = this.guarda(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  /* Radio del cuerpo a la altura t (0 cadera, 1 cuello) */
  R(t) { const P = PERFIL[this.tipo]; t = Math.max(0, Math.min(1, t)); let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const [a, x] = P[i], [b, y] = P[i + 1], k = (t - a) / (b - a), s = k * k * (3 - 2 * k) * 0.4 + k * 0.6; return (x + (y - x) * s) * (1 + (this.an - 1) * (t > 0.85 ? 0.4 : 1)); }
  /* Funda que sigue el cuerpo entre dos alturas */
  funda(t0, t1, e, extra = []) { const p = [[Math.max(0.01, this.R(t1) - 0.03), t1 * this.tt]]; for (let i = 0; i <= 12; i++) { const t = t1 + ((t0 - t1) * i) / 12; p.push([this.R(t) + e, t * this.tt]); } return p.concat(extra.length ? extra : [[this.R(t0) - 0.03, t0 * this.tt]]); }
  tela(nombre, a, b, tipo) { const f = TELAS[nombre], k = this.T / 512; const o = { roughness: 0.5, map: this.lienzo(1024 * k, 512 * k, (x) => { x.scale(k, k); x.fillStyle = a; x.fillRect(0, 0, 1024, 512); const L = lapiz(x); L.g = 9; if (f) f(L, a, b); }) }; if (tipo === "metal") Object.assign(o, { metalness: 0.75, roughness: 0.3 }); return this.guarda(new THREE.MeshStandardMaterial(o)); }

  haceTronco() {
    const { r, tt } = this, T = this.tronco, c = r.c, z = 0.86, fan = r.especie === "fantasma", U = { uv: true, z };
    const base = this.funda(0, 1, 0); base.unshift([0, tt + 0.02]); base.push([0.12, -0.05], [0, -0.06]);
    if (fan) { const p = [[0, tt]]; for (let i = 0; i <= 12; i++) { const t = 1 - i / 12; p.push([this.R(t), t * tt]); } p.push([0.4 * this.an, -0.12], [0.3, -0.3], [0.17, -0.42], [0, -0.46]); this.pon(T, F.torneado(p, 32, { z }), this.piel); }
    else this.pon(T, F.torneado(base, 32, { z }), this.piel, { borde: r.arriba === "no" });
    if (r.arriba === "no" && ["jaguar", "llama", "condor", "oso", "rana", "dragon"].includes(r.especie)) this.pon(T, F.malla(28, 6, (u, v) => { const a = u * 2 * PI, y = 0.4 + 0.33 * cos(a) * v, az = 0.72 * sin(a) * v, R = this.R(y) + 0.012; return [sin(az) * R, y * tt, cos(az) * R * z]; }), this.piel2, { borde: false });
    this.cola(T); const k = r.arriba, a = c.ropa, b = c.ropa2; if (k === "no") return; const metal = k === "armadura" ? "metal" : "", m = this.tela(k, a, b, metal);
    if (k === "poncho") { const p = [[this.R(1) - 0.02, tt], [this.R(1) + 0.04, tt - 0.01]]; for (let i = 1; i <= 10; i++) { const q = i / 10; p.push([this.R(1) + 0.05 + (this.R(0.4) + 0.42 - this.R(1)) * Math.pow(q, 0.75), tt - q * tt * 0.86]); } const [w, y] = p[p.length - 1]; p.push([w - 0.05, y - 0.01], [w - 0.2, y + 0.15]); this.pon(T, F.torneado(p, 44, { uv: true, z: 0.8 }), m); for (let i = 0; i < 30; i++) { const q = (i / 30) * 2 * PI; this.pon(T, F.bloque(0.05, 0.12, 0.05, 3), b, { p: [sin(q) * (w - 0.03), y - 0.05, cos(q) * (w - 0.03) * 0.8], borde: false }); } }
    else { const L = { vestido: 0.42, bata: 0.36, leva: 0.12, terno: 0.08, bordada: 0.05 }[k] || 0.02, w = this.R(0), vuelo = { vestido: 0.34, bata: 0.12 }[k] || 0.05; const largo = Math.min(L, this.pl * 0.42); this.pon(T, F.torneado(this.funda(0.02, 0.97, 0.035, [[w + 0.05 + vuelo * 0.5, -largo * 0.5], [w + 0.05 + vuelo, -largo], [w + vuelo, -largo - 0.01], [w - 0.02, -largo + 0.12]]), 40, U), m); }
    const cuello = (g, col, h = 0.03) => this.pon(T, F.toro(this.R(0.96) + 0.05, g), col, { p: [0, tt * 0.95 + h, 0], r: [PI / 2, 0, 0], s: [1, z, 1] });
    if (["camiseta", "rayas", "estrella", "futbol", "heroe", "bordada"].includes(k)) cuello(0.045, b); if (["leva", "espacial", "armadura"].includes(k)) cuello(0.075, k === "espacial" ? "#C9D1D9" : b);
    if (k === "capucha") { cuello(0.1, a, 0.02); this.pon(T, F.bloque(0.62 * this.an, 0.42, 0.24, 2.4), a, { p: [0, tt * 0.86, -this.R(0.8) * z - 0.08], r: [-0.35, 0, 0] }); }
    if (["leva", "armadura"].includes(k)) for (const s of [-1, 1]) this.pon(T, F.bloque(0.34, k === "leva" ? 0.1 : 0.24, 0.34, 2.6), k === "leva" ? "#FFD23F" : this.mat(a, "metal"), { p: [s * (this.R(0.82) + 0.12), tt * 0.88, 0], r: [0, 0, -s * 0.35] });
  }
  cola(T) {
    const e = this.r.especie, c = this.r.c, z = -this.R(0.1) * 0.8, p = this.piel, g = this.nudo(T, 0, this.tt * 0.12, z); this.colita = g;
    if (e === "jaguar") { this.pon(g, F.tubo(0.075, [[0, 0, 0.05], [0.12, -0.05, -0.3], [0.4, 0.15, -0.5], [0.55, 0.55, -0.42], [0.7, 0.75, -0.4]]), p); this.pon(g, F.esfera(0.1), mezcla(c.piel, TINTA, 0.75), { p: [0.7, 0.76, -0.4] }); }
    if (e === "llama") this.pon(g, F.esfera(0.19), p, { p: [0, 0.05, -0.08] }); if (e === "oso") this.pon(g, F.esfera(0.14), p, { p: [0, 0.02, -0.06] });
    if (e === "dragon") { this.pon(g, F.tubo((t) => 0.22 * (1 - t) + 0.05, [[0, 0, 0.1], [0.05, -0.2, -0.35], [0.35, -0.3, -0.65], [0.8, -0.12, -0.6]]), p); this.pon(g, F.plana([[0, 0.16], [0.13, 0], [0, -0.16], [-0.06, 0]], 0.06), this.piel2, { p: [0.88, -0.09, -0.6], s: 1.3 }); }
    if (e === "diablillo") { this.pon(g, F.tubo(0.045, [[0, 0, 0.05], [0.2, -0.1, -0.35], [0.55, 0.05, -0.4], [0.62, 0.4, -0.35], [0.85, 0.55, -0.35]]), p); this.pon(g, F.plana([[0.2, 0.0], [-0.08, 0.14], [-0.02, 0], [-0.08, -0.14]], 0.05), this.piel2, { p: [0.88, 0.58, -0.35], r: [0, 0, 0.6] }); }
    if (e === "condor") for (const i of [-1, 0, 1]) this.pon(g, F.bloque(0.2, 0.5, 0.07, 2.5), i ? p : this.piel2, { p: [i * 0.13, -0.12, -0.14], r: [0.75, 0, i * 0.3] });
    if (e === "robot") this.pon(g, F.cilindro(0.09, 0.09, 0.06), "#C9D1D9", { p: [0, 0.28, -0.03], r: [PI / 2, 0, 0] });
  }
  haceBrazos() {
    const { r, tt, an } = this, k = r.arriba, mg = MANGA[k] || 0, robot = r.especie === "robot", e = r.especie, col = k === "overol" ? r.c.ropa2 : k === "futbol" || k === "rayas" ? r.c.ropa2 : r.c.ropa, m = this.mat(col, k === "armadura" ? "metal" : "mate"), g = 0.115 * (this.tipo ? 1.35 : 1 + (an - 1) * 0.6);
    this.brazos = [-1, 1].map((s) => {
      const h = this.nudo(this.tronco, s * (this.R(0.8) + g * 0.35), tt * 0.8, 0), codo = this.nudo(h, 0, -0.3, 0), palma = this.nudo(codo, 0, -0.33, 0);
      if (robot) { this.pon(h, F.esfera(g * 1.15), "#7C8794"); this.pon(h, F.colgante(g * 0.62, g * 0.62, 0.3), "#7C8794"); this.pon(codo, F.colgante(g * 0.95, g * 1.15, 0.22), this.piel); } else { this.pon(h, F.colgante(g, g * 0.92, 0.3), this.piel, { borde: mg < 1 }); this.pon(codo, F.colgante(g * 0.92, g * 0.85, 0.24), this.piel, { borde: mg < 2 }); }
      if (mg) this.pon(h, F.torneado([[0, g + 0.05], [g * 0.8, g * 0.75 + 0.04], [g + 0.045, 0], [g + 0.05, mg === 1 ? -0.21 : -0.3], [g + 0.03, mg === 1 ? -0.23 : -0.33], [g - 0.03, mg === 1 ? -0.22 : -0.33]], 22), m);
      if (mg === 2) { this.pon(codo, F.torneado([[0, g + 0.03], [g * 0.8, g * 0.7], [g + 0.045, 0], [g + 0.055, -0.22], [g + 0.03, -0.24], [g - 0.03, -0.22]], 22), m); if (["chaqueta", "leva", "terno", "espacial", "capucha", "heroe", "bordada", "bata"].includes(k)) this.pon(codo, F.toro(g + 0.03, 0.03), ["terno", "bata"].includes(k) ? "#FFFDF6" : r.c.ropa2, { p: [0, -0.22, 0], r: [PI / 2, 0, 0], borde: false }); }
      if (k === "heroe" || k === "espacial" || k === "armadura") this.pon(palma, F.bloque(0.29, 0.3, 0.29, 2.6), k === "armadura" ? m : r.c.ropa2);
      else if (robot) { this.pon(palma, F.cilindro(0.1, 0.13, 0.1), "#7C8794", { p: [0, 0.05, 0] }); for (const q of [-1, 1]) this.pon(palma, F.bloque(0.09, 0.24, 0.14, 3), this.piel2, { p: [q * 0.09, -0.08, 0], r: [0, 0, q * 0.25] }); }
      else if (e === "condor") for (const q of [-1, 0, 1]) this.pon(palma, F.bloque(0.12, 0.36, 0.12, 2.4), q === 0 ? this.piel2 : this.piel, { p: [q * 0.08, -0.03, 0], r: [0, 0, q * 0.35] });
      else { this.pon(palma, F.bloque(0.27, 0.29, 0.26, 2.3), this.piel); this.pon(palma, F.esfera(0.065), this.piel, { p: [-s * 0.1, 0.03, 0.09], borde: false }); }
      return { h, codo, palma, s };
    });
  }
  hacePiernas() {
    const { r, pl, an } = this; this.piernas = []; const k = r.especie === "fantasma" ? "no" : r.abajo, c = r.c, T = this.tronco, z = 0.86, vestido = r.arriba === "vestido", sep = 0.19 * (1 + (an - 1) * 0.7), g = 0.15 * (1 + (an - 1) * 0.5), col = c.pantalon;
    if (r.especie === "fantasma") return; const w = this.R(0) + 0.03;
    if (k !== "no" && !vestido) { const m = k === "remiendos" ? this.tela("remiendos", col, c.pantalon2) : this.mat(col); this.pon(T, F.torneado([[this.R(0.16) - 0.02, 0.17 * this.tt], [this.R(0.16) + 0.024, 0.16 * this.tt], [this.R(0.08) + 0.026, 0.08 * this.tt], [w, 0], [w * 0.8, -0.09], [0, -0.12]], 34, { uv: k === "remiendos", z }), m); }
    if (["falda", "anaco", "tutu"].includes(k) && !vestido) {
      const h = Math.min(pl * (k === "anaco" ? 0.86 : k === "tutu" ? 0.35 : 0.6), k === "anaco" ? 0.7 : 0.4), v = { falda: 0.24, anaco: 0.12, tutu: 0.42 }[k], y0 = 0.2 * this.tt, w1 = this.R(0.2) + 0.035;
      if (k === "tutu") for (const [i, q] of [[0, 1], [1, 0.86]]) this.pon(T, F.malla(64, 6, (u, vv) => { const a = u * 2 * PI, j = Math.round(vv * 6), t = [0, 0.4, 0.75, 1, 1, 0.6, 0][j], R = w1 + (v * q) * t; return [sin(a) * R, y0 - i * 0.1 - t * 0.1 + sin(a * 16) * 0.035 * t - (j > 3 ? 0.05 : 0), cos(a) * R * z]; }), i ? c.pantalon2 : col);
      else { this.pon(T, F.malla(64, 9, (u, vv) => { const a = u * 2 * PI, j = Math.round(vv * 9), t = Math.min(1, j / 7), on = k === "falda" ? 1 + 0.05 * t * cos(a * 14) : 1, R = (j > 7 ? w1 + v * 0.8 - (j - 7) * 0.05 : w1 + v * Math.pow(t, 0.8)) * on; return [sin(a) * R, y0 - (y0 + h) * t + (j > 8 ? 0.1 : 0), cos(a) * R * z]; }), col); if (k === "anaco") this.pon(T, F.toro(w1 + 0.02, 0.05), c.pantalon2, { p: [0, y0 - 0.02, 0], r: [PI / 2, 0, 0], s: [1, z, 1.6] }); else this.pon(T, F.toro(w1 + v * 0.93, 0.02), c.pantalon2, { p: [0, -h + 0.05, 0], r: [PI / 2, 0, 0], s: [1, z, 1.4], borde: false }); }
    }
    for (const s of [-1, 1]) {
      const h = this.nudo(this.cuerpo, s * sep, pl, 0), L = pl - 0.13, pie = this.nudo(h, 0, -pl, 0), robot = r.especie === "robot"; this.pon(h, F.colgante(g, g * 0.88, Math.max(0.03, L - g * 0.4)), robot ? this.mat("#7C8794") : this.piel);
      const tubo = (hasta, a, b, m) => this.pon(h, F.torneado([[0, 0.05], [g + 0.02, 0.0], [g + a, -hasta * 0.5], [g + b, -hasta], [g + b - 0.03, -hasta - 0.02], [g - 0.03, -hasta]], 22), m); if (!vestido) {
        if (["pantalon", "calentador", "remiendos"].includes(k)) { tubo(L * 0.92, 0.045, k === "calentador" ? 0.035 : 0.065, col); if (k !== "calentador") this.pon(h, F.toro(g + 0.055, 0.028), mezcla(col, "#FFFFFF", 0.3), { p: [0, -L * 0.9, 0], r: [PI / 2, 0, 0], borde: false }); else this.pon(h, F.bloque(0.03, L * 0.8, 0.07, 4), c.pantalon2, { p: [s * (g + 0.045), -L * 0.45, 0], borde: false }); }
        if (k === "remiendos") this.pon(h, F.bloque(0.17, 0.17, 0.05, 5), c.pantalon2, { p: [s * 0.03, -L * (s > 0 ? 0.62 : 0.4), g + 0.045], r: [0, 0, s * 0.2] });
        if (k === "corto") { tubo(Math.min(L * 0.55, 0.3), 0.05, 0.08, col); this.pon(h, F.toro(g + 0.07, 0.022), c.pantalon2, { p: [0, -Math.min(L * 0.55, 0.3) + 0.01, 0], r: [PI / 2, 0, 0], borde: false }); } }
      this.zapato(pie, s, g); this.piernas.push({ h, s, pie });
    }
  }
  zapato(g, s, gr) {
    const k = this.r.zapatos, a = this.r.c.zapatos, b = this.r.c.zapatos2, e = this.r.especie, giro = s * 0.12; g.rotation.y = giro;
    if (k === "no") { const ave = e === "condor"; if (ave || e === "rana" || e === "dragon") for (const q of [-1, 0, 1]) this.pon(g, F.bloque(0.12, 0.13, 0.34, 2.4), ave ? "#F2A03D" : this.piel, { p: [q * 0.1, 0.07, 0.13], r: [0, q * 0.35, 0] }); else this.pon(g, F.bloque(0.33, 0.24, 0.46, 2.5), e === "robot" ? this.piel2 : ["llama", "diablillo"].includes(e) ? mezcla(this.r.c.piel2, TINTA, 0.5) : this.piel, { p: [0, 0.12, 0.07] }); return; }
    const suela = (h = 0.08, col = b, w = 0.38, d = 0.55) => this.pon(g, F.bloque(w, h, d, 4), col, { p: [0, h / 2, 0.08] }), cana = (h, m, e2 = 0.05) => this.pon(g, F.torneado([[gr + e2 - 0.03, h + 0.01], [gr + e2 + 0.015, h], [gr + e2, h * 0.6], [gr + e2, 0.1], [0, 0.08]], 22), m);
    if (k === "deportivos") { suela(0.09); this.pon(g, F.bloque(0.35, 0.27, 0.5, 2.6), a, { p: [0, 0.18, 0.08] }); for (const i of [0, 1]) this.pon(g, F.bloque(0.17, 0.025, 0.035, 3), b, { p: [0, 0.29 - i * 0.045, 0.16 + i * 0.07], r: [0.5, 0, 0], borde: false }); }
    if (k === "botas") { suela(0.08); this.pon(g, F.bloque(0.35, 0.28, 0.5, 2.6), a, { p: [0, 0.18, 0.08] }); cana(Math.min(0.42, this.pl * 0.56), a, 0.075); this.pon(g, F.toro(gr + 0.085, 0.035), b, { p: [0, Math.min(0.42, this.pl * 0.56), 0], r: [PI / 2, 0, 0] }); }
    if (k === "alpargatas") { suela(0.09, "#D9B878"); this.pon(g, F.bloque(0.33, 0.2, 0.46, 2.6), a, { p: [0, 0.14, 0.08] }); this.pon(g, F.bloque(0.2, 0.05, 0.1, 3), b, { p: [0, 0.235, 0.12], r: [0.25, 0, 0], borde: false }); }
    if (k === "patines") { this.pon(g, F.bloque(0.35, 0.27, 0.48, 2.6), a, { p: [0, 0.24, 0.06] }); cana(Math.min(0.42, this.pl * 0.8), a); suela(0.06, b).position.y = 0.13; for (const z of [-0.1, 0.24]) this.pon(g, F.cilindro(0.075, 0.075, 0.22), "#FFD23F", { p: [0, 0.07, z], r: [0, 0, PI / 2] }); }
    if (k === "cohete") { this.pon(g, F.bloque(0.38, 0.32, 0.5, 3), this.mat(a, "brillo"), { p: [0, 0.2, 0.06] }); cana(Math.min(0.4, this.pl * 0.75), b, 0.05); this.pon(g, F.cilindro(0.1, 0.14, 0.1), "#7C8794", { p: [0, 0.05, 0.02] }); const f = this.pon(g, F.cono(0.1, 0.26), this.mat("#FF9F1C", "luz"), { p: [0, 0.0, 0.02], r: [PI, 0, 0], borde: false }); this.vivos.push((t) => { f.visible = this.enAire > 0.05; f.scale.set(1, 1 + 0.3 * sin(t * 22), 1); }); }
    if (k === "pantuflas") { this.pon(g, F.bloque(0.42, 0.28, 0.58, 2.3), a, { p: [0, 0.14, 0.08] }); for (const q of [-1, 1]) { this.pon(g, F.bloque(0.09, 0.24, 0.06, 2.2), a, { p: [q * 0.09, 0.34, 0.16], r: [-0.25, 0, -q * 0.2] }); this.pon(g, F.esfera(0.025, 10, 8), TINTA, { p: [q * 0.08, 0.2, 0.345], borde: false }); } this.pon(g, F.esfera(0.032, 10, 8), b, { p: [0, 0.16, 0.37], borde: false }); }
  }
  haceCabeza() {
    const { f, r } = this, C = this.cabeza, e = r.especie, tapa = r.pelo !== "no" || (SOMBREROS[r.sombrero] && SOMBREROS[r.sombrero].cubre), en = (az, pol, x = 0) => F.punto(f, az, pol, x), p = this.piel, p2 = this.piel2;
    this.pon(C, F.cabeza(f), p); const oreja = (az, pol, geo, m, rot = [0, 0, 0], e2 = 0) => [-1, 1].map((s) => this.pon(C, geo(s), m, { p: en(s * az, pol, e2), r: [rot[0], rot[1] * s, rot[2] * s] }));
    if (e === "persona") oreja(PI / 2, 1.68, () => F.bloque(0.18, 0.28, 0.2, 2.2), p); 
    if (e === "jaguar" || e === "oso") { oreja(1.45, 0.72, () => F.bloque(0.44, 0.44, 0.2, 2.1), p); oreja(1.42, 0.73, () => F.bloque(0.26, 0.26, 0.1, 2.1), e === "oso" ? p2 : mezcla(r.c.piel, "#E88A7A", 0.5), [0, 0, 0], 0.03).forEach((m) => { m.position.z += 0.09; m.children.length = 0; }); }
    if (e === "jaguar") { const o = this.mat(mezcla(r.c.piel, TINTA, 0.75)); for (const [a, q, z] of [[1.25, 1.2, 0.1], [1.5, 1.6, 0.12], [1.2, 1.95, 0.08], [1.9, 1.3, 0.12], [2.2, 1.75, 0.13], [2.6, 1.25, 0.13], [2.75, 2, 0.11], [1.8, 2.1, 0.1], [2.3, 0.85, 0.11]]) for (const s of [-1, 1]) this.pon(C, F.mancha(f, s * a, q, z), o, { borde: false, sombra: false }); }
    if (e === "llama") { oreja(1.3, 0.42, (s) => F.bloque(0.2, 0.56, 0.16, 2.2), p, [0, 0, -0.28], 0.14); if (!tapa) for (const [x, y, z, q] of [[0, 0.92, 0.12, 0.24], [-0.2, 0.86, 0.05, 0.2], [0.2, 0.86, 0.05, 0.2], [0, 0.8, 0.36, 0.2], [0, 0.9, -0.2, 0.22]]) this.pon(C, F.esfera(q), p, { p: [x, y, z] }); }
    if (e === "condor") { this.pon(C, F.malla(24, 14, (u, v) => { const a = u * 2 * PI, t = v, R = 0.25 * Math.sqrt(Math.max(0, 1 - t * t * 0.96)) * (1 - 0.2 * t); return [sin(a) * R * 0.85, -cos(a) * -R * 0.75 - 0.42 * t * t * t, 0.62 + t * 0.55]; }), "#F7E3B0", { p: [0, -0.16, 0] }); this.pon(C, F.bloque(0.26, 0.13, 0.4, 2.3), "#E8C98A", { p: [0, -0.36, 0.84] }); if (r.arriba !== "capucha") for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; this.pon(C, F.esfera(0.19), p2, { p: [sin(a) * 0.42, -f.d[1] * 0.9, cos(a) * 0.38] }); } if (!tapa) this.pon(C, F.bloque(0.14, 0.32, 0.5, 2.2), "#D9574A", { p: en(0, 0.25, 0.02) }); }
    if (e === "rana") oreja(0.62, 0.62, () => F.esfera(0.27), p, [0, 0, 0], 0.02);
    if (e === "alien" && !tapa) { oreja(0.9, 0.35, () => F.cilindro(0.035, 0.05, 0.4), p, [0, 0, -0.35], 0.16); oreja(0.98, 0.45, () => F.esfera(0.12), p2, [0, 0, 0], 0.42); }
    if (e === "alien") oreja(PI / 2, 1.5, () => F.bloque(0.14, 0.5, 0.3, 2), p, [0, 0, -0.5], 0.05);
    if (e === "dragon" || e === "diablillo") { oreja(1.1, 0.5, () => F.tubo((t) => 0.13 * (1 - t) + 0.012, [[0, -0.1, 0], [0.04, 0.14, 0], [0.02, 0.32, 0.04], [-0.06, 0.48, 0.08]].map((q) => q)), p2).forEach((m, i) => { if (i === 0) m.rotation.y = PI; }); oreja(PI / 2, 1.45, (s) => F.plana([[0, -0.14], [s * 0.42, 0.16], [0, 0.18]], 0.06), p, [0, 0.35, 0], -0.04); }
    if (e === "dragon" && !tapa) for (const q of [0.05, 0.5, 0.95, 1.4]) this.pon(C, F.cono(0.13, 0.24), p2, { p: en(PI, q, -0.03), r: [-q, 0, 0] });
    if (e === "robot") { oreja(PI / 2, 1.55, () => F.cilindro(0.17, 0.2, 0.16), p2, [0, 0, -PI / 2], 0.05); if (!tapa) { this.pon(C, F.cilindro(0.035, 0.05, 0.28), "#7C8794", { p: [0, f.d[1] + 0.1, 0] }); const b = this.pon(C, F.esfera(0.11), this.mat(r.c.piel2, "luz"), { p: [0, f.d[1] + 0.3, 0] }); this.vivos.push((t) => b.scale.setScalar(1 + 0.12 * sin(t * 3))); } }
    if (e === "lapiz") { if (!tapa) { this.pon(C, F.torneado([[0, 0.72], [0.19, 0.42], [0.2, 0.4], [0.6, -0.12], [0.55, -0.16], [0, -0.16]], 12), "#F2D3A0", { p: [0, f.d[1] * 0.86, 0] }); this.pon(C, F.cono(0.2, 0.32, 12), r.c.ropa, { p: [0, f.d[1] * 0.86 + 0.42, 0] }); } this.pon(C, F.casco(f, () => 0.0001 + 0.001, 0.0), p, { borde: false }); }
    if (e === "cacao" && !tapa) { this.pon(C, F.tubo(0.07, [[0, f.d[1] - 0.05, 0], [0.02, f.d[1] + 0.15, 0], [0.12, f.d[1] + 0.3, 0]]), "#8A5A35"); for (const s of [-1, 1]) this.pon(C, F.bloque(0.62, 0.06, 0.3, 2), p2, { p: [s * 0.32, f.d[1] + 0.1, 0], r: [0, s * 0.3, s * -0.35] }); }
    if (e === "volcan") { if (!tapa) { const L = this.mat(r.c.piel2, "luz"); this.pon(C, F.casco(f, (az) => 0.5 + 0.16 * cos(az * 5) + 0.1 * cos(az * 3 + 1), 0.05), L); const H = [0, 1, 2].map((i) => this.pon(C, F.esfera(0.2 + i * 0.05), "#FFFDF6", { p: [0, 1, 0], borde: true })); this.vivos.push((t) => H.forEach((m, i) => { const q = (t * 0.25 + i / 3) % 1; m.position.set(0.18 * sin(q * 5 + i), 0.95 + q * 0.75, 0); m.scale.setScalar(0.45 + sin(q * PI) * 0.65); })); } }
    if (e === "fantasma" && !tapa) this.pon(C, F.tubo((t) => 0.16 * (1 - t) + 0.02, [[0, 0.8, 0], [0.04, 1.0, 0], [0.2, 1.08, 0]]), p);
    const w = f.d[0] * 0.86, h = f.d[1] * 0.86, cara = (c) => this.lienzo(this.T, this.T, (x) => pintaCara(x, this.T, r, c)); this.caras = [cara(false), this.T > 300 ? cara(true) : null]; const m = this.guarda(new THREE.MeshStandardMaterial({ map: this.caras[0], transparent: true, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); if (e === "robot") { m.emissive = new THREE.Color("#ffffff"); m.emissiveMap = this.caras[0]; m.emissiveIntensity = 0.35; }
    this.carita = this.pon(C, F.parche(f, w, h, 0.006), m, { borde: false, sombra: false }); this.carita.renderOrder = 2;
  }

  /* Poses: brazos [afuera, adelante, codo hacia adentro, codo hacia adelante] izq/der, piernas [adelante, afuera], y lo demás */
  anima(t, quieto) {
    const S = (v, a = 1, f = 0) => sin(t * v + f) * a, P = { parado: () => ({ i: [0.32 + S(1.6, 0.03), 0, 0, 0.25], d: [0.32 + S(1.6, 0.03), 0, 0, 0.25] }), saludo: () => ({ i: [0.35, 0, 0, 0.25], d: [1.3, 0.5, -0.5 + S(6, 0.24), 0.35], cz: 0.05 }), heroe: () => ({ i: [0.95, 0, 1.75, 0.15], d: [0.95, 0, 1.75, 0.15], p: 0.14 }), celebra: () => ({ i: [1.5 + S(7, 0.14), 0.45, -0.4, 0.2], d: [1.5 + S(7, 0.14, 1), 0.45, -0.4, 0.2], y: abs(S(5, 0.13)), p: 0.08 }),
      baile: () => ({ i: [1.25 + S(4, 0.35), 0, -0.9 + S(4, 0.5), 0.2], d: [1.25 - S(4, 0.35), 0, -0.9 - S(4, 0.5), 0.2], gz: S(4, 0.09), gy: S(2, 0.35), y: abs(S(4, 0.08)), px: S(4, 0.3), p: 0.1, cz: S(4, -0.1) }), salto: () => ({ i: [1.45, 0.4, -0.35, 0.2], d: [1.6, 0.4, -0.35, 0.2], y: 0.42 + S(3, 0.1), px: 0.65, p: 0.12, gz: -0.07 }), flota: () => ({ i: [1.15 + S(1.4, 0.1), 0, -0.25, 0.2], d: [1.15 + S(1.4, 0.1, 1), 0, -0.25, 0.2], y: 0.42 + S(1.4, 0.1), px: 0.3, p: 0.14, gz: S(0.9, 0.06), gx: 0.08 }), piensa: () => ({ i: [0.5, 0.45, 1.1, 0.75], d: [0.5, 0.85, 0.75, 1.55], cz: -0.12, cx: 0.05 }) }[this.r.pose]();
    const pon = (b, [o, ad, ci, ca]) => { b.h.rotation.set(-ad, 0, b.s * o); b.codo.rotation.set(-ca, 0, -b.s * ci); }; pon(this.brazos[0], P.i); pon(this.brazos[1], P.d);
    const fan = this.r.especie === "fantasma", y = (P.y || 0) + (fan ? 0.12 + S(1.8, 0.06) : 0); this.enAire = P.y ? y : 0; this.cuerpo.position.y = y; this.cuerpo.rotation.set(P.gx || 0, P.gy || 0, P.gz || 0); const b = 1 + S(2.2, 0.008); this.tronco.scale.set(b, 1 / b, b); this.cab.rotation.set(P.cx || 0, 0, (P.cz || 0) + S(1.1, 0.02));
    this.piernas.forEach((q) => q.h.rotation.set(-(P.px || 0) * q.s, 0, q.s * (P.p || 0.03))); if (this.colita) this.colita.rotation.y = S(2.4, 0.16);
    if (this.caras[1]) { const c = !quieto && t % 4.3 > 4.15 ? 1 : 0; if (this.carita.material.map !== this.caras[c]) { this.carita.material.map = this.caras[c]; if (this.carita.material.emissiveMap) this.carita.material.emissiveMap = this.caras[c]; } }
    for (const v of this.vivos) v(t);
  }
  suelta() { this.grupo.removeFromParent(); for (const x of this.basura) x.dispose(); this.basura = []; }
}
export { mezcla, luz, TINTA };
