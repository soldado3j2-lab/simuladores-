/* La planta en 3D. Solo mira la simulación y la dibuja. Frente de la escena = +z, la banda va de izquierda a derecha.
   Lo quieto se junta en una malla por acabado, así una PC sencilla dibuja poco. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { COLOR, K, X, caja, bq, cil, tubo, unir, lienzoDe, rotulo, medirRotulos, soltar3d } from "./kit3d.js"; import { crearLinea3d } from "./linea3d.js"; import { crearEquipo3d } from "./equipo3d.js"; import { crearPrevenir3d } from "./prevenir3d.js";
export { COLOR };
import { M } from "./planta.js";
const H = 1.2, R = 2.6, BX = 2.6, HOMBRO = 2.05, L1 = 2.05, L2 = 2.15, MANO = 0.92, PZ = 0.78, GAB = { banda: [-3.1, 2.75], brazo: [-0.15, 2.75] };
export function crearMundo(lienzo, alTocar) {
  const W = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: "high-performance" }); W.toneMapping = THREE.NeutralToneMapping; W.shadowMap.enabled = true; W.shadowMap.type = THREE.PCFSoftShadowMap;
  const E = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.5, 120); E.background = new THREE.Color("#E9E5DB"); E.fog = new THREE.Fog("#E9E5DB", 34, 62);
  const pm = new THREE.PMREMGenerator(W); E.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; E.environmentIntensity = 0.5;
  const sol = new THREE.DirectionalLight("#FFF1D6", 2.7); sol.position.set(-6, 13, 8); sol.target.position.set(1, 0, 1); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03; Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 2, far: 34 }); E.add(sol, sol.target, new THREE.HemisphereLight("#EAF2FF", "#A79B86", 0.9));
  const st = (r, m, x = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r, metalness: m, ...x }), MAT = { pintura: st(0.36, 0.05), mate: st(0.85, 0), metal: st(0.3, 0.8), vidrio: st(0.08, 0.1, { transparent: true, opacity: 0.32, depthWrite: false }) };
  const pon = (padre, L, sombra = true) => { for (const [m, g] of unir(L)) { const q = new THREE.Mesh(g, MAT[m]); q.castShadow = sombra && m !== "vidrio"; q.receiveShadow = true; padre.add(q); } return padre; }, grupo = (padre, p = [0, 0, 0], L) => { const g = new THREE.Group(); g.position.set(...p); padre.add(g); if (L) pon(g, L); return g; };
  const foco = (padre, g, p, r = [0, 0, 0]) => { const m = new THREE.MeshStandardMaterial({ color: "#3A4A40", roughness: 0.35, emissive: "#000" }), q = new THREE.Mesh(g, m); q.position.set(...p); q.rotation.set(...r); padre.add(q); return (v, c = "#38E070") => { m.emissive.set(v ? c : "#000"); m.emissiveIntensity = v ? 1.6 : 0; m.color.set(v ? c : "#46514A"); }; };

  const planta1 = new THREE.Group(); E.add(planta1); /* la primera planta; las grandes se arman en linea3d.js */
  /* Piso de concreto con las líneas de seguridad pintadas */
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(44, 26).rotateX(-X), new THREE.MeshStandardMaterial({ roughness: 0.92, map: lienzoDe(2048, 1210, (x, w, h) => {
    const s = w / 44, a = (u) => (u + 22) * s, b = (v) => (v + 13) * s; x.fillStyle = "#D3CEC2"; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = i % 2 ? "#00000009" : "#ffffff14"; x.beginPath(); x.arc((i * 7919) % w, (i * 104729) % h, 1 + ((i * 31) % 12), 0, 7); x.fill(); }
    x.strokeStyle = "#B4AD9E"; x.lineWidth = 2; for (let i = -20; i <= 20; i += 4) { x.beginPath(); x.moveTo(a(i), 0); x.lineTo(a(i), h); x.stroke(); } for (let i = -12; i <= 12; i += 4) { x.beginPath(); x.moveTo(0, b(i)); x.lineTo(w, b(i)); x.stroke(); }
    x.strokeStyle = "#FFCF1A"; x.lineWidth = 0.17 * s; x.strokeRect(a(-7), b(-2.6), 15.9 * s, 6.8 * s); x.save(); x.beginPath(); x.arc(a(BX), b(0), 1.72 * s, 0, 7); x.clip(); x.fillStyle = "#FFCF1A"; x.fillRect(a(BX - 2), b(-2), 4 * s, 4 * s); x.strokeStyle = "#24272B"; x.lineWidth = 0.2 * s; for (let i = -8; i < 9; i++) { x.beginPath(); x.moveTo(a(BX + i * 0.5 - 2), b(2)); x.lineTo(a(BX + i * 0.5 + 2), b(-2)); x.stroke(); } x.beginPath(); x.arc(a(BX), b(0), 1.42 * s, 0, 7); x.fillStyle = "#C9C3B6"; x.fill(); x.restore();
  }) })); piso.receiveShadow = true; planta1.add(piso);

  /* ---------- Banda ---------- */
  const banda = grupo(planta1), B = COLOR.banda, xa = M.x0 - 0.75, xb = 0.8, largo = xb - xa, med = (xa + xb) / 2; banda.userData.robot = "banda";
  pon(banda, [
    ...[-0.62, 0.62].flatMap((z) => [[caja(largo + 0.3, 0.34, 0.1, 0.04), B, "pintura", [med, H - 0.13, z]], [bq(largo + 0.3, 0.05, 0.04), K.acero, "metal", [med, H + 0.12, z * 1.06]]]), [bq(largo, 0.16, 1.1), K.hierro, "mate", [med, H - 0.14, 0]],
    ...[xa, xb].map((x) => [cil(0.17, 0.17, 1.16), K.acero, "metal", [x, H - 0.17, 0], [X, 0, 0]]), ...[-5.3, -2.6, 0.1].flatMap((x) => [...[-0.52, 0.52].map((z) => [caja(0.16, H - 0.25, 0.14, 0.02), K.hierro, "pintura", [x, (H - 0.25) / 2, z]]), [bq(0.1, 0.1, 1.0), K.hierro, "pintura", [x, 0.42, 0]], ...[-0.52, 0.52].map((z) => [caja(0.3, 0.06, 0.28, 0.02), K.negro, "mate", [x, 0.03, z]])]),
    /* motor con aletas, y su caja de engranes */
    [cil(0.27, 0.27, 0.62), K.hierro, "pintura", [-0.75, 0.72, 0.98], [0, 0, X]], ...Array.from({ length: 7 }, (_, i) => [cil(0.31, 0.31, 0.025), K.hierro, "metal", [-0.98 + i * 0.075, 0.72, 0.98], [0, 0, X]]), [caja(0.34, 0.5, 0.44, 0.05), B, "pintura", [-0.26, 0.74, 0.96]], [caja(0.24, 0.16, 0.2, 0.03), K.negro, "mate", [-0.75, 1.02, 0.98]],
    /* tubo que da las piezas */
    ...[[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].map(([x, z]) => [bq(0.07, 3.0, 0.07), K.acero, "metal", [M.x0 + x, H + 2.0, z]]), ...[0.98, 2.2, 3.5].map((y) => [bq(1.1, 0.07, 1.1), y > 3 ? B : K.acero, y > 3 ? "pintura" : "metal", [M.x0, H + y, 0]]).slice(2), ...[-0.5, 0.5].flatMap((z) => [1.0, 2.3].map((y) => [bq(1.06, 0.07, 0.07), B, "pintura", [M.x0, H + y, z]])), [bq(0.98, 2.4, 0.02), K.vidrio, "vidrio", [M.x0, H + 2.2, 0.5]], [bq(0.02, 2.4, 0.98), K.vidrio, "vidrio", [M.x0 + 0.5, H + 2.2, 0]],
    /* postes de los dos sensores */
    ...[M.x0 + 0.62, 0.12].flatMap((x) => [[bq(0.07, 0.8, 0.05), K.acero, "metal", [x, H + 0.12, 0.72]], [caja(0.24, 0.3, 0.16, 0.03), K.amarillo, "pintura", [x, H + 0.42, 0.74]], [cil(0.05, 0.05, 0.05, 16), K.negro, "mate", [x, H + 0.44, 0.64], [X, 0, 0]], [bq(0.07, 0.7, 0.05), K.acero, "metal", [x, H + 0.1, -0.7]], [caja(0.14, 0.18, 0.08, 0.02), K.negro, "mate", [x, H + 0.44, -0.7]]]),
  ]);
  const tela = lienzoDe(128, 64, (x) => { x.fillStyle = "#33373B"; x.fillRect(0, 0, 128, 64); x.fillStyle = "#454A4F"; x.fillRect(0, 0, 10, 64); x.fillStyle = "#3B4044"; x.fillRect(64, 0, 4, 64); }); tela.wrapS = THREE.RepeatWrapping; tela.repeat.set(largo / 0.8, 1);
  const cinta = new THREE.Mesh(new THREE.PlaneGeometry(largo, 1.1).rotateX(-X), new THREE.MeshStandardMaterial({ map: tela, roughness: 0.8 })); cinta.position.set(med, H + 0.005, 0); cinta.receiveShadow = true; banda.add(cinta);
  const led = { ini: foco(banda, new THREE.SphereGeometry(0.055, 14, 10), [M.x0 + 0.62, H + 0.54, 0.83]), fin: foco(banda, new THREE.SphereGeometry(0.055, 14, 10), [0.12, H + 0.54, 0.83]) };

  /* ---------- Brazo ---------- */
  const brazo = grupo(planta1), O = COLOR.brazo; brazo.userData.robot = "brazo"; pon(brazo, [[cil(1.0, 1.1, 0.2, 48), K.negro, "pintura", [BX, 0.1, 0]], [cil(0.78, 0.92, 0.42, 48), K.hierro, "pintura", [BX, 0.41, 0]], ...Array.from({ length: 8 }, (_, i) => [cil(0.06, 0.06, 0.08, 6), K.acero, "metal", [BX + Math.cos(i * 0.785 + 0.4) * 0.98, 0.22, Math.sin(i * 0.785 + 0.4) * 0.98]])]);
  const gira = grupo(brazo, [BX, 0, 0], [[cil(0.7, 0.76, 0.5, 48), O, "pintura", [0, 0.9, 0]], [cil(0.77, 0.77, 0.06, 48), K.negro, "mate", [0, 0.65, 0]], [caja(0.9, 1.15, 0.24, 0.1), O, "pintura", [0.06, 1.62, 0.42]], [caja(0.9, 1.15, 0.24, 0.1), O, "pintura", [0.06, 1.62, -0.42]], [cil(0.42, 0.42, 1.14, 40), K.negro, "pintura", [0, HOMBRO, 0], [X, 0, 0]], [cil(0.26, 0.26, 1.2, 32), K.acero, "metal", [0, HOMBRO, 0], [X, 0, 0]], [caja(0.5, 0.7, 0.5, 0.08), K.hierro, "pintura", [0.62, 1.35, 0]]]);
  const a1 = grupo(gira, [0, HOMBRO, 0], [[caja(0.52, L1 + 0.3, 0.46, 0.16), O, "pintura", [0, L1 / 2, 0]], [caja(0.24, L1 - 0.7, 0.5, 0.06), K.negro, "mate", [0, L1 / 2, 0]], [cil(0.32, 0.32, 0.72, 36), K.negro, "pintura", [0, L1, 0], [X, 0, 0]], [cil(0.2, 0.2, 0.78, 28), K.acero, "metal", [0, L1, 0], [X, 0, 0]]]);
  const a2 = grupo(a1, [0, L1, 0], [[caja(0.62, 0.62, 0.52, 0.14), O, "pintura", [0, 0.05, 0]], [cil(0.15, 0.23, L2 - 0.4, 28), O, "pintura", [0, L2 / 2 + 0.15, 0]], [cil(0.21, 0.21, 0.5, 28), K.negro, "pintura", [0, L2, 0], [X, 0, 0]], [cil(0.13, 0.13, 0.55, 24), K.acero, "metal", [0, L2, 0], [X, 0, 0]], [tubo(0.045, [0.28, -0.1, 0.18], [0.42, 0.5, 0.2], [0.3, 1.3, 0.16], [0.14, L2 - 0.1, 0.1]), K.negro, "mate"]]);
  const mano = grupo(a2, [0, L2, 0], [[cil(0.13, 0.13, 0.36, 24), K.hierro, "pintura", [0, -0.22, 0]], [cil(0.24, 0.24, 0.08, 28), K.acero, "metal", [0, -0.4, 0]], [caja(1.16, 0.16, 0.34, 0.04), K.hierro, "pintura", [0, -0.5, 0]]]);
  const dedos = [-1, 1].map((s) => grupo(mano, [0, 0, 0], [[caja(0.12, 0.62, 0.3, 0.03), K.acero, "metal", [0, -0.84, 0]], [caja(0.05, 0.3, 0.32, 0.02), K.negro, "mate", [-s * 0.07, -0.98, 0]]])), ledPinza = foco(mano, new THREE.SphereGeometry(0.06, 14, 10), [0, -0.5, 0.2]);
  /* mesa de rodillos de la salida, y la caja donde caen las piezas */
  const mesa = grupo(planta1, [0, 0, R]); mesa.userData.robot = "brazo"; const m0 = 2.0, m1 = 6.55, HM = H; pon(mesa, [...[-0.58, 0.58].map((z) => [caja(m1 - m0, 0.2, 0.08, 0.03), K.amarillo, "pintura", [(m0 + m1) / 2, HM - 0.08, z]]), ...Array.from({ length: 19 }, (_, i) => [cil(0.09, 0.09, 1.08, 18), K.acero, "metal", [m0 + 0.14 + i * 0.236, HM - 0.09, 0], [X, 0, 0]]), ...[2.2, 6.2].flatMap((x) => [-0.5, 0.5].map((z) => [caja(0.12, HM - 0.18, 0.12, 0.02), K.hierro, "pintura", [x, (HM - 0.18) / 2, z]])), [bq(0.06, 0.5, 1.2), K.amarillo, "pintura", [m0 - 0.02, HM + 0.02, 0]],
    [caja(1.5, 0.08, 1.7, 0.02), "#8A5A34", "mate", [7.55, 0.1, 0]], ...[-0.8, 0.8].map((z) => [caja(1.5, 0.75, 0.07, 0.02), "#B9824F", "mate", [7.55, 0.5, z]]), ...[-0.72, 0.72].map((x) => [caja(0.07, 0.75, 1.6, 0.02), "#A87342", "mate", [7.55 + x, 0.5, 0]])]);

  /* ---------- El gabinete de cada robot, con su Arduino a la vista ---------- */
  const luzGab = {}, letrero = {}, gabinete = {};
  for (const r of ["banda", "brazo"]) {
    const [x, z] = GAB[r], c = COLOR[r], g = grupo(planta1, [x, 0, z]); gabinete[r] = g; g.userData.robot = r; g.rotation.y = 0;
    pon(g, [[caja(1.9, 1.3, 0.5, 0.06), K.blanco, "pintura", [0, 0.82, -0.1]], [caja(1.9, 0.18, 0.56, 0.04), c, "pintura", [0, 1.52, -0.1]], ...[-0.75, 0.75].map((q) => [bq(0.14, 0.2, 0.3), K.negro, "mate", [q, 0.1, -0.1]]), [bq(1.62, 0.72, 0.02), "#DAD5C8", "mate", [0, 0.6, 0.155]],
      [bq(0.86, 0.52, 0.03), K.placa, "pintura", [-0.28, 0.6, 0.18]], [bq(0.16, 0.16, 0.12), K.acero, "metal", [-0.66, 0.7, 0.24]], [bq(0.16, 0.12, 0.1), K.negro, "mate", [-0.66, 0.46, 0.23]], [bq(0.34, 0.09, 0.05), K.negro, "mate", [-0.12, 0.5, 0.21]], [bq(0.56, 0.055, 0.07), K.negro, "mate", [-0.16, 0.82, 0.22]], [bq(0.44, 0.055, 0.07), K.negro, "mate", [-0.1, 0.38, 0.22]],
      ...[0, 1, 2, 3].map((i) => [bq(0.1, 0.34, 0.08), i % 2 ? K.hierro : K.acero, "mate", [0.36 + i * 0.13, 0.6, 0.2]]), ...["#C62828", "#FFCF1A", "#2E7D4F"].map((q, i) => [tubo(0.016, [-0.02 + i * 0.09, 0.83, 0.26], [0.12 + i * 0.09, 0.93 - i * 0.02, 0.32], [0.38 + i * 0.13, 0.9, 0.3], [0.38 + i * 0.13, 0.74, 0.24]), q, "mate"]), [cil(0.05, 0.05, 0.3, 16), K.acero, "metal", [0.7, 1.75, -0.1]]]);
    luzGab[r] = foco(g, cil(0.13, 0.13, 0.22, 24), [0.7, 1.98, -0.1]); const t = new THREE.MeshBasicMaterial({ transparent: true }), q = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.34), t); q.position.set(0, 1.17, 0.156); g.add(q); letrero[r] = t;
    pon(g, r === "banda" ? [[tubo(0.05, [-0.6, 0.25, -0.3], [-0.6, 0.07, -0.8], [0.6, 0.06, -1.6], [2.3, 0.06, -1.7], [2.35, 0.6, -1.76]), K.negro, "mate"]] : [[tubo(0.06, [0.6, 0.25, -0.3], [0.8, 0.07, -0.7], [1.2, 0.07, -1.7], [1.9, 0.12, -2.3]), K.negro, "mate"]]);
  }
  const letras = () => { for (const r in letrero) { letrero[r].map = lienzoDe(512, 96, (x, w, h) => { x.fillStyle = COLOR[r]; x.font = '800 84px "Barlow Condensed", Arial Narrow, sans-serif'; x.textBaseline = "middle"; x.fillText(r.toUpperCase(), 18, h / 2 + 4); }); letrero[r].needsUpdate = true; } }; letras(); document.fonts?.load('800 84px "Barlow Condensed"').then(letras, () => {});

  /* Cables entre los dos Arduinos: se rehacen cuando cambian */
  const tira = grupo(planta1); let cables = [], firma = "";
  function tender(L) {
    const f = JSON.stringify(L); if (f === firma) return; firma = f; tira.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); tira.clear();
    cables = L.map((c, i) => { const [r, s] = c.de.split("."), [q, e] = c.a.split("."), p = (w, k) => [GAB[w][0] + 0.36 + (+k[1] - 1) * 0.13 + (k[0] === "e" ? 0.26 : 0), 0.36, GAB[w][1] + 0.26], A = p(r, s), Z = p(q, e), z = 3.55 + i * 0.22, m = new THREE.MeshStandardMaterial({ color: COLOR[r], roughness: 0.5, emissive: "#000" }), t = new THREE.Mesh(tubo(0.05, A, [A[0], 0.08, A[2] + 0.3], [(A[0] * 3 + Z[0]) / 4, 0.06, z], [(A[0] + Z[0] * 3) / 4, 0.06, z], [Z[0], 0.08, Z[2] + 0.3], Z), m); t.castShadow = true; tira.add(t); return { r, s, m }; });
  }

  /* ---------- Piezas ---------- */
  const forma = (peso) => pon(new THREE.Group(), peso < 0.5 ? [[caja(PZ, PZ, PZ, 0.06), "#59626B", "metal"], ...[-0.24, 0.24].map((x) => [bq(0.1, PZ + 0.02, PZ + 0.02), "#7D8790", "metal", [x, 0, 0]])] : [[caja(PZ, PZ, PZ, 0.1), "#F2B705", "pintura"], [caja(PZ + 0.03, 0.2, PZ + 0.03, 0.04), "#FFF6DA", "mate"]]);
  const PIE = { liv: forma(1), pes: forma(0.2) }, vivas = new Map(), copia = (peso) => { const g = PIE[peso < 0.5 ? "pes" : "liv"].clone(); planta1.add(g); return { g, cae: 1, y: 0 }; }, cola = grupo(planta1); let planta = null, L3 = null, cual = "", rots = [], rot1 = [], cerca = null, enCola = "";

  /* ---------- Cámara ---------- */
  const ctl = new OrbitControls(cam, lienzo); Object.assign(ctl, { enableDamping: true, enablePan: false, minPolarAngle: 0.35, maxPolarAngle: 1.4, minDistance: 9, maxDistance: 38, enableZoom: false }); lienzo.style.touchAction = "pan-y";
  let ancho = 0, alto = 0, lento = 0, calidad = Math.min(devicePixelRatio || 1, 1.5), portada = false;
  let quiere = null; function encuadrar(suave) {
    const asp = ancho / alto, an = portada && asp > 1.5 && !L3; let c = [an ? -2.6 : 1.0, 1.75, 0.9], w = 16.2, h = 6.6, s = portada ? [-0.36, 0.42, 1] : [-0.12, 0.58, 1];
    if (L3) { const [x, z, a] = L3.centro; c = [x, 1.5, z]; w = a; h = Math.max(7.4, a * 0.4); s = [-0.1, 0.72, 1]; if (L3.movil && portada) { s = [-0.16, 0.5, 1]; if (asp > 1.5) { c[0] -= a * 0.16; w *= 1.08; h *= 0.9; } } if (cerca && L3.robots[cerca]) { const q = L3.robots[cerca], g = q.g?.position; c = g ? [g.x, 1.8, g.z + q.dz * 0.4] : q.mira; w = q.p ? Math.min(a * 0.7, q.w + 2) : q.w + 3; h = 5.4; } }
    const d = Math.max(w / asp, h) / 2 / Math.tan((cam.fov * Math.PI) / 360), n = Math.hypot(...s), D = d * (an ? 1.18 : 1) + 2.6; const p = new THREE.Vector3(...c.map((v, i) => v + (s[i] / n) * D)), t = new THREE.Vector3(...c); ctl.maxDistance = Math.max(38, D * 1.3); E.fog.near = Math.max(34, D + 14); E.fog.far = Math.max(62, D * 2 + 24); if (suave) quiere = { p, t }; else { quiere = null; cam.position.copy(p); ctl.target.copy(t); ctl.update(); }
    const S = sol.shadow.camera, A = L3 ? L3.centro[2] * 0.62 : 11; if (S.right !== A) { sol.target.position.set(L3 ? L3.centro[0] : 1, 0, L3 ? L3.centro[1] : 1); sol.position.copy(sol.target.position).add(new THREE.Vector3(-7, 13 + A * 0.3, 7)); Object.assign(S, { left: -A, right: A, top: A * 0.8, bottom: -A * 0.8, far: 60 }); S.updateProjectionMatrix(); }
  }
  function medir() { const p = lienzo.parentElement; if (!p) return; const w = p.clientWidth, h = p.clientHeight; if (!w || !h || (w === ancho && h === alto)) return; ancho = w; alto = h; W.setPixelRatio(calidad); W.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); encuadrar(); }
  lienzo.addEventListener("dblclick", () => encuadrar(true)); ctl.addEventListener("start", () => (quiere = null)); const ray = new THREE.Raycaster(); let bajo = null; lienzo.addEventListener("pointerdown", (e) => { bajo = [e.clientX, e.clientY]; });
  lienzo.addEventListener("pointerup", (e) => { if (!bajo || Math.hypot(e.clientX - bajo[0], e.clientY - bajo[1]) > 6) return; const r = lienzo.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), cam); let o = ray.intersectObjects(L3 ? [L3.raiz] : [banda, brazo, mesa, gabinete.banda, gabinete.brazo], true).find((q) => !q.object.isSprite)?.object; while (o && !o.userData.robot) o = o.parent; if (o) alTocar(o.userData.robot); });

  /* La mano siempre mira al piso: los ángulos del hombro y del codo salen de la altura */
  function posar(giro, alt, pinza) {
    const y = H + PZ / 2 + MANO + 0.06 + alt * 1.55 - HOMBRO, d = Math.hypot(R, y), a = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), b = Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)), hom = Math.PI / 2 - Math.atan2(y, R) - a;
    gira.rotation.y = (giro * Math.PI) / 180; a1.rotation.z = hom; a2.rotation.z = Math.PI - b; mano.rotation.z = -(hom + Math.PI - b); dedos.forEach((q, i) => (q.position.x = (i ? 1 : -1) * (0.47 + (1 - pinza) * 0.12)));
  }
  function dibujar(dt) {
    medir(); if (!ancho || !planta) return; const p = planta, s = p.sal, ahora = performance.now(); if (quiere) { const k = Math.min(1, dt * 5); cam.position.lerp(quiere.p, k); ctl.target.lerp(quiere.t, k); if (cam.position.distanceTo(quiere.p) < 0.05) quiere = null; } medirRotulos(rots, alto, cam.fov); if (L3) { const g = L3.movil && cerca && L3.robots[cerca].g.position, x = g?.x, z = g?.z; L3.dibujar(p, dt); if (g) { const d = new THREE.Vector3(g.x - x, 0, g.z - z); cam.position.add(d); ctl.target.add(d); if (quiere) { quiere.p.add(d); quiere.t.add(d); } } } else dibujarUno(p, s, dt); pinta(dt, ahora);
  }
  function dibujarUno(p, s, dt) {
    tela.offset.x = -((p.avance / 0.8) % 1);
    posar(p.giro, p.alt, p.pinza); led.ini(p.lee("banda", "ini"), "#FF5A1F"); led.fin(p.lee("banda", "fin"), "#FF5A1F"); ledPinza(!!p.lleva, "#FF5A1F"); for (const r in luzGab) luzGab[r](!!s[r]?.luz); for (const c of cables) { const v = s[c.r]?.[c.s]; c.m.emissiveIntensity = v ? 0.45 : 0; c.m.color.set(v ? "#FFB020" : COLOR[c.r]); c.m.emissive.set(v ? "#FFA000" : "#000"); }
    for (const q of p.piezas) {
      let v = vivas.get(q.n); if (!v) { v = copia(q.peso); vivas.set(q.n, v); v.y = p.mi.puesta ? 0 : 1; } const g = v.g; v.y = Math.max(0, v.y - dt * 4); g.visible = true; g.rotation.set(0, 0, 0); const base = H + PZ / 2 + 0.01;
      if (q.e === "banda") g.position.set(q.x, base + v.y, 0); else if (q.e === "lleva") { const a = (p.giro * Math.PI) / 180; g.position.set(BX - Math.cos(a) * R, base + 0.05 + p.alt * 1.55, Math.sin(a) * R); g.rotation.y = a; v.p = g.position.clone(); }
      else if (q.e === "sale") { const u = Math.max(0, q.sx - 6.5); g.position.set(Math.min(q.sx, 7.5), base - Math.min(0.62, u * u * 1.5), R); g.rotation.z = -Math.min(0.5, u) * (u < 1 ? 1 : 0); const viejo = p.entregadas - q.k; if (q.sx > 7.4 && viejo > 0) g.position.set(7.25 + (q.k % 2) * 0.6, 0.55 - (viejo > 3 ? 0.4 : 0), R - 0.4 + (Math.floor(q.k / 2) % 2) * 0.8); }
      else { v.c = (v.c || 0) + dt; const de = v.p || new THREE.Vector3(M.borde, base, 0), y = Math.max(PZ / 2, de.y - 6 * v.c * v.c); g.position.set(de.x + (v.p ? 0 : Math.min(0.55, v.c)), y, de.z); g.rotation.set(0, 0, v.p ? Math.min(0.3, v.c) : -Math.min(1.57, v.c * 4)); }
    }
    const faltan = Math.min(3, p.mi.piezas - p.sale), f = faltan + ":" + p.sale; if (f !== enCola) { enCola = f; cola.clear(); for (let i = 0; i < faltan; i++) { const g = PIE[(p.mi.pesos?.[p.sale + i] ?? 1) < 0.5 ? "pes" : "liv"].clone(); g.position.set(M.x0, H + 1.45 + i * 0.8, 0); cola.add(g); } }
  }
  function pinta(dt, ahora) {
    ctl.update(); W.render(E, cam); /* si la PC no puede, baja la calidad sola */ const t = performance.now() - ahora; if ((dt > 0.045 || t > 30) && location.hash !== "#nitida") { if (++lento > 45 && calidad > 0.75) { calidad = calidad > 1 ? 1 : 0.75; lento = 0; ancho = 0; if (calidad < 1) W.shadowMap.enabled = false, E.traverse((o) => o.material && (o.material.needsUpdate = true)); } } else lento = Math.max(0, lento - 1);
  }
  /* Rótulos de la primera planta: dónde está cada sensor */
  const A1 = { banda: { ini: [M.x0 + 0.62, H + 0.95, 0.8], fin: [0.12, H + 0.95, 0.8] }, brazo: { quieto: [BX, 0.95, 0.95], tiene: [BX - 0.9, 5.3, 0] } }, N1 = { banda: [-2.9, 0.62, 0.9], brazo: [BX + 0.9, 2.7, 0.4] };
  function rotular(D, sel, col) { for (const q of rot1) soltar3d(q); rot1 = []; if (L3) return void (rots = L3.rotular(D, sel, true)); rots = []; if (!sel) return; for (const [k, c] of Object.entries(A1[sel])) { const q = rotulo(D[sel].ent[k].n, "#FFFFFF", "#24272B", 14); q.position.set(...c); planta1.add(q); rots.push(q); } rot1 = rots; }
  return { rotular, acercar(r) { cerca = r; if (ancho) encuadrar(true); }, usar(p) { const id = p.linea ? p.mi.planta : ""; if (id !== cual) { cual = id; L3?.soltar(); L3 = null; cerca = null; if (id) L3 = (!p.equipo ? crearLinea3d : id === "rescate" ? crearEquipo3d : crearPrevenir3d)(E, { MAT, pon, foco }, id); planta1.visible = !id; ancho = 0; } planta = p; if (L3) { L3.limpiar(); return; } enCola = ""; for (const v of vivas.values()) planta1.remove(v.g); vivas.clear(); tender(p.cables); const uno = p.mi.robots; gabinete.banda.visible = uno.includes("banda"); gabinete.brazo.visible = uno.includes("brazo"); }, tender, dibujar, poner(caja2, esPortada) { portada = esPortada; ancho = 0; caja2.prepend(lienzo); } };
}
