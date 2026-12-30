/* La fábrica en 3D. Solo mira la simulación y la dibuja; nunca la cambia.
   Todo lo que se repite va en mallas instanciadas: el número de llamadas de dibujo no crece con la fábrica. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MODELOS, PRODUCTOS, LUGAR, ENANG, TORRE, unir, bandaRecta, bandaCurva, C } from "./modelos.js"; import { NORIA, SUBIDA } from "./reales.js";
import { MODULOS, T, TARIMA, FRUTAS } from "./datos.js";
import { DIR, clave } from "./sim.js";
import { paisaje, adornosPared, afiche } from "./paisaje.js";
import { LIQUIDO } from "./modelosLeche.js"; import { parteProceso, altoGancho } from "./modelosProcesos.js"; import { ES_PROCESO } from "./procesos.js"; import { PRODUCTO } from "./mapa.js";
/* Decoración de cada fábrica: piso, ladrillo (r, g, b), zócalo, madera, pasto, copa y fruta de los árboles, letrero, cielo */
export const ESTILOS = {
  1: { piso: ["#F2DFC0", "#E7CDA6"], raya: "#D2B28766", muro: [188, 98, 78], junta: "#C9705A", zocalo: "#FFF1D8", madera: "#8F5631", base: ["#9A5F38", "#6E3F24"], pasto: "#A9D27E", copa: "#6FA35C", fruta: "#E59A2F", letrero: "#4A2716", cielo: "#F3D9BC" },
  2: { piso: ["#EFE6D6", "#C9B79C"], raya: "#A8957A55", muro: [70, 122, 104], junta: "#3C6C5B", zocalo: "#F6EBD6", madera: "#5B3A26", base: ["#6B4630", "#452B1C"], pasto: "#8FB57B", copa: "#4F8A56", fruta: "#C93A35", letrero: "#1F4A3A", cielo: "#D9E6DF" },
  3: { piso: ["#F7F1E2", "#CFE3E6"], raya: "#8FB4BC55", muro: [74, 142, 176], junta: "#3F7E9C", zocalo: "#FFF7E4", madera: "#C98A3F", base: ["#D79A4A", "#9A6528"], pasto: "#A8CF7C", copa: "#5FA04C", fruta: "#F7A325", letrero: "#17506E", cielo: "#DDEFF2" },
  4: { piso: ["#FFF8EE", "#F6CFD8"], raya: "#D99AA955", muro: [232, 150, 166], junta: "#D98497", zocalo: "#FFFBF2", madera: "#FFF1E0", base: ["#E8A9B5", "#B86A7C"], pasto: "#A6D8B4", copa: "#63B07A", fruta: "#8A5A38", letrero: "#8E3355", cielo: "#FBE6EA" },
  5: { piso: ["#F4E6CC", "#D9CCE8"], raya: "#A894C255", muro: [124, 100, 160], junta: "#6C5590", zocalo: "#FFF6E2", madera: "#C98F4E", base: ["#C08A52", "#80552E"], pasto: "#9FCB8C", copa: "#4F9A6A", fruta: "#F6BE2C", letrero: "#43306A", cielo: "#E6E0F2" },
  6: { piso: ["#F4F1E6", "#BFDCE0"], raya: "#7FAEB655", muro: [58, 126, 148], junta: "#2F6E84", zocalo: "#FFF8E8", madera: "#D8A35A", base: ["#DDB06C", "#A77A3C"], pasto: "#E9D7A4", copa: "#4FA06C", fruta: "#8A5A38", letrero: "#12475E", cielo: "#D3ECF2" },
  7: { piso: ["#F6F7F2", "#D3E3DC"], raya: "#94B5A755", muro: [120, 158, 128], junta: "#5E8F70", zocalo: "#FFFDF2", madera: "#B0814E", base: ["#8C6A48", "#5E4530"], pasto: "#9CCB74", copa: "#5C9E57", fruta: "#F6D13C", letrero: "#2B4F3C", cielo: "#DCEBF0" },
};
const TOPE = 200, U = 2, Y = 0.71;
const ESTADO = { trabaja: "#59E07A", espera: "#6FB8FF", atasco: "#FFB52E", averia: "#FF4632", nada: "#8C8780" };

