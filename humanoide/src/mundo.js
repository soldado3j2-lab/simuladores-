/* El laboratorio en 3D. Recibe un robot, lo dibuja con su vista y deja agarrar sus partes con el mouse o el dedo. */
import * as THREE from "three"; import { OrbitControls } from "three/addons/controls/OrbitControls.js"; import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { X, C, cil, pon, lienzo } from "./kit3d.js";
export function crearMundo(tela, caja3d) {
  const W = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: "high-performance" }); W.toneMapping = THREE.NeutralToneMapping; W.setClearColor("#F2C9A8", 1); W.shadowMap.enabled = true; W.shadowMap.type = THREE.PCFSoftShadowMap;
  const E = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 40); 
  { const pm = new THREE.PMREMGenerator(W); E.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; E.environmentIntensity = 0.55; }
  const sol = new THREE.DirectionalLight("#FFF0DC", 2.5); sol.position.set(-1.8, 3.6, 2.6); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0003; sol.shadow.normalBias = 0.012; Object.assign(sol.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: 0.5, far: 9 }); const fill = new THREE.DirectionalLight("#9FD8E8", 0.7); fill.position.set(3, 1.5, -2.5); E.add(sol, fill, new THREE.HemisphereLight("#FFF6EA", "#B98A6A", 0.85));
  /* tarima con la cuadrícula para medir pasos */
  const piso = new THREE.Mesh(new THREE.CircleGeometry(9, 64).rotateX(-X), new THREE.ShadowMaterial({ color: "#7A3E1C", opacity: 0.28 })); piso.position.y = -0.081; piso.receiveShadow = true; E.add(piso);
  pon(E, [[cil(1.32, 1.36, 0.07, 72), C.oscuro, "casco", [0, -0.045, 0]], [cil(1.3, 1.3, 0.012, 72), "#35756F", "mate", [0, -0.0075, 0]]]);
  const cuad = new THREE.Mesh(new THREE.CircleGeometry(1.27, 72).rotateX(-X), new THREE.MeshStandardMaterial({ roughness: 0.8, map: lienzo(1024, 1024, (x, w) => { x.fillStyle = "#3F8A82"; x.fillRect(0, 0, w, w); for (let i = 0; i <= 26; i++) { const u = w / 2 + ((i - 13) * w) / 25.4; x.strokeStyle = (i - 13) % 5 ? "#ffffff24" : "#ffffff66"; x.lineWidth = (i - 13) % 5 ? 2 : 4; x.beginPath(); x.moveTo(u, 0); x.lineTo(u, w); x.moveTo(0, u); x.lineTo(w, u); x.stroke(); } }) })); cuad.receiveShadow = true; E.add(cuad);
  const lados = new THREE.Group(); E.add(lados); const nombre = (t, c, x) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.08).rotateX(-X), new THREE.MeshBasicMaterial({ transparent: true, map: lienzo(704, 128, (q) => { q.font = '800 84px "Baloo 2", sans-serif'; q.textAlign = "center"; q.fillStyle = c; q.fillText(t, 352, 92); }) })); m.position.set(x, 0.002, 0.42); lados.add(m); }; const rotulos = () => { nombre("SU DERECHA", "#FFD2C4", -0.42); nombre("SU IZQUIERDA", "#BFF5E9", 0.42); };
  if (document.fonts?.load) document.fonts.load('800 84px "Baloo 2"').then(rotulos, rotulos); else rotulos();

  let c = null, ASAS = {}, camara = null, juntos = null, decorado = null, activo = ""; const hechos = {};
  /* Cada robot se arma la primera vez que se usa */
  const arma = (R) => (hechos[R.id] ||= (() => { const c = R.cuerpo(), g = new THREE.Group(), vuelca = new THREE.Group(); vuelca.matrixAutoUpdate = false; E.add(g, vuelca); vuelca.add(c.p.raiz); return { c, g, vuelca, caida: 0, dibuja: R.vista(g, c) }; })());
  /* R: el que se mueve. L: todos los que están en la tarima, si es un reto en equipo */
  function robot(R, L = null, cam3 = null, vistaE = null) { juntos = L; if (L && !decorado) { const g = new THREE.Group(); E.add(g); decorado = { g, dibuja: vistaE(g) }; } if (decorado) decorado.g.visible = !!L; for (const Q of L || [R]) arma(Q); for (const k in hechos) { const si = (L || [R]).some((Q) => Q.id === k); hechos[k].g.visible = hechos[k].c.p.raiz.visible = si; } if (!L && R.id === "oruga") hechos.oruga.c.p.raiz.position.z = 0; const h = hechos[R.id]; activo = R.id; lados.visible = R.id === "humanoide" && !L; c = h.c; ASAS = R.asas; camara = cam3 || R.camara; asa = encima = null; for (const k in asas) if (!ASAS[k]) asas[k].visible = false; for (const k in ASAS) if (!asas[k]) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, sizeAttenuation: false, depthTest: false, transparent: true, opacity: 0.85 })); s.renderOrder = 10; E.add(s); asas[k] = s; } }
  /* ---- Agarrar partes ---- */
  const asas = {}, tex = lienzo(96, 96, (x) => { x.beginPath(); x.arc(48, 48, 38, 0, 7); x.fillStyle = "#FFFFFFD9"; x.fill(); x.lineWidth = 9; x.strokeStyle = "#232B3A"; x.stroke(); x.beginPath(); x.arc(48, 48, 13, 0, 7); x.fillStyle = "#232B3A"; x.fill(); });
  const orb = new OrbitControls(cam, tela); orb.enablePan = false; orb.minDistance = 1.8; orb.maxDistance = 6; orb.maxPolarAngle = 1.62; orb.minPolarAngle = 0.5; orb.enableDamping = true; orb.dampingFactor = 0.12; orb.target.set(0, 0.68, 0);
  let w = 1, h = 1, ensena = true, asa = null, encima = null, al = {}, estado = null, previa = null, tam = 0; const v = new THREE.Vector3(), dentro = () => tela.getBoundingClientRect();
  const lugar = (k, o = new THREE.Vector3()) => ASAS[k].en(c, o);
  const cerca = (e) => { if (!ensena) return null; const q = dentro(); let m = null, md = e.pointerType === "touch" ? 34 : 24; for (const k in ASAS) { lugar(k, v).project(cam); const d = Math.hypot(((v.x + 1) / 2) * q.width + q.left - e.clientX, ((1 - v.y) / 2) * q.height + q.top - e.clientY); if (d < md) { md = d; m = k; } } return m; };
  const rayo = new THREE.Raycaster(), plano = new THREE.Plane(), en = (e, o) => { const q = dentro(); rayo.setFromCamera({ x: ((e.clientX - q.left) / q.width) * 2 - 1, y: 1 - ((e.clientY - q.top) / q.height) * 2 }, cam); return rayo.ray.intersectPlane(plano, o); };
  tela.addEventListener("pointerdown", (e) => {
    if (e.button || asa) return; const k = cerca(e); if (!k) return; e.stopImmediatePropagation(); e.preventDefault(); tela.setPointerCapture(e.pointerId); cam.getWorldDirection(v); if (ASAS[k].piso) v.set(0, 1, 0); plano.setFromNormalAndCoplanarPoint(v, lugar(k)); const pp = (2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.distanceTo(lugar(k))) / h; const p = en(e, new THREE.Vector3()); asa = { k, id: e.pointerId, x: e.clientX, y: e.clientY, a: { ...c.pose }, pp, d: lugar(k).sub(p ?? lugar(k)) }; al.agarra?.(k);
  }, true);
  tela.addEventListener("pointermove", (e) => {
    if (!asa) { if (e.pointerType !== "touch" && !e.buttons) { encima = cerca(e); tela.style.cursor = encima ? "grab" : ""; tela.title = encima ? ASAS[encima].n : ""; } return; } if (e.pointerId !== asa.id) return; e.stopImmediatePropagation(); tela.style.cursor = "grabbing";
    const k = asa.k, dx = e.clientX - asa.x, dy = e.clientY - asa.y, s = v.setFromMatrixColumn(cam.matrixWorld, 0).x >= 0 ? 1 : -1, meta = () => en(e, new THREE.Vector3())?.add(asa.d);
    const a = ASAS[k].mueve({ a: asa.a, c, dx, dy, s, meta, asa: ASAS[k], porPixel: asa.pp }); if (!a) return; c.poner(a);
    al.cambia?.({ ...c.pose }, k);
  }, true);
  const suelta = (e) => { if (!asa || e.pointerId !== asa.id) return; const k = asa.k; asa = null; tela.style.cursor = ""; al.suelta?.(k); }; tela.addEventListener("pointerup", suelta, true); tela.addEventListener("pointercancel", suelta, true);

  function medir() { const q = caja3d.getBoundingClientRect(); if (!q.width || !q.height) return; w = q.width; h = q.height; W.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); W.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const u = (2 * Math.tan((cam.fov * Math.PI) / 360)) / h; tam = u * 25; }
  new ResizeObserver(medir).observe(caja3d); medir();
  const vista = (k) => { const d = 2.85 * Math.max(1, 0.8 / cam.aspect), a = { frente: 0, perfil: X * 0.95, atras: Math.PI, tres: -0.42, visitas: -0.75 }[k] ?? 0, l = k === "visitas" ? 1.3 : 1; const { y = 0.67, lejos = 1, sube = 0.2 } = camara || {}, D = d * lejos; orb.target.set(0, y, 0); cam.position.set(Math.sin(a) * D * l, y + D * sube * l, Math.cos(a) * D * l); orb.update(); };

  const Mz = new THREE.Matrix4(), M2 = new THREE.Matrix4();
  function tumbar(q, b, dt) { const { vuelca } = q; /* gira todo el robot sobre el borde del pie por donde se cayó */
    if (!b) { q.caida = 0; vuelca.matrix.identity(); vuelca.matrixWorldNeedsUpdate = true; return; } q.caida = Math.min(1.36, q.caida + dt * (0.35 + q.caida * 5)); const [ax, az, bx, bz] = b; v.set(bx - ax, 0, bz - az).normalize(); vuelca.matrix.makeTranslation(ax, 0, az).multiply(Mz.makeRotationAxis(v, -q.caida)).multiply(M2.makeTranslation(-ax, 0, -az)); vuelca.matrixWorldNeedsUpdate = true;
  }
  /* s: la corrida, o null si se está enseñando */
  function cuadro(dt, s, animo) {
    const t = performance.now() / 1000; for (const k in hechos) tumbar(hechos[k], juntos ? s?.a[k]?.cae : k === activo ? s?.cae : null, dt);
    for (const k in ASAS) { const o = asas[k]; o.visible = ensena; if (ensena) { lugar(k, o.position); const z = asa?.k === k ? 1.35 : encima === k ? 1.2 : 1; o.scale.setScalar(tam * z); o.material.opacity = asa && asa.k !== k ? 0.3 : 0.88; } }
    if (juntos) { for (const Q of juntos) hechos[Q.id].dibuja(dt, s ? { cosas: [], va: 0, sen: {}, cae: s.a[Q.id].cae } : null, animo, t, estado, { cosas: [] }); decorado.dibuja(dt, s, estado, previa, (k) => hechos[k].c, c.mano); } else hechos[activo].dibuja(dt, s, animo, t, estado, previa);
    orb.update(); W.render(E, cam);
  }
  return { robot, get cuerpo() { return c; }, cuerpoDe: (k) => hechos[k].c, cuadro, vista, medir, escuchar: (o) => { al = o; }, ensenar: (x) => { ensena = x; if (!x) { asa = null; encima = null; } }, escena: (e, p = null) => { estado = e; previa = p; }, donde: (k) => { cam.updateMatrixWorld(); lugar(k, v).project(cam); const q = dentro(); return [((v.x + 1) / 2) * q.width + q.left, ((1 - v.y) / 2) * q.height + q.top]; }, get asa() { return asa?.k; } };
}