export function crearMundo(lienzo) {
  const R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: "high-performance" });
  R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.0; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const E = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.5, 220);
  E.background = new THREE.Color("#F3D9BC"); E.fog = new THREE.Fog("#F3D9BC", 62, 130);
  const pm = new THREE.PMREMGenerator(R), amb = pm.fromScene(new RoomEnvironment(), 0.04).texture; E.environment = amb; E.environmentIntensity = 0.42;
  const cielo = new THREE.HemisphereLight("#DCE9FF", "#B07A52", 0.85), sol = new THREE.DirectionalLight("#FFE0B0", 2.75);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03; sol.shadow.radius = 4; E.add(cielo, sol, sol.target);
  const ctl = new OrbitControls(cam, lienzo); Object.assign(ctl, { enableDamping: true, dampingFactor: 0.09, minPolarAngle: 0.35, maxPolarAngle: 1.22, minAzimuthAngle: -0.35, maxAzimuthAngle: 1.75, minDistance: 9, maxDistance: 70, screenSpacePanning: false });

  /* Materiales: uno por acabado. El color va en los vértices */
  const cinta = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#3C3532"; x.fillRect(0, 0, 128, 128); x.fillStyle = "#48403C"; for (let i = 0; i < 4; i++) x.fillRect(i * 32, 0, 3, 128); x.strokeStyle = "#E3B04B"; x.lineWidth = 9; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(52, 42); x.lineTo(76, 64); x.lineTo(52, 86); x.stroke(); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
  const st = (r, m, extra = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r, metalness: m, ...extra });
  const MAT = { pintura: st(0.38, 0.05), mate: st(0.85, 0), jardin: new THREE.MeshLambertMaterial({ vertexColors: true, color: new THREE.Color(1.32, 1.32, 1.32) }), metal: st(0.32, 0.75), piedra: st(0.6, 0.15), choco: st(0.22, 0.05), vidrio: st(0.08, 0.3), liquido: st(0.12, 0), cristal: st(0.06, 0, { transparent: true, opacity: 0.42, depthWrite: false }), luz: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), estado: new THREE.MeshBasicMaterial({ toneMapped: false }), brasa: new THREE.MeshBasicMaterial({ toneMapped: false }), cinta: new THREE.MeshStandardMaterial({ map: cinta, roughness: 0.8, side: THREE.DoubleSide }) };
  const maquinas = new THREE.Group(), galpon = new THREE.Group(), prod = {}; E.add(maquinas, galpon);
  let lotes = {}, tam = { w: 10, h: 7 }, ms = [], sucio = 60, calidad = 0, sim = null, tema = null;
  const malla = (g, mat, sombra = true, n = TOPE) => { const m = new THREE.InstancedMesh(g, mat, n); m.count = 0; m.castShadow = sombra; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m; };
  for (const [k, p] of Object.entries(PRODUCTOS)) { prod[k] = unir(p).map((q) => malla(q.g, MAT[q.mat], true, TOPE * 2)); prod[k].forEach((m) => E.add(m)); }
  const humo = malla(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshLambertMaterial({ color: "#FFF6EA", transparent: true, opacity: 0.42, depthWrite: false }), false, 160); humo.receiveShadow = false; E.add(humo);

  /* Sombra de contacto pintada: apoya las máquinas en el piso aunque la PC no pueda con las sombras de verdad */
  const mancha = malla(new THREE.PlaneGeometry(2.9, 2.9).rotateX(-Math.PI / 2), (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 12, 32, 32, 32); g.addColorStop(0, "#3B1E0C88"); g.addColorStop(1, "#3B1E0C00"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }); })(), false); mancha.receiveShadow = false; E.add(mancha);

  /* Modelos de las máquinas; se rehacen solo al cambiar el color de la fábrica */
  
  /* Sombra pintada: las piezas fijas se oscurecen cerca del piso y por debajo, como en una maqueta de verdad. No cuesta nada al dibujar */
  const asentar = (g) => { const p = g.attributes.position, c = g.attributes.color, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const h = Math.min(1, Math.max(0, p.getY(i)) / 1.1), k = (0.62 + 0.38 * h * (2 - h)) * (n.getY(i) < -0.3 ? 0.7 : 1); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k * (0.97 + 0.03 * h), c.getZ(i) * k * (0.94 + 0.06 * h)); } return g; };
  let tono = "#3FA796";
  function pintar(color, fab = 1) {
    if (tema === color + fab) return; tema = color + fab; tono = color; fabU = fab; maquinas.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.dispose(); } }); maquinas.clear(); lotes = {};
    for (const [t, p] of Object.entries(MODELOS(color, fab))) lotes[t] = unir(p).map((q) => { if (!q.mov && !["estado", "brasa", "luz"].includes(q.mat)) asentar(q.g); const m = malla(q.g, MAT[q.mat], q.mat !== "estado" && q.mat !== "brasa" && q.mat !== "luz"); if (q.mat === "estado" || q.mat === "brasa") m.setColorAt(0, new THREE.Color()); m.userData = q; return m; });
    lotes.cinta.push(Object.assign(malla(bandaRecta(), MAT.cinta, false), { userData: { mov: "", mat: "cinta" } }));
    for (const [k, l] of [["curvaD", 1], ["curvaI", -1]]) lotes[k].push(Object.assign(malla(bandaCurva(l), MAT.cinta, false), { userData: { mov: "", mat: "cinta" } }));
    for (const l of Object.values(lotes)) maquinas.add(...l); if (ms.some((m) => !lotes[m.t])) ms = []; /* eran de otra fábrica: enseguida llega la nueva */ if (ms.length) ordenar();
    vagon();
  }
  const px = (x) => (x - (tam.w - 1) / 2) * U, pz = (y) => (y - (tam.h - 1) / 2) * U;
  const O = new THREE.Object3D(), H = new THREE.Object3D(), M4 = new THREE.Matrix4(), col = new THREE.Color();
  /* En la fábrica de leche, lo que sale de una máquina de leche líquida viaja por tubo; las fundas y gavetas, por cinta */
  const porTubo = (m, visto = new Set()) => { if (visto.has(m)) return false; visto.add(m); return sim.m.some((q) => q !== m && Math.abs(q.x - m.x) + Math.abs(q.y - m.y) === 1 && (sim.frente(q) === m || (q.t === "repartidor" && [1, 3].some((k) => sim.frente(q, (q.d + k) % 4) === m) && sim.frente(m) !== q)) && (q.t === "cisterna" ? !["barra", "caja"].includes(q.da) : LIQUIDO.includes(q.t) || (["cinta", "repartidor"].includes(q.t) && porTubo(q, visto)))); };
  const deCurva = (m) => (sim.fab === 7 && lotes.tubo && ["cinta", "repartidor"].includes(m.t) && porTubo(m) ? (m.t === "repartidor" ? "reparto" : ["tuboI", "tubo", "tuboD"][sim.forma(m) + 1]) : m.t !== "cinta" && m.t !== "linea" ? m.t : (m.t === "cinta" ? ["curvaI", "cinta", "curvaD"] : ["lineaI", "linea", "lineaD"])[sim.forma(m) + 1]);
  function ordenar() {
    for (const l of Object.values(lotes)) for (const q of l) q.count = 0;
    const cuenta = {};
    for (const m of ms) { m.forma = deCurva(m); m.i = cuenta[m.forma] = (cuenta[m.forma] ?? -1) + 1; if (m.i >= TOPE) continue; O.position.set(px(m.x), 0, pz(m.y)); O.rotation.set(0, -m.d * Math.PI / 2, 0); O.scale.setScalar(1); O.updateMatrix(); m.base = O.matrix.clone(); for (const q of lotes[m.forma]) { q.count = m.i + 1; q.setMatrixAt(m.i, m.base); q.instanceMatrix.needsUpdate = true; } }
    mancha.count = Math.min(ms.length, TOPE); ms.forEach((m, i) => { if (i < TOPE) { O.position.set(px(m.x), 0.02, pz(m.y)); O.rotation.set(0, 0, 0); O.scale.setScalar({ linea: 0.001, cinta: 0.85, lampara: 0.5, planta: 0.65 }[m.t] || 1); O.updateMatrix(); mancha.setMatrixAt(i, O.matrix); } }); mancha.instanceMatrix.needsUpdate = true;
    sucio = 30;
  }
  function usar(s) { sim = s; ms = s.m; ordenar(); }
  const suave = (k) => k * k * (3 - 2 * k), mez = (a, b, k) => a + (b - a) * k;
  /* Brazo: tres poses y se pasa de una a otra */
  const POSE = { reposo: [1.57, 0, 0], cinta: [2.4, 0, 0], caja: [0.8, 0, 0] };
  const poseBrazo = (m) => { const a = m.act, k = suave(m.k || 0); if (a === "tomar") return mezcla(m.pose0 || POSE.reposo, POSE.cinta, k); if (a === "poner") return mezcla(m.pose0 || POSE.cinta, POSE.caja, k); m.pose0 = m.poseU || POSE.reposo; return m.poseU || POSE.reposo; };
  const mezcla = (a, b, k) => a.map((v, i) => mez(v, b[i], k));
  const hijo = (padre, x, y, z, rx, ry, rz) => { H.position.set(x, y, z); H.rotation.set(rx, ry, rz); H.scale.setScalar(1); H.updateMatrix(); return new THREE.Matrix4().multiplyMatrices(padre, H.matrix); };
  const puntas = new Map(), ALCANCE = 0.66, ALTO = (a) => 0.72 + (a - TARIMA.cinta) * 0.01; // un grado de altura son 0,01: a los 50 pasa libre sobre el segundo piso
  /* Cortadora: de la tabla de 8 × 6 a la mesa, y dónde va la punta en este instante */
  const enTabla = (x, y) => [(x - 4) * 0.13, -(y - 3) * 0.13], PUNTA = (m) => { const q = m.punta || { x: 4, y: 3 }; if ((m.act !== "cortar" && m.act !== "ir") || !m.a0) return q; return { x: mez(m.de0.x, m.a0.x, m.k), y: mez(m.de0.y, m.a0.y, m.k) }; };
  function partes(m, dt, t) {
    if (m.t === "almacen") { /* el mismo brazo de dos huesos, pero apuntando a un lugar del estante o a la cinta */
      const k = suave(m.k || 0), q = m.pro ? { x: m.px, y: m.py, b: 1 - Math.min(1, m.py) } : m.act === "mover" ? { x: mez(m.de0.x, m.a0.x, k), y: mez(m.de0.y, m.a0.y, k), b: mez(m.de0.y ? 0 : 1, m.a0.y ? 0 : 1, k) } : m.enCinta ? { x: 2, y: 0, b: 1 } : { ...m.pos, b: 0 }, y = Math.max(1, q.y), X1 = mez((q.x - 2) * 0.6, 0.84 + (m.pro ? (q.x - 2) * 0.12 : 0), q.b), Z1 = mez(-0.2 - (y - 1) * 0.46, 0.06, q.b), baja = m.pro ? (m.pines.pinza && !m.hizo.pinza ? 1 : 0) : m.act === "pinza" ? Math.sin((m.k || 0) * Math.PI) : 0, Y1 = mez(0.65 + (y - 1) * 0.48, 0.72, q.b) + 0.5 - baja * 0.13 + (m.act === "mover" ? Math.sin(k * Math.PI) * 0.18 : 0);
      const R1 = 0.76, R2 = 0.62, dx = X1, dz = Z1 - 0.5, A = Math.min(1.34, Math.hypot(dx, dz)), h = Y1 - 1.52 + 0.1, D = Math.min(1.37, Math.hypot(A, h)), A1 = Math.acos((R1 * R1 + D * D - R2 * R2) / (2 * R1 * D)), A2 = Math.PI - Math.acos((R1 * R1 + R2 * R2 - D * D) / (2 * R1 * R2)), hh = Math.atan2(h, A) + A1;
      const torre = hijo(m.base, 0, 1.22, 0.5, 0, Math.atan2(-dz, dx), 0), hombro = hijo(torre, 0, 0.3, 0, 0, 0, hh), codo = hijo(hombro, R1, 0, 0, 0, 0, -A2), mano = hijo(codo, R2, 0, 0, 0, 0, A2 - hh); puntas.set(m, mano); return { torre, hombro, codo, mano };
    }
    if (m.t === "llenado") { m.chorro = mez(m.chorro || 0, m.abierta || m.resto > 2 ? 1 : 0, Math.min(1, dt * 24)); return { chorro: hijo(m.base, 0, m.chorro > 0.5 ? 0 : -9, 0, 0, 0, 0) }; }
    if (m.t === "tapado") { const c = m.cabeza || {}, k = m.pro ? m.h : m.act === "bajar" ? suave(m.k) : m.act === "subir" ? 1 - suave(m.k) : c.abajo ? 1 : 0; if (m.act === "sellar" || (m.pro && m.pines.giro)) m.rota = (m.rota || 0) - dt * 14; const M = hijo(m.base, 0, mez(1.5, 0.93, k), 0, 0, m.rota || 0, 0); puntas.set(m, M); return { cabezal: M }; }
    if (m.t === "revision" && m.pro) { const d = m.p2 > m.p1; return { empuja: hijo(m.base, 0, 0.8, d ? mez(-0.36, 0.1, m.p2) : mez(0.36, -0.1, m.p1), 0, d ? 0 : Math.PI, 0) }; }
    if (m.t === "revision") { const k = m.act === "botar" || m.act === "apartar" ? Math.sin((m.k || 0) * Math.PI) : 0; return { empuja: hijo(m.base, 0, 0.8, m.act === "botar" ? mez(0.36, -0.1, k) : mez(-0.36, 0.1, k), 0, m.act === "botar" ? Math.PI : 0, 0) }; }
    if (m.t === "enlatadora") { m.rota = (m.rota || 0) + (m.act === "enlatar" ? dt * 5 : 0); return { rueda: hijo(m.base, 0, 0.76, 0.79, 0, 0, m.rota) }; }
    if (m.t === "rayos") return { rayo: hijo(m.base, 0, m.act === "revisar" ? Math.sin(m.k * Math.PI * 6) * 0.15 - 0.06 : 0, 0, 0, 0, 0) };
    if (ES_PROCESO(m.t)) return parteProceso(m, dt, hijo);
    if (MODULOS[m.t].fuente) { /* cada fábrica recibe su materia prima con otro mecanismo: ver reales.js */
      const S = m.act === "soltar", k = m.k || 0, ida = S ? Math.sin(k * Math.PI) : 0; if (S) m.rota = (m.rota || 0) + dt; const r = m.rota || 0;
      if (fabU === 1) { const p = (r * 1.1) % NORIA; return { sube: hijo(m.base, 0, p, 0, 0, 0, 0), baja: hijo(m.base, 0, -p, 0, 0, 0, 0) }; }
      if (fabU === 2) return { vuelca: hijo(m.base, -0.56, 1.44, 0, 0, 0, -ida * 0.95) };
      if (fabU === 3) return { vuelca: hijo(m.base, -0.3, 1.34 + ida * 0.36, 0, 0, 0, -ida * 1.35) };
      if (fabU === 4) { const p = (r * 0.9) % SUBIDA.paso, a = Math.atan2(SUBIDA.y1 - SUBIDA.y0, SUBIDA.x1 - SUBIDA.x0); return { trepa: hijo(m.base, Math.cos(a) * p, Math.sin(a) * p, 0, 0, 0, 0) }; }
      return { empuja: hijo(m.base, ida * (fabU === 5 ? 0.42 : 0.86), 0, 0, 0, 0, 0) };
    }
    if (m.t === "cisterna") return { muestra: hijo(m.base, 0, m.mues || m.act === "bombear" || m.act === "devolver" ? 0 : m.act === "muestra" ? -0.24 * (1 - m.k) : -9, 0, 0, 0, 0) };
    if (m.t === "tina") { m.rota = (m.rota || 0) + (m.act === "tina" ? dt * 3 : 0); return { aspa: hijo(m.base, 0, 0, 0, 0, m.rota, 0) }; }
    if (m.t === "descremadora") { m.rota = (m.rota || 0) + dt * 24 * (m.rev || 0); return { tazon: hijo(m.base, 0, 0, 0, 0, m.rota, 0) }; }
    if (m.t === "pasteurizador") { m.giroP = mez(m.giroP || 0, m.valv ? 0 : 1, Math.min(1, dt * 14)); const h = Math.max(0.02, Math.min(1, ((m.temp ?? 60) - 20) / 80)) * 0.52; return { valvula: hijo(m.base, 0.66, 1.44, 0, 0, m.giroP * Math.PI / 2, 0), mercurio: new THREE.Matrix4().multiplyMatrices(m.base, new THREE.Matrix4().makeScale(1, h, 1).setPosition(-0.44, 0.72 + h / 2, 0.81)) }; }
    if (m.t === "enfundadora") { const c = m.act === "sellar" ? Math.sin(m.k * Math.PI) : 0, a = 0.15 * (1 - c), h = Math.max(0.001, (m.ml || 0) / 1000) * 0.44; return { mordA: hijo(m.base, 0.1 + a, 0.84, 0, 0, 0, 0), mordB: hijo(m.base, 0.1 - a, 0.84, 0, 0, 0, 0), lamina: hijo(m.base, 0, m.lam ? 0 : m.act === "bajar" ? 0.4 * (1 - m.k) : -9, 0, 0, 0, 0), funda: m.lam && m.ml > 20 ? new THREE.Matrix4().multiplyMatrices(m.base, new THREE.Matrix4().makeScale(1, h, 1).setPosition(0.1, 0.9 + h / 2, 0)) : hijo(m.base, 0, -9, 0, 0, 0, 0) }; }
    if (m.t === "horno") { m.rota = (m.rota || 0) + (m.fuego ? dt * 2.6 : 0); return { bola: hijo(m.base, 0, 1.42, 0, 0, 0, -m.rota), tambor: hijo(m.base, 0, 1.22, 0.47, 0, 0, -m.rota) }; }
    if (m.t === "molino") { if (m.act === "girar") m.rota = (m.giros + suave(m.k)) * Math.PI * 2; const g = m.rota || 0; return { rueda: hijo(m.base, 0, 0, 0, 0, -g, 0), volante: hijo(m.base, 0, 1.14, 0.5, 0, 0, -g), eje: hijo(m.base, 0, 1.22, 0, g, 0, 0) }; }
    if (m.t === "moldeadora") return { boquilla: hijo(m.base, 0, m.act === "llenar" ? -Math.sin(m.k * Math.PI) * 0.42 : 0, 0, 0, 0, 0) };
    if (m.t === "dosificadora") { const k = suave(m.k || 0), a = LUGAR.molde(m.act === "ir" ? mez(m.de0, m.a0, k) : m.molde || 1); m.chorro = mez(m.chorro || 0, m.abierta ? 1 : 0, Math.min(1, dt * 22)); O.position.set(a, 0, 0); return { carro: hijo(m.base, a, 0, 0, 0, 0, 0), chorro: hijo(m.base, a, 0, 0, 0, 0, 0).multiply(new THREE.Matrix4().makeScale(Math.max(0.001, m.chorro), 1, 1).setPosition(0, m.chorro > 0.02 ? 0 : -9, 0)) }; }
    if (m.t === "brazoxy") {
      const k = suave(m.k || 0), L = (q) => LUGAR.caja(q.x, q.y), q = m.pos || { x: 0, y: 1.5 }; let [a, b] = L(m.pro ? { x: m.px, y: mez(1.5, m.py, Math.min(1, m.px)) } : q); if (m.act === "mover") { const u = L(m.de0), v = L(m.a0); a = mez(u[0], v[0], k); b = mez(u[1], v[1], k); }
      const y = mez(1.36, 0.78, m.pro ? m.h : m.act === "bajar" ? k : m.act === "subir" ? 1 - k : m.abajo ? 1 : 0), pinza = hijo(m.base, a, y, b, 0, 0, 0); puntas.set(m, pinza); return { puente: hijo(m.base, a, 0, 0, 0, 0, 0), carro: hijo(m.base, a, 0, b, 0, 0, 0), pinza };
    }
    if (m.t === "brazoang") { /* dos huesos: con el alcance fijo y la altura pedida salen los ángulos del hombro y del codo */
      const k = suave(m.k || 0), g = m.act === "girar" && m.a1 ? { b: mez(m.a0.b, m.a1.b, k), a: mez(m.a0.a, m.a1.a, k) } : m.ang, R1 = 0.76, R2 = 0.62, h = ALTO(g.a) + 0.42 - 1.35, D = Math.hypot(ALCANCE, h), A1 = Math.acos((R1 * R1 + D * D - R2 * R2) / (2 * R1 * D)), A2 = Math.PI - Math.acos((R1 * R1 + R2 * R2 - D * D) / (2 * R1 * R2)), hh = Math.atan2(h, ALCANCE) + A1;
      const torre = hijo(m.base, 0, 1.03, 0, 0, Math.PI + (g.b * Math.PI) / 180, 0), hombro = hijo(torre, 0, 0.32, 0, 0, 0, hh), codo = hijo(hombro, R1, 0, 0, 0, 0, -A2), mano = hijo(codo, R2, 0, 0, 0, 0, A2 - hh); puntas.set(m, mano); return { torre, hombro, codo, mano };
    }
    if (m.t === "paletizador") {
      const n = (m.tarima || []).length, s = [0.42, n % 2 ? 0.21 : -0.21, 0.82 + (n >> 1) * 0.2], e = [-0.66, 0, 0.92], P = [[0, e[0], 0, 1.45], [0.2, ...e], [0.4, e[0], 0, 1.45], [0.6, s[0], s[1], 1.45], [0.75, ...s], [0.85, s[0], s[1], 1.45], [1, e[0], 0, 1.45]], k = m.act === "apilar" ? m.k : 0; let i = 0; while (i < 5 && k > P[i + 1][0]) i++; const u = suave((k - P[i][0]) / (P[i + 1][0] - P[i][0])), [x, z, y] = [1, 2, 3].map((q) => mez(P[i][q], P[i + 1][q], u));
      const pinza = hijo(m.base, x, y, z, 0, 0, 0); puntas.set(m, pinza); m.lleno = k < 0.2 ? 0 : k < 0.75 ? 1 : 2; m.sitio = s; return { carro: hijo(m.base, x, 0, 0, 0, 0, 0), pinza0: hijo(m.base, x, 0, z, 0, 0, 0), pinza };
    }
    if (m.t === "congelador") { m.rota = (m.rota || 0) - (m.motor ? dt * 11 : 0); const e = 0.2 + Math.min(1, (m.escarcha || 0) / 100) * 0.8; return { rueda: hijo(m.base, 0, 1.05, 0.81, 0, 0, m.rota), hielo: hijo(m.base, 0, 1.05, 0.72 + e * 0.02, 0, 0, 0).multiply(new THREE.Matrix4().makeScale(1, 1, e)) }; }
    if (m.t === "meson") { m.rota = (m.rota || 0) + (m.act === "pelar" ? dt * 14 : 0); const k = m.act === "pelar" ? 1 : m.act === "cortar" ? Math.sin((m.k || 0) * Math.PI) * 1.2 : m.act === "pepas" ? 0.6 : 0; m.filo = mez(m.filo || 0, k, Math.min(1, dt * 18)); m.chorro = mez(m.chorro || 0, m.act === "lavar" ? 1 : 0, Math.min(1, dt * 22)); return { cuchilla: hijo(m.base, -m.filo * 0.22, m.act === "cortar" ? -0.16 * k : 0, 0, 0, 0, 0), chorro: hijo(m.base, 0, m.chorro > 0.5 ? 0 : -9, 0, 0, 0, 0) }; }
    if (m.t === "peladora") { m.rota = (m.rota || 0) + (m.act === "preparar" ? dt * 9 : 0); return { rueda: hijo(m.base, 0, 1.34, 0.72, 0, 0, m.rota) }; }
    if (m.t === "capas") { const i = m.act === "capa" ? Object.keys(FRUTAS).indexOf(m.pone) - 2 : 0; m.emp = mez(m.emp || 0, m.act === "capa" ? 1 : 0, Math.min(1, dt * 20)); return { boquilla: hijo(m.base, i * 0.02, -m.emp * 0.16, 0, 0, 0, 0) }; }
    if (m.t === "troqueladora") { const k = m.act === "troquelar" ? m.k : 0, y = k < 0.3 ? 0 : k < 0.45 ? (k - 0.3) / 0.15 : k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; return { prensa: hijo(m.base, 0, -y * 0.52, 0, 0, 0, 0) }; }
    if (m.t === "cortadora") { const p = PUNTA(m), [x, z] = enTabla(p.x, p.y); m.abajo2 = mez(m.abajo2 || 0, m.act === "cortar" ? 1 : 0, Math.min(1, dt * 20)); return { puente: hijo(m.base, x - 0.04, 0, 0, 0, 0, 0), carro: hijo(m.base, x - 0.04, 0, z, 0, 0, 0), punta: hijo(m.base, x - 0.04, -m.abajo2 * 0.045, z, 0, 0, 0) }; }
    if (m.t === "pintadora") { const c = m.act === "pintar" ? m.color : 0; return Object.fromEntries([1, 2, 3].map((i) => ["chorro" + i, hijo(m.base, 0, c === i ? 0 : -9, 0, 0, 0, 0)])); }
    if (m.t === "ventilador") { m.rota = (m.rota || 0) + (m.act === "secar" ? dt * 16 : dt * 1.2 * (m.item || m.dentro ? 1 : 0)); return { rueda: hijo(m.base, 0, 1.62, -0.46, 0, 0, m.rota) }; }
    if (m.t === "clasificadora") { const g = m.act === "empujar" ? { 0: 0, 1: 1, 3: -1 }[m.hacia] : 0; m.giroP = mez(m.giroP || 0, g, Math.min(1, dt * 16)); m.emp = mez(m.emp || 0, m.act === "empujar" ? m.k : 0, Math.min(1, dt * 20)); return { paleta: hijo(m.base, 0, 0, 0, 0, -m.giroP * Math.PI / 2, 0).multiply(new THREE.Matrix4().makeTranslation(m.emp * 0.5, 0, 0)) }; }
    if (m.t === "tanque") { m.chorro = mez(m.chorro || 0, m.act === "botella" ? 1 : 0, Math.min(1, dt * 22)); const h = Math.max(0.01, (m.nivel || 0) / 100) * 1.5; return { jugo: new THREE.Matrix4().multiplyMatrices(m.base, new THREE.Matrix4().makeScale(1, h, 1).setPosition(0, 0.62, 0)), chorro: hijo(m.base, 0, m.chorro > 0.5 ? 0 : -9, 0, 0, 0, 0) }; }
    if (m.t === "robot") { const r = m.rob; if (!r) return {}; H.position.set(px(r.x), m.ent && sim.estacion(m) === 1 ? 0.1 : 0.02, pz(r.y)); H.rotation.set(0, -r.a, 0); H.scale.setScalar(1.3); H.updateMatrix(); const c = H.matrix.clone(); puntas.set(m, c); return { carro: c }; }
    if (m.t === "repartidor") { const obj = { 0: 0, 1: 1, 3: -1 }[((m.sale ?? m.d) - m.d + 4) % 4] * Math.PI / 2; m.rota = (m.rota || 0) + (-obj - (m.rota || 0)) * Math.min(1, dt * 9); return { disco: hijo(m.base, 0, 0, 0, 0, m.rota, 0) }; }
    if (m.t === "camion") { m.golpe = Math.max(0, (m.golpe || 0) - dt * 3.2); return { furgon: hijo(m.base, 0, -Math.sin(m.golpe * Math.PI) * 0.07, 0, 0, 0, Math.sin(m.golpe * Math.PI * 2) * 0.012) }; }
    if (m.t === "brazo") {
      if (m.act !== m.actU) { m.pose0 = m.poseU || POSE.reposo; m.actU = m.act; } const [g] = (m.poseU = poseBrazo(m));
      const lev = m.act === "tomar" || m.act === "poner" ? Math.sin((m.k || 0) * Math.PI) * 0.45 : 0;
      const torre = hijo(m.base, 0, 0.82, -0.55, 0, -g, 0), hom = hijo(torre, 0, 0.34, 0, 0, 0, 1.0 + lev * 0.5), codo = hijo(hom, 0.76, 0, 0, 0, 0, -1.72 + lev * 0.3), mano = hijo(codo, 0.62, 0, 0, 0, 0, 0.72 - lev * 0.8); puntas.set(m, mano); return { torre, hombro: hom, codo, mano };
    }
    return {};
  }
  const el = (e) => (!sim || sim.fab === 1 ? e : sim.fab === 2 ? "c" + e : sim.fab === 4 ? (prod["h" + e] ? "h" + e : "h" + (e === "tostado" || e === "quemado" ? "grano" : e.split("_")[0])) : sim.fab === 5 ? (prod[e.replace("mojada", "barra").replace(/^/, "t")] ? "t" + e.replace("mojada", "barra") : e === "quemado" ? "tquemado" : "tgrano") : sim.fab === 7 ? "m" + (prod["m" + e] ? e : e === "tostado" ? "grano" : prod["m" + e.split("_")[0]] ? e.split("_")[0] : "grano") : sim.fab === 6 ? "l" + (prod["l" + e] ? e : "grano") : "j" + (e === "grano" || e === "tostado" ? "madura" : e === "quemado" ? "mala" : e));
  const pone = (tipo, x, y, z, ry = 0, s = 1) => { for (const q of prod[el(tipo)]) { if (q.count >= TOPE * 2) return; O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.setScalar(s); O.updateMatrix(); q.setMatrixAt(q.count++, O.matrix); } };
  const poneM = (tipo, M) => { for (const q of prod[el(tipo)]) if (q.count < TOPE * 2) q.setMatrixAt(q.count++, M); };
  const enPinza = (e, m, y) => { H.position.set(0, y, 0); H.rotation.set(0, 0, 0); H.scale.setScalar(0.56); H.updateMatrix(); poneM(e, M4.multiplyMatrices(puntas.get(m), H.matrix)); };
  const local = (m, x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(m.base);
  let tHumo = 0; const bocanadas = [], APILA = { brazoang: 1, paletizador: 1 }, CAJA = 0.56;
  function actores(dt, t, corre) {
    for (const l of Object.values(prod)) for (const q of l) q.count = 0;
    for (const m of ms) {
      if (m.i >= TOPE) continue; const P = partes(m, dt, t);
      for (const q of lotes[m.forma]) { const { mov, mat } = q.userData; if (mov && P[mov]) { q.setMatrixAt(m.i, P[mov]); q.instanceMatrix.needsUpdate = true; } if (mat === "estado") { q.setMatrixAt(m.i, hijo(m.base, 0, (corre && TORRE[m.est]) || 0, 0, 0, 0, 0)); q.instanceMatrix.needsUpdate = true; q.setColorAt(m.i, col.set(corre ? ESTADO[m.est] : ESTADO.nada)); q.instanceColor.needsUpdate = true; } if (mat === "brasa") { m.calor = m.t === "pasteurizador" ? (m.vap || 0) / 100 : m.t === "hornop" ? Math.min(1, (m.resist || 0) / 70) : m.t === "hornoe" ? Math.min(1, Math.max(0, (m.temp - 25) / 150)) : (m.calor || 0) + ((m.fuego ? 1 : 0) - (m.calor || 0)) * Math.min(1, dt * 7); q.setColorAt(m.i, col.set("#3A1D12").lerp(new THREE.Color(m.tueste > T.tuesteMax || m.temp > (m.t === "hornop" ? 64 : m.t === "pasteurizador" ? 80 : 190) ? "#FF3B1A" : "#FFA02B"), m.calor * (0.86 + 0.14 * Math.sin(t * 17 + m.i)))); q.instanceColor.needsUpdate = true; } }
      if (m.item) { /* en la cinta: entra desde el lado de donde vino y sale por el frente */
        const p = m.p, d = m.t === "repartidor" && p > 0.5 && m.sale !== undefined ? m.d : m.d, a = DIR[m.de ?? m.d], b = DIR[d]; let x, z;
        if (m.t === "repartidor") { const k = Math.min(p, 0.5) * 2 - 1; x = a[0] * k; z = a[1] * k; }
        else if (m.de === undefined || m.de === m.d) { x = b[0] * (p * 2 - 1); z = b[1] * (p * 2 - 1); }
        else { const w = p * Math.PI / 2, ce = [b[0] - a[0], b[1] - a[1]]; x = ce[0] - b[0] * Math.cos(w) + a[0] * Math.sin(w); z = ce[1] - b[1] * Math.cos(w) + a[1] * Math.sin(w); }
        const giro = -Math.atan2(b[1], b[0]); pone(clave(m.item), px(m.x) + x, Y, pz(m.y) + z, giro);
      }
      if (m.ent.length && m.t !== "robot") { const v = local(m, m.t === "brazo" || m.t === "brazoxy" ? -0.62 : APILA[m.t] ? -0.66 : -0.86, 0.72, 0); pone(clave(m.ent[0]), v.x, v.y, v.z, -m.d * Math.PI / 2, m.act === "recibir" ? 1 - m.k * 0.9 : APILA[m.t] ? CAJA : 0.86); }
      if (m.act === "entregar" && m.saca) { const v = local(m, 0.4 + m.k * 0.6, 0.76, 0), e = m.saca; pone(e, v.x, v.y, v.z, -m.d * Math.PI / 2, 0.5 + m.k * 0.5); }
      if (m.act === "soltar") { const q = SUBIDA, f = fabU === 4 && !/^(caja|barra|pasta|pulpa)/.test(m.saca), v = f && m.k < 0.7 ? local(m, mez(q.x0, q.x1, m.k / 0.7), mez(q.y0, q.y1, m.k / 0.7) + 0.1, 0) : f ? local(m, mez(0.5, 1.05, (m.k - 0.7) / 0.3), mez(1.7, 0.76, ((m.k - 0.7) / 0.3) ** 2), 0) : local(m, 0.3 + m.k * 0.85, 0.98 - m.k * 0.22, 0); pone(m.saca || "grano", v.x, v.y, v.z, -m.d * Math.PI / 2, 0.5 + m.k * 0.5); }
      if (m.t === "moldeadora") for (let i = 0; i < (m.moldes || 0); i++) { const v = local(m, i % 2 ? 0.3 : -0.3, 0.8, i > 1 ? 0.22 : -0.22); pone(m.dentro && m.dentro.fr ? clave({ e: "barra", fr: m.dentro.fr }) : "barra", v.x, v.y, v.z, -m.d * Math.PI / 2, 0.86); }
      if ((m.t === "clasificadora" || m.t === "camara") && m.dentro && m.act !== "entregar") { const k = m.act === "empujar" ? m.k : 0, [a, b] = [[1, 0], [0, 1], [0, 0], [0, -1]][m.act === "empujar" ? m.hacia : 0], v = local(m, a * k * 0.95, 0.72, b * k * 0.95); pone(clave(m.dentro), v.x, v.y, v.z, -m.d * Math.PI / 2, 0.92); }
      if (m.t === "cortadora" && m.dentro) {
        const v = local(m, 0, 0.72, 0), gi = -m.d * Math.PI / 2; pone("lamina", v.x, v.y, v.z, gi, 1); const p = PUNTA(m), raya = (x, y, a, b) => { const [x0, z0] = enTabla(x, y), [x1, z1] = enTabla(a, b), n = Math.hypot(x1 - x0, z1 - z0); if (n < 0.01) return; H.position.set((x0 + x1) / 2, 0.754, (z0 + z1) / 2); H.rotation.set(0, -Math.atan2(z1 - z0, x1 - x0), 0); H.scale.set(n, 1, 1); H.updateMatrix(); poneM("corte", M4.multiplyMatrices(m.base, H.matrix)); };
        for (const [x, y, a, b] of m.cortes) raya(x, y, x + a, y + b); if (m.act === "cortar") raya(m.de0.x, m.de0.y, p.x, p.y);
      }
      if (m.t === "almacen") { (m.np ? m.estante || [] : Array(6).fill({ e: "grano" })).forEach((o, i) => { if (!o) return; const v = local(m, (i % 3 - 1) * 0.6, i > 2 ? 1.13 : 0.65, i > 2 ? -0.66 : -0.2); pone(clave(o), v.x, v.y, v.z, 0, 0.95); }); if (m.mano) { H.position.set(0, -0.36, 0); H.rotation.set(0, 0, 0); H.scale.setScalar(0.95); H.updateMatrix(); poneM(clave(m.mano), M4.multiplyMatrices(puntas.get(m), H.matrix)); } }
      if (m.lat) { const o = m.lat, u = m.pro && m.t === "revision" ? m.p2 * 0.95 - m.p1 * 0.8 : m.act === "botar" ? -m.k * 0.8 : m.act === "apartar" ? m.k * 0.95 : 0, v = local(m, (m.pp - 0.5) * 1.8, 0.71, u); pone(clave(o.tapada && o.e !== "barra" ? { ...o, e: "barra" } : o.e === "grano" && o.peso > 25 ? { ...o, e: "llena" } : o), v.x, v.y, v.z, -m.d * Math.PI / 2, 1); }
      if (m.t === "tapado" && m.cabeza && m.cabeza.tapa) { H.position.set(0, -0.05, 0); H.rotation.set(0, 0, 0); H.scale.setScalar(1); H.updateMatrix(); poneM("tapa", M4.multiplyMatrices(puntas.get(m), H.matrix)); }
      if (["pintadora", "ventilador", "hornop"].includes(m.t) && m.dentro) { const v = local(m, 0, 0.72, 0); pone(clave(m.dentro.col ? { ...m.dentro, e: "barra" } : m.dentro), v.x, v.y, v.z, -m.d * Math.PI / 2, 1.1); }
      if (m.t === "lavadora" && m.dentro) { const v = local(m, 0, 0.9, 0); pone(clave(m.dentro), v.x, v.y + (m.motor ? Math.sin((m.rota || 0) * 3) * 0.02 : 0), v.z, (m.rota || 0) * 0.4, 1.1); }
      if (m.t === "lijadora" && m.dentro) { const v = local(m, 0, 0.73, 0); pone(clave(m.dentro), v.x, v.y, v.z, -m.d * Math.PI / 2, 1.1); }
      if (m.t === "banadora" && m.dentro) { H.position.set(0, altoGancho(m) - 0.3, 0.16); H.rotation.set(0, Math.PI / 2, -Math.PI / 2); H.scale.setScalar(0.9); H.updateMatrix(); poneM(clave(m.capa > 0.3 ? { ...m.dentro, ban: 1 } : m.dentro), M4.multiplyMatrices(m.base, H.matrix)); }
      if (m.t === "autoclave") (m.canasta || []).forEach((o, i) => { const v = local(m, i % 2 ? 0.24 : -0.24, 0.94, i > 1 ? -0.32 : 0.26); pone(clave(o), v.x, v.y, v.z, -m.d * Math.PI / 2, 1); });
      if (m.t === "troqueladora" && m.dentro) { const v = local(m, 0, 0.73, 0); if (m.act === "troquelar" && m.k > 0.5) pone("pieza_" + m.pone, v.x, v.y, v.z, -m.d * Math.PI / 2, 1.1); else pone("lamina", v.x, v.y, v.z, -m.d * Math.PI / 2, 0.86); }
      if (m.t === "meson" && m.dentro) { const o = m.dentro, e = (o.cascara <= 0 ? "pelada_" : "una_") + o.fr, s = m.act === "recibir" ? 1 : 1.35; if (o.cortada && FRUTAS[o.fr].fuerza) for (const d of [-0.15, 0.15]) { const v = local(m, d, 0.78, 0.08); pone(e, v.x, v.y, v.z, d * 9, s * 0.72); } else { const v = local(m, 0, 0.78, 0.08); pone(e, v.x, v.y, v.z, m.rota || 0, s); } }
      if (m.t === "capas" && m.capas) m.capas.forEach((c, i) => { const v = local(m, 0, 0.75 + i * 0.076, 0.14); pone("capa_" + c.fr, v.x, v.y, v.z, -m.d * Math.PI / 2, 1); });
      if (m.t === "tanque") { if (m.act === "botella") { const v = local(m, 0.9, 0.72, 0); pone("barra", v.x, v.y, v.z, 0, 0.5 + m.k * 0.45); } if (m.jarra > 0) { const v = local(m, -0.86, 0.72, 0); pone("pasta", v.x, v.y + 0.2, v.z, -m.d * Math.PI / 2 + 0.6, 0.86); } }
      if (m.t === "robot") {
        m.ent.forEach((o, i) => { const v = local(m, -0.62 + Math.floor(i / 2) * 0.12, 0.12 + Math.floor(i / 2) * 0.3, -0.62 + (i % 2) * 0.62); if (i < 4) pone(clave(o), v.x, v.y, v.z, -m.d * Math.PI / 2, 0.55); });
        const c = puntas.get(m); if (c) m.lleva.forEach((o, i) => { H.position.set(-0.28 + (i % 2) * 0.42, 0.46 + Math.floor(i / 2) * 0.24, 0); H.rotation.set(0, Math.PI / 2, 0); H.scale.setScalar(0.52); H.updateMatrix(); poneM(clave(o), M4.multiplyMatrices(c, H.matrix)); });
      }
      if (m.t === "brazoang") { for (const c of m.tarima) { const b = TARIMA.bases[c.i], [x, z] = ENANG(b, ALCANCE), v = local(m, x, ALTO(TARIMA.pisos[c.h]), z); pone("caja", v.x, v.y, v.z, -m.d * Math.PI / 2 + Math.PI + (b * Math.PI) / 180, CAJA); } if (m.mano) enPinza("caja", m, -0.42); }
      if (m.t === "paletizador") { for (const c of m.tarima) { const v = local(m, 0.42, 0.62 + c.h * 0.2, c.i ? 0.21 : -0.21); pone("caja", v.x, v.y, v.z, -m.d * Math.PI / 2, CAJA); } if (m.mano) { if (m.lleno === 1) enPinza("caja", m, -0.2); else { const v = m.lleno ? local(m, m.sitio[0], m.sitio[2] - 0.2, m.sitio[1]) : local(m, -0.66, 0.72, 0); pone("caja", v.x, v.y, v.z, -m.d * Math.PI / 2, CAJA); } } }
      if (m.t === "congelador" && m.act === "paleta") { const v = local(m, 0.45 + m.k * 0.5, 0.74, 0); pone(clave({ e: "barra", fr: m.sab.fr }), v.x, v.y, v.z, -m.d * Math.PI / 2, 0.6 + m.k * 0.4); }
      if (m.t === "dosificadora") for (let i = 0; i < 4; i++) if (m.llenos && m.llenos[i] > 0.02) { const v = local(m, LUGAR.molde(i + 1), 0.78, 0.1); pone("barra", v.x, v.y, v.z, -m.d * Math.PI / 2 + Math.PI / 2, 0.3 + Math.min(1, m.llenos[i]) * 0.46); }
      if (m.t === "brazoxy") { (m.caja || []).forEach((c) => { const [a, b] = LUGAR.caja(c.x, c.y), v = local(m, a, 0.69, b); pone(clave(c), v.x, v.y, v.z, -m.d * Math.PI / 2, 0.74); }); if (m.mano) { H.position.set(0, -0.09, 0); H.rotation.set(0, 0, 0); H.scale.setScalar(0.74); H.updateMatrix(); poneM(clave(m.mano), M4.multiplyMatrices(puntas.get(m), H.matrix)); } }
      if (m.t === "brazo") { (m.caja || []).forEach((c, i) => { const v = local(m, 0.42 + (i % 2) * 0.32, 0.7 + Math.floor(i / 4) * 0.1, ((Math.floor(i / 2) % 2) - 0.5) * 0.42); pone(clave(c), v.x, v.y, v.z, -m.d * Math.PI / 2, 0.62); }); if (m.mano) { H.position.set(0, -0.42, 0); H.rotation.set(0, 0, 0); H.scale.setScalar(0.8); H.updateMatrix(); poneM(clave(m.mano), M4.multiplyMatrices(puntas.get(m), H.matrix)); } }
      if (corre && ((m.t === "horno" && m.fuego) || (m.t === "hornoe" && m.temp > 190)) && calidad < 2 && (m.hum = (m.hum || 0) + dt) > 0.28 && bocanadas.length < 150) { m.hum = 0; const v = local(m, -0.1, 2.75, -0.32); bocanadas.push({ v, k: 0, negro: m.tueste > T.tuesteMax || m.temp > 190 }); }
      if (corre && calidad < 2 && ((m.t === "tina" && m.act === "tina" && m.k < 0.7) || (m.t === "pasteurizador" && m.vap > 40) || (m.t === "autoclave" && (m.pot > 0 || (m.pot < 0 && m.temp > 60)))) && (m.hum = (m.hum || 0) + dt) > 0.5 && bocanadas.length < 150) { m.hum = 0; bocanadas.push({ v: local(m, -0.84, 2.4, -0.66), k: 0.1 }); }
    }
    for (const l of Object.values(prod)) for (const q of l) if ((q.visible = q.count > 0)) q.instanceMatrix.needsUpdate = true;
    if (corre && calidad < 2 && (tHumo += dt) > 0.55 && bocanadas.length < 130) { tHumo = 0; for (const [x, y, z] of chimeneas) bocanadas.push({ v: new THREE.Vector3(x, y, z), k: 0 }); }
    humo.count = 0; for (let i = bocanadas.length; i--;) { const b = bocanadas[i]; if ((b.k += dt / 2.2) >= 1) { bocanadas.splice(i, 1); continue; } O.position.set(b.v.x + b.k * 0.5, b.v.y + b.k * 1.9, b.v.z - b.k * 0.25); O.rotation.set(0, 0, 0); O.scale.setScalar((0.5 + b.k * 1.8) * (b.k > 0.7 ? (1 - b.k) / 0.3 : 1)); O.updateMatrix(); humo.setMatrixAt(humo.count, O.matrix); humo.setColorAt(humo.count++, col.set(b.negro ? "#4A4440" : "#FFFFFF")); } humo.instanceMatrix.needsUpdate = true; if (humo.instanceColor) humo.instanceColor.needsUpdate = true;
  }

  /* ---------- El galpón ---------- */
  const lona = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  let nombre = "Mi fábrica", ES = ESTILOS[1], fabU = 1, chimeneas = [], detalles = []; const verDetalles = () => { for (const o of detalles) o.visible = calidad < 3; };
  function construir({ w, h }, titulo, fab) {
    if (fab) { ES = ESTILOS[fab]; fabU = fab; } if (E.background && E.background.isTexture) E.background.dispose(); E.background = lona(16, 512, (x) => { const g = x.createLinearGradient(0, 0, 0, 512), c = (k, q) => "#" + new THREE.Color(ES.cielo).lerp(new THREE.Color(q), k).getHexString(); g.addColorStop(0, c(0.12, "#3C82C4")); g.addColorStop(0.45, ES.cielo); g.addColorStop(1, c(0.3, "#C98A5A")); x.fillStyle = g; x.fillRect(0, 0, 16, 512); }); E.fog.color.set(ES.cielo); E.fog.near = 90; E.fog.far = 200;
    if (titulo !== undefined) nombre = titulo; tam = { w, h }; galpon.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.userData.comun) return; if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); galpon.clear();
    const W = w * U, D = h * U, X0 = -W / 2 - 0.9, Z0 = -D / 2 - 0.9, AL = 7.2, mat = (c, r = 0.85, m = 0, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...x });
    const poner = (g, m, x, y, z, s = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = s; o.receiveShadow = true; galpon.add(o); return o; }, bx = (a, b, c) => new THREE.BoxGeometry(a, b, c);
    /* Piso: baldosas cuadradas, una por casilla, con borde de madera */
    const baldosa = lona(512, 512, (x) => { for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) { const c = new THREE.Color(ES.piso[((f >> 1) + (k >> 1)) % 2 ? 0 : 1]).offsetHSL(0, 0, (((f * 5 + k * 3) % 4) - 1.5) * 0.008), a = k * 128, b = f * 128; x.fillStyle = c.getStyle(); x.fillRect(a, b, 128, 128); x.fillStyle = "#FFFFFF55"; x.fillRect(a + 3, b + 3, 122, 3); x.fillRect(a + 3, b + 3, 3, 122); x.fillStyle = "#3B1E0C16"; x.fillRect(a + 3, b + 122, 122, 3); x.fillRect(a + 122, b + 3, 3, 122); x.strokeStyle = ES.raya; x.lineWidth = 4; x.strokeRect(a, b, 128, 128); } }); baldosa.wrapS = baldosa.wrapT = THREE.RepeatWrapping; baldosa.repeat.set(w / 2, h / 2);
    const piso = poner(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: baldosa, roughness: 0.34, metalness: 0.02 }), 0, 0.005, 0, false); piso.rotation.x = -Math.PI / 2;
    poner(bx(W + 2.2, 0.5, D + 2.2), mat(ES.base[0], 0.7), 0, -0.26, 0); poner(bx(W + 0.5, 0.3, D + 0.5), mat(ES.base[1], 0.7), 0, -0.153, 0);
    /* Medallón de la feria pintado en el piso: debajo de las máquinas, así que no estorba para construir */
    const rm = Math.min(W, D) * 0.4, sello = lona(768, 768, (x) => { const c = 384, a = (r, f) => { x.beginPath(); x.arc(c, c, r, 0, 7); x.fillStyle = f; x.fill(); }, t = "#" + new THREE.Color(ES.junta).lerp(new THREE.Color(ES.piso[1]), 0.25).getHexString(); a(380, "#C99A3E"); a(368, t); a(316, "#C99A3E"); a(308, ES.piso[0]); for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(c, c); x.arc(c, c, 308, (i / 16) * Math.PI * 2, ((i + 0.5) / 16) * Math.PI * 2); x.fillStyle = ES.piso[1]; x.fill(); } a(150, "#C99A3E"); a(142, "#FFF6E4"); x.fillStyle = "#FFF1CF"; for (let i = 0; i < 24; i++) { const g = (i / 24) * Math.PI * 2; x.beginPath(); x.arc(c + Math.cos(g) * 342, c + Math.sin(g) * 342, 7, 0, 7); x.fill(); } });
    const im = new Image(); im.onload = () => { sello.image.getContext("2d").drawImage(im, 274, 274, 220, 220); sello.needsUpdate = true; sucio = 30; }; im.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="440" height="440" viewBox="-21 -21 42 42">${PRODUCTO[fabU]}</svg>`);
    const me = poner(new THREE.CircleGeometry(rm, 56), new THREE.MeshStandardMaterial({ map: sello, roughness: 0.4, transparent: true, opacity: 0.82 }), 0, 0.009, 0, false); me.rotation.x = -Math.PI / 2;
    /* Baranda de latón con cordón rojo en los dos lados abiertos, como en una exposición */
    const ba = [], poste = (x, z) => ba.push([new THREE.CylinderGeometry(0.05, 0.06, 0.86, 10), C.laton, "metal", [x, 0.42, z]], [new THREE.CylinderGeometry(0.15, 0.18, 0.07, 14), C.laton, "metal", [x, 0.03, z]], [new THREE.SphereGeometry(0.1, 12, 8), C.laton, "metal", [x, 0.9, z]]), cordon = (x0, z0, x1, z1) => ba.push([new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x0, 0.78, z0), new THREE.Vector3((x0 + x1) / 2, 0.3, (z0 + z1) / 2), new THREE.Vector3(x1, 0.78, z1)), 10, 0.045, 6), "#A8283A", "mate"]);
    { const zf = D / 2 + 0.72, xd = W / 2 + 0.72, n = Math.round(W / 2.4), k = Math.round(D / 2.4), en = W * 0.14; for (let i = 0; i <= n; i++) { const x = -W / 2 - 0.5 + (i * (W + 1.22)) / n, x2 = x + (W + 1.22) / n; poste(x, zf); if (i < n && !(x < en && x2 > en)) cordon(x, zf, x2, zf); } for (let i = 0; i < k; i++) { const z = -D / 2 - 0.3 + (i * (D + 1.02)) / k, z2 = z + (D + 1.02) / k; poste(xd, z); if (!(z < 0.01 && z2 > -0.01)) cordon(xd, z, xd, z2); } }
    for (const q of unir(ba)) { const o = new THREE.Mesh(q.g, MAT[q.mat]); o.castShadow = o.receiveShadow = true; o.userData.comun = o.userData.detalle = true; galpon.add(o); }
    /* Sombra pintada del piso junto a las dos paredes */
    const rincon = poner(new THREE.PlaneGeometry(W + 1.6, D + 1.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: lona(256, 256, (x) => { let g = x.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, "#3B1E0C77"); g.addColorStop(1, "#3B1E0C00"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); g = x.createLinearGradient(0, 0, 70, 0); g.addColorStop(0, "#3B1E0C77"); g.addColorStop(1, "#3B1E0C00"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }) }), -0.05, 0.012, -0.05, false); rincon.rotation.x = -Math.PI / 2; rincon.receiveShadow = false;
    /* Jardín, calle y fondo de la maqueta */
    const PA = paisaje(W, D, ES, fabU, MAT, lona); galpon.add(...PA.mallas); chimeneas = PA.humos;
    /* Paredes del fondo y de la izquierda; las otras dos quedan abiertas */
    const ladrillo = lona(512, 256, (x) => { x.fillStyle = ES.junta; x.fillRect(0, 0, 512, 256); for (let f = 0; f < 8; f++) for (let k = -1; k < 9; k++) { const v = (((f * 7 + ((k + 8) % 8) * 13) % 5) - 2) * 0.8; x.fillStyle = `rgb(${ES.muro[0] + v * 6},${ES.muro[1] + v * 5},${ES.muro[2] + v * 5})`; x.fillRect(k * 64 + (f % 2) * 32 + 2, f * 32 + 2, 60, 28); } }); ladrillo.wrapS = ladrillo.wrapT = THREE.RepeatWrapping;
    const muro = (largo, x, z, giro, n) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = giro; galpon.add(g); const f = new THREE.Shape([[-largo / 2, 0], [largo / 2, 0], [largo / 2, AL], [-largo / 2, AL]].map((p) => new THREE.Vector2(...p))), an = largo / n;
      const hueco = (cx, a) => { const p = new THREE.Path(); p.moveTo(cx - a, 2.1); p.lineTo(cx + a, 2.1); p.lineTo(cx + a, 4.1); p.absarc(cx, 4.1, a, 0, Math.PI, false); p.lineTo(cx - a, 2.1); return p; }; const C2 = Array.from({ length: n }, (_, i) => -largo / 2 + an * (i + 0.5)), a = Math.min(1.35, an * 0.36); C2.forEach((c) => f.holes.push(hueco(c, a)));
      const G = new THREE.ExtrudeGeometry(f, { depth: 0.5, bevelEnabled: false, curveSegments: 18 }); const t = ladrillo.clone(); t.repeat.set(0.25, 0.5); t.needsUpdate = true; const add = (g2, m, x2, y2, z2, s = true) => { const o = new THREE.Mesh(g2, m); o.position.set(x2, y2, z2); o.castShadow = s; o.receiveShadow = true; g.add(o); return o; };
      add(G, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), 0, 0, -0.5); add(bx(largo, 1.5, 0.12), mat(ES.zocalo, 0.6), 0, 0.75, 0.06, false); add(bx(largo, 0.14, 0.24), mat(ES.madera, 0.6), 0, 1.55, 0.1, false); add(bx(largo + 0.3, 0.34, 0.86), mat(ES.madera, 0.7), 0, AL + 0.1, -0.24); add(bx(largo, 0.22, 0.18), mat(ES.madera, 0.7), 0, 0.11, 0.1, false);
      for (const c of C2) { const v = new THREE.Shape(); v.moveTo(c - a, 2.1); v.lineTo(c + a, 2.1); v.lineTo(c + a, 4.1); v.absarc(c, 4.1, a, 0, Math.PI, false); add(new THREE.ShapeGeometry(v, 18), new THREE.MeshStandardMaterial({ color: "#CDEBF2", transparent: true, opacity: 0.38, roughness: 0.05, metalness: 0.2 }), 0, 0, -0.3, false);
        const m = mat("#FFF6E4", 0.5); add(bx(0.09, 2 + a, 0.1), m, c, 3.1 + a / 2, -0.26, false); for (const y of [2.75, 3.45, 4.1]) add(bx(a * 2, 0.09, 0.1), m, c, y, -0.26, false); add(bx(a * 2 + 0.4, 0.16, 0.42), m, c, 2.06, 0.02, false); const arco = add(new THREE.TorusGeometry(a + 0.02, 0.1, 8, 24, Math.PI), m, c, 4.1, 0.02, false); for (const s of [-1, 1]) add(bx(0.18, 2.0, 0.16), m, c + s * (a + 0.02), 3.1, 0.02, false); }
      const G2 = new THREE.Group(); g.add(G2); for (const q of adornosPared({ largo: largo - 1.8, C2, a }, ES, fabU, tono, giro !== 0)) { const o = new THREE.Mesh(q.g, MAT[q.mat]); o.castShadow = o.receiveShadow = true; o.userData.comun = o.userData.detalle = true; G2.add(o); }
      return { g, add, an, C2, a };
    };
    const fondo = muro(W + 1.8, 0, Z0, 0, Math.max(3, Math.round(w / 3))), lado = muro(D + 1.8, X0, 0, Math.PI / 2, Math.max(2, Math.round(h / 3)));
    /* Tubería de cobre y letrero con el nombre de la fábrica */
    const cobre = mat(C.cobre, 0.3, 0.75); for (const [o, L] of [[fondo, W], [lado, D]]) for (const y of [5.95, 6.25]) { const p = o.add(new THREE.CylinderGeometry(0.09, 0.09, L + 1.4, 12), cobre, 0, y, 0.24); p.rotation.z = Math.PI / 2; }
    const rotula = (x, a, b) => { x.fillStyle = ES.letrero; x.fillRect(0, 0, a, b); x.strokeStyle = "#E3B04B"; x.lineWidth = 12; x.strokeRect(16, 16, a - 32, b - 32); x.fillStyle = "#FFE7B8"; x.textAlign = "center"; x.textBaseline = "middle"; let n = 118; do x.font = `400 ${n * 0.86}px Feria, "Baloo 2", sans-serif`; while (x.measureText(nombre).width > a - 110 && (n -= 6) > 30); x.fillText(nombre, a / 2, b / 2 + 10); }, cartel = lona(1024, 224, rotula); if (!document.fonts.check("40px Feria")) document.fonts.load("40px Feria").then(() => { rotula(cartel.image.getContext("2d"), 1024, 224); cartel.needsUpdate = true; sucio = 30; });
    poner(bx(7.4, 1.72, 0.2), mat(ES.letrero, 0.6), 0, 8.15, Z0 + 0.35); const le = poner(new THREE.PlaneGeometry(7.2, 1.58), new THREE.MeshStandardMaterial({ map: cartel, roughness: 0.55 }), 0, 8.15, Z0 + 0.46, false);
    /* Carteles de época entre las ventanas */
    const af = afiche(fabU, tono, lona, () => { sucio = 30; }); for (const [o, r0] of [[fondo, 0], [lado, 1]]) o.C2.slice(1).forEach((c, i) => { if (i % 2 !== r0 || o.an - 2 * o.a < 1.7) return; const x = (c + o.C2[i]) / 2; o.add(bx(1.42, 1.86, 0.1), mat(ES.madera, 0.5), x, 2.88, 0.07); o.add(new THREE.PlaneGeometry(1.26, 1.68), new THREE.MeshStandardMaterial({ map: af, roughness: 0.7 }), x, 2.88, 0.13, false); });
    /* Halo de los faroles: una calcomanía de luz en la pared */
    const halo = lona(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, "#FFE0A0CC"); g.addColorStop(0.35, "#FFC97055"); g.addColorStop(1, "#FFC97000"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }), haM = new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }); for (const o of [fondo, lado]) for (let i = 1; i < o.C2.length; i++) { const q = o.add(new THREE.PlaneGeometry(3.4, 3.4), haM, (o.C2[i - 1] + o.C2[i]) / 2, 4.15, 0.03, false); q.receiveShadow = false; q.userData.detalle = true; }
    /* Faroles de pared */
    const bol = new THREE.SphereGeometry(0.16, 14, 10), luz = new THREE.MeshBasicMaterial({ color: "#FFDF95", toneMapped: false }), brz = mat(C.laton, 0.3, 0.7); for (const o of [fondo, lado]) for (let i = 1; i < o.C2.length; i++) { const x = (o.C2[i - 1] + o.C2[i]) / 2; o.add(bol, luz, x, 4.2, 0.36, false); o.add(new THREE.ConeGeometry(0.26, 0.2, 18, 1, true), brz, x, 4.38, 0.36, false); o.add(bx(0.06, 0.06, 0.36), brz, x, 4.48, 0.18, false); }
    const R0 = Math.hypot(W, D) / 2 + 5; sol.position.set(R0 * 0.75, R0 * 1.25, R0 * 0.85); Object.assign(sol.shadow.camera, { left: -R0, right: R0, top: R0, bottom: -R0, near: 1, far: R0 * 4 }); sol.shadow.camera.updateProjectionMatrix();
    detalles = []; galpon.traverse((o) => { if (o.userData.detalle) detalles.push(o); }); verDetalles();
    if (ms.length) ordenar(); if (ah) vista(); sucio = 60;
  }
  /* tapa: píxeles que cubren la tarjeta (izquierda) y la tienda (abajo). La vista se centra en lo que queda libre */
  let tapa = [0, 0];
  function vista() {
    let x0 = 0, x1 = tam.w - 1, y0 = 0, y1 = tam.h - 1; if (cerca === 2 && ms.length) { /* fábrica propia: las máquinas y sitio para seguir construyendo, no el salón vacío */ const rango = (l, n, min) => { let a = Math.min(...l) - 1, b = Math.max(...l) + 1; while (b - a < min) { a -= 0.5; b += 0.5; } if (a < 0) { b = Math.min(n, b - a); a = 0; } if (b > n) { a = Math.max(0, a - (b - n)); b = n; } return [a, b]; }; [x0, x1] = rango(ms.map((m) => m.x), tam.w - 1, 6.4); [y0, y1] = rango(ms.map((m) => m.y), tam.h - 1, 4); } else if (cerca && ms.length) { x0 = Math.min(...ms.map((m) => m.x)) - 0.6; x1 = Math.max(...ms.map((m) => m.x)) + 0.6; y0 = Math.min(...ms.map((m) => m.y)) - 0.8; y1 = Math.max(...ms.map((m) => m.y)) + 0.8; }
    const c = [(px(x0) + px(x1)) / 2, (pz(y0) + pz(y1)) / 2], dir = new THREE.Vector3(0.36, 0.78, 0.9).normalize(); ctl.target.set(c[0], 0.6, c[1]);
    const lw = Math.max(200, aw - tapa[0]) / Math.max(1, aw), lh = Math.max(160, ah - tapa[1]) / Math.max(1, ah); let d = 12;
    /* Se aleja hasta que las esquinas entren en la parte libre */
    for (; d < 60; d += 0.5) { cam.position.copy(ctl.target).addScaledVector(dir, d); cam.lookAt(ctl.target); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); const P = new THREE.PerspectiveCamera(cam.fov, cam.aspect, 0.5, 220); P.position.copy(cam.position); P.quaternion.copy(cam.quaternion); P.updateMatrixWorld(); let bien = true; for (const x of [x0 - 0.5, x1 + 0.5]) for (const y of [y0 - 0.5, y1 + 0.5]) for (const z of [0, 2.8]) { v3.set(px(x), z, pz(y)).project(P); if (Math.abs(v3.x) > lw * 0.97 || Math.abs(v3.y) > lh * 0.95) bien = false; } if (bien) break; }
    ctl.update(); sucio = 60;
  }
  let cerca = false, alto = 0.6; function encuadrar(izq, abajo, soloMaquinas) { alto = 0.6; ctl.minDistance = 9; tapa = [izq, abajo]; cerca = soloMaquinas; ajustar(true); vista(); }
  /* Banco de pruebas: un módulo de cerca, con su tablero a la vista. «izq» es lo que tapa la tarjeta */
  function enfocar(m, izq = 0) { alto = 1.1; ctl.minDistance = 4.5; tapa = [izq, 0]; ajustar(true); const libre = Math.max(200, aw - izq), d = 8.3 * Math.max(1, 1.25 / (libre / Math.max(1, ah))), dir = new THREE.Vector3(0.3, 0.42, 0.9).normalize(); ctl.target.set(px(m.x), alto, pz(m.y)); cam.position.copy(ctl.target).addScaledVector(dir, d); ctl.update(); sucio = 60; }
  ctl.addEventListener("change", () => { sucio = Math.max(sucio, 2); });
  const limite = () => { ctl.target.x = THREE.MathUtils.clamp(ctl.target.x, -tam.w, tam.w); ctl.target.z = THREE.MathUtils.clamp(ctl.target.z, -tam.h, tam.h); ctl.target.y = alto; };

  /* ---------- Fantasma para construir y marca de selección ---------- */
  const marca = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.26, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false })); marca.visible = false; E.add(marca);
  const fan = new THREE.Group(), fanMat = new THREE.MeshBasicMaterial({ color: "#59E07A", transparent: true, opacity: 0.55, depthWrite: false }), flecha = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0.55, 0], [-0.1, 0.42], [-0.1, 0.16], [-0.55, 0.16], [-0.55, -0.16], [-0.1, -0.16], [-0.1, -0.42]].map((p) => new THREE.Vector2(...p)))).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false, depthTest: false, transparent: true })); flecha.renderOrder = 9; fan.visible = false; E.add(fan); let fanT = null;
  function fantasma(q) { sucio = Math.max(sucio, 2); if (!q) { fan.visible = false; return; } if (fanT !== q.t) { fanT = q.t; fan.clear(); for (const l of lotes[q.t]) fan.add(new THREE.Mesh(l.geometry, fanMat)); fan.add(flecha); } flecha.visible = !MODULOS[q.t].adorno && q.t !== "camion" && q.t !== "muelle" && q.t !== "ventanilla"; flecha.position.y = q.t === "cinta" || q.t === "linea" ? 0.95 : 3; fan.visible = true; fanMat.color.set(q.ok ? "#59E07A" : "#FF4632"); fan.position.set(px(q.x), 0.02, pz(q.y)); fan.rotation.y = -q.d * Math.PI / 2; }
  function marcar(m) { marca.visible = !!m; if (m) marca.position.set(px(m.x), 0.05, pz(m.y)); sucio = Math.max(sucio, 2); }
  const rayo = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.0), v3 = new THREE.Vector3();
  const rayoEn = (ex, ey) => { const r = lienzo.getBoundingClientRect(); rayo.setFromCamera(new THREE.Vector2(((ex - r.left) / r.width) * 2 - 1, 1 - ((ey - r.top) / r.height) * 2), cam); };
  const casilla = (ex, ey) => { rayoEn(ex, ey); if (!rayo.ray.intersectPlane(plano, v3)) return null; const x = Math.round(v3.x / U + (tam.w - 1) / 2), y = Math.round(v3.z / U + (tam.h - 1) / 2); return x < 0 || y < 0 || x >= tam.w || y >= tam.h ? null : { x, y }; };
  /* Tocar una máquina: se prueba con una caja por máquina, no con sus miles de triángulos */
  const bx3 = new THREE.Box3(), tocada = (ex, ey) => { rayoEn(ex, ey); let mejor = null, dm = 1e9; for (const m of ms) { const al = m.t === "linea" ? 0.1 : m.t === "cinta" ? 0.8 : m.t === "robot" ? 1.2 : 2.4, x = px(m.x), z = pz(m.y); bx3.min.set(x - 0.9, 0, z - 0.9); bx3.max.set(x + 0.9, al, z + 0.9); const p = rayo.ray.intersectBox(bx3, v3); if (p) { const d = p.distanceTo(cam.position); if (d < dm) { dm = d; mejor = m; } } } return mejor; };
  const enPantalla = (m, y = 2.9) => { v3.set(px(m.x), y, pz(m.y)).project(cam); const r = lienzo.getBoundingClientRect(); return v3.z > 1 ? null : [(v3.x * 0.5 + 0.5) * r.width, (0.5 - v3.y * 0.5) * r.height]; };

  /* ---------- Cuadro y calidad automática ---------- */
  let fija = false, tU = 0, suma = 0, nC = 0, fps = 0;
  function aplicar(n) { calidad = n; verDetalles(); const s = n < 2; if (sol.castShadow !== s) sol.castShadow = s; const m = n === 0 ? 2048 : 1024; if (sol.shadow.mapSize.x !== m) { sol.shadow.mapSize.set(m, m); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } } ajustar(true); }
  let aw = 0, ah = 0; function ajustar(ya) { const w = lienzo.parentElement.clientWidth, h = lienzo.parentElement.clientHeight; if (!w || !h || (!ya && w === aw && h === ah)) return; const primera = !aw; aw = w; ah = h; R.setPixelRatio(Math.min(devicePixelRatio || 1, [1.5, 1, 1, 0.66][calidad])); R.setSize(w, h, false); cam.aspect = w / h; if (tapa[0] || tapa[1]) cam.setViewOffset(w, h, -tapa[0] / 2, tapa[1] / 2, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); if (primera) vista(); sucio = Math.max(sucio, 3); }
  function cuadro(ahora, corre) {
    const dt = Math.min(0.1, (ahora - tU) / 1000 || 0.016), real = ahora - tU; tU = ahora; ajustar(); ctl.update(); limite(); if (corre) sucio = Math.max(sucio, 25); if (sucio <= 0) { nC = 0; suma = 0; return; } sucio--;
    if (corre) cinta.offset.x -= dt * T.cinta * corre; actores(dt * (corre || 1), ahora / 1000, !!corre); if (marca.visible) marca.material.opacity = 0.7 + 0.3 * Math.sin(ahora / 220);
    R.render(E, cam);
    if (real < 700) { suma += real; if (++nC >= 45 || (suma > 1800 && nC > 3)) { const med = suma / nC; fps = 1000 / med; if (med > 34 && calidad < 3 && !fija && !document.hidden) aplicar(calidad + 1); suma = nC = 0; } }
  }
  /* Fotos de los módulos para la tienda, hechas con los mismos modelos */
  let fotos = {};
  function vagon() {
    const fondoFoto = new THREE.Color(tono).lerp(new THREE.Color("#FFF6E4"), 0.72), e = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 1.25, 0.1, 50), l = new THREE.DirectionalLight("#FFF0D8", 3); e.environment = amb; e.environmentIntensity = 0.8; l.position.set(4, 7, 5); e.add(l, new THREE.HemisphereLight("#FFF6E8", "#B98A68", 1)); const g = new THREE.Group(); e.add(g);
    const pr = R.getPixelRatio(), tm = R.getSize(new THREE.Vector2()); R.setPixelRatio(1); R.setSize(200, 160, false); R.setClearColor(0, 0); const antes = R.shadowMap.enabled; R.shadowMap.enabled = false; const bl = new THREE.MeshBasicMaterial({ color: "#59E07A", toneMapped: false }), br = new THREE.MeshBasicMaterial({ color: "#FFA02B", toneMapped: false });
    for (const [t, l2] of Object.entries(lotes)) { if (t.startsWith("curva") || t === "lineaD" || t === "lineaI") continue; g.clear(); const P = ["brazo", "brazoxy", "dosificadora", "tanque", "brazoang", "paletizador", "congelador", "meson", "peladora", "capas", "troqueladora", "cortadora", "pintadora", "ventilador", "almacen", "llenado", "tapado", "revision", "enlatadora", "rayos", "tolva", "tolvas", "horno", "molino", "cisterna", "tina", "descremadora", "pasteurizador", "enfundadora"].includes(t) || ES_PROCESO(t) ? partes({ t, temp: 40, ap: 0.55, pot: t === "autoclave" ? 0 : 1, ...(t === "enfriadora" ? { dentro: {} } : {}), enCinta: true, base: new THREE.Matrix4(), pos: { x: 2, y: 1 }, molde: 2, nivel: 70, mues: true, lam: true, ml: 700, valv: 1, ang: { b: 130, a: 55 }, tarima: [] }, 0, 0) : {}; for (const q of l2) { const m = new THREE.Mesh(q.geometry, q.userData.mat === "estado" ? bl : q.userData.mat === "brasa" ? br : q.material); if (P[q.userData.mov]) { m.matrixAutoUpdate = false; m.matrix.copy(P[q.userData.mov]); } g.add(m); } const al = t === "cinta" || t === "linea" || t === "robot" ? 0.5 : t === "camion" ? 0.8 : 1.25, d = t === "cinta" || t === "linea" || t === "robot" ? 6.2 : t === "camion" ? 6.4 : 8.2; c.position.set(d * 0.5, al + d * 0.42, d * 0.76); c.lookAt(0, al, 0); R.setClearColor(fondoFoto, 1); R.render(e, c); fotos[t] = lienzo.toDataURL("image/png"); }
    if (tema && tema.endsWith("4")) for (const k of Object.keys(FRUTAS)) { g.clear(); for (const q of prod[k === "coco" ? "hgrano" : "hfruta_" + k]) g.add(new THREE.Mesh(q.geometry, q.material)); c.position.set(1.5, 1.7, 2.3); c.lookAt(0, 0.33, 0); R.setClearColor(fondoFoto, 1); R.render(e, c); fotos["f_" + k] = lienzo.toDataURL("image/png"); }
    R.shadowMap.enabled = antes; R.setPixelRatio(pr); R.setSize(tm.x, tm.y, false); aw = 0; if (ah) { ah = 0; ajustarSinVista(); } sucio = 30;
  }
  const ajustarSinVista = () => { aw = 1; ajustar(); };
  return { encuadrar, enfocar, fijarCalidad: (n) => { fija = true; aplicar(n); }, usar, ordenar, construir, pintar, cuadro, vista, fantasma, marcar, casilla, tocada, enPantalla, get fps() { return fps; }, get calidad() { return calidad; }, get fotos() { return fotos; }, info: R.info, cam, ctl, girar: (a) => { const o = cam.position.clone().sub(ctl.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), a); cam.position.copy(ctl.target).add(o); sucio = 30; }, zoom: (k) => { cam.position.sub(ctl.target).multiplyScalar(k).add(ctl.target); sucio = 30; }, despertar: () => { sucio = 30; } };
}
