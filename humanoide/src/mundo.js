/* El laboratorio en 3D. Mira un Cuerpo y lo dibuja; también deja agarrar las partes del robot con el mouse o el dedo. */
import * as THREE from "three"; import { OrbitControls } from "three/addons/controls/OrbitControls.js"; import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Cuerpo, L, tope } from "./cuerpo.js"; import { X, caja, bq, cil, esf, cap, pon, lienzo } from "./kit3d.js"; import { MESA, DE, A } from "./retos.js";
export const C = { blanco: "#F6F1E7", crema: "#E4DAC8", oscuro: "#232B3A", servo: "#2F3B50", coral: "#FF6A45", verde: "#19A58C", acero: "#AEB6C2" };
/* De dónde se agarra: parte del cuerpo, corrimiento y nombre */
export const ASAS = { manoD: ["manoD", [0, 0, 0], "mano derecha"], manoI: ["manoI", [0, 0, 0], "mano izquierda"], codoD: ["codoD", [0, 0, 0], "codo derecho"], codoI: ["codoI", [0, 0, 0], "codo izquierdo"], cabeza: ["cabeza", [0, 0.1, 0], "cabeza"], pecho: ["torso", [0, 0.17, 0.1], "pecho"], cadera: ["raiz", [0, 0, 0.1], "cadera"], pieD: ["pieD", [0, 0, 0.08], "pie derecho"], pieI: ["pieI", [0, 0, 0.08], "pie izquierdo"] };

function vestir(c) { /* pone las cáscaras del robot sobre el esqueleto */
  const p = c.p, eje = (r, l, x, y, z, a = "x") => [[cil(r, r, l), C.servo, "casco", [x, y, z], a === "x" ? [0, 0, X] : a === "z" ? [X, 0, 0] : [0, 0, 0]], [cil(r * 0.62, r * 0.62, l + 0.012), C.coral, "casco", [x, y, z], a === "x" ? [0, 0, X] : a === "z" ? [X, 0, 0] : [0, 0, 0]]];
  pon(p.raiz, [[caja(0.23, 0.1, 0.15, 0.04), C.blanco, "casco", [0, 0.01, 0]], [caja(0.1, 0.05, 0.02, 0.01), C.verde, "casco", [0, 0.015, 0.075]], [cil(0.055, 0.065, 0.05), C.servo, "casco", [0, 0.07, 0]]]);
  pon(p.torso, [[caja(0.22, 0.12, 0.15, 0.05), C.crema, "casco", [0, 0.06, 0]], [caja(0.3, 0.2, 0.19, 0.06), C.blanco, "casco", [0, 0.19, 0]], [caja(0.2, 0.2, 0.06, 0.03), C.servo, "casco", [0, 0.18, -0.11]], [caja(0.12, 0.012, 0.012, 0.005), C.coral, "casco", [0, 0.115, 0.094]], [cil(0.034, 0.034, 0.02), C.oscuro, "casco", [0, 0.2, 0.094], [X, 0, 0]], ...[-1, 1].flatMap((s) => [[cil(0.045, 0.045, 0.06), C.servo, "casco", [s * 0.155, L.hombroY, 0], [0, 0, X]]]), [cil(0.04, 0.05, 0.05), C.servo, "casco", [0, 0.3, 0]]]);
  pon(p.cuello, [[cil(0.026, 0.026, 0.06), C.acero, "metal", [0, 0.02, 0]]]);
  pon(p.cabeza, [[caja(0.24, 0.2, 0.2, 0.075), C.blanco, "casco", [0, 0, 0]], [caja(0.2, 0.13, 0.03, 0.03), C.oscuro, "casco", [0, 0, 0.092]], ...[-1, 1].flatMap((s) => [[cil(0.042, 0.042, 0.03), C.verde, "casco", [s * 0.128, 0, 0], [0, 0, X]], [cil(0.022, 0.022, 0.036), C.oscuro, "casco", [s * 0.13, 0, 0], [0, 0, X]]]), [cil(0.006, 0.006, 0.06), C.acero, "metal", [0.06, 0.125, 0]], [esf(0.014), C.coral, "casco", [0.06, 0.16, 0]]]);
  const cara = {}; { const m = new THREE.MeshBasicMaterial({ color: "#7CF5E3" }), ojo = new THREE.CapsuleGeometry(0.014, 0.022, 4, 12); for (const s of [-1, 1]) { const o = new THREE.Mesh(ojo, m); o.position.set(s * 0.045, 0.012, 0.106); p.cabeza.add(o); (cara.ojos ||= []).push(o); } const b = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0045, 8, 18, Math.PI), m); b.rotation.z = Math.PI; b.position.set(0, -0.02, 0.107); p.cabeza.add(b); cara.boca = b; cara.m = m; }
  for (const [q, s] of [["D", -1], ["I", 1]]) {
    const banda = q === "D" ? C.coral : C.verde; /* derecha coral, izquierda verde: así se distinguen al mirarlo de frente */
    pon(p["hombro" + q], [[esf(0.052), C.blanco, "casco"], [cap(0.036, 0.1), C.blanco, "casco", [0, -0.1, 0]], [cil(0.0375, 0.0375, 0.018), banda, "casco", [0, -0.085, 0]]]);
    pon(p["codo" + q], [...eje(0.033, 0.075, 0, 0, 0), [cap(0.035, 0.09), C.crema, "casco", [0, -0.095, 0]], [cil(0.037, 0.037, 0.016), C.servo, "casco", [0, -0.155, 0]]]);
    pon(p["mano" + q], [[caja(0.034, 0.06, 0.07, 0.015), C.servo, "casco", [0, 0.02, 0]], ...[-0.024, 0, 0.024].map((z) => [cap(0.0095, 0.045), C.servo, "casco", [0, -0.033, z]]), [cap(0.0095, 0.03), C.servo, "casco", [-s * 0.012, 0, 0.042], [0.5, 0, 0]]]);
    pon(p["muslo" + q], [[cil(0.045, 0.045, 0.11), C.servo, "casco", [0, 0, 0], [X, 0, 0]], [caja(0.092, 0.19, 0.11, 0.038), C.blanco, "casco", [0, -0.125, 0]], [caja(0.094, 0.02, 0.112, 0.008), banda, "casco", [0, -0.17, 0]]]);
    pon(p["rodilla" + q], [...eje(0.04, 0.105, 0, 0, 0), [caja(0.088, 0.2, 0.105, 0.036), C.crema, "casco", [0, -0.13, 0]], [caja(0.05, 0.08, 0.012, 0.005), C.servo, "casco", [0, -0.12, 0.052]]]);
    pon(p["pie" + q], [[cil(0.032, 0.032, 0.09), C.servo, "casco", [0, 0, 0], [0, 0, X]], [caja(0.112, 0.045, 0.215, 0.022), C.blanco, "casco", [0, -0.034, 0.02]], [caja(0.116, 0.018, 0.22, 0.006), C.oscuro, "mate", [0, -0.061, 0.02]]]);
  } return cara;
}
/* Una persona sencilla: camina hacia el robot o aplaude */
function persona(i) {
  const g = new THREE.Group(), [ropa, piel, pelo, pant] = [["#E0A526", "#B9784E", "#2A1D18", "#33415C"], ["#7A5BB5", "#D6A078", "#4A2C1B", "#3B3A44"], ["#D8506A", "#8E5A3A", "#171314", "#2F5D73"], ["#3E8E5A", "#C98F66", "#30201A", "#4A3B52"], ["#3F78C4", "#A76D47", "#221714", "#5A4636"]][i % 5];
  pon(g, [[cap(0.13, 0.24), ropa, "mate", [0, 0.82, 0]], [esf(0.115), piel, "mate", [0, 1.17, 0]], [new THREE.SphereGeometry(0.123, 22, 14, 0, 7, 0, 1.75), pelo, "mate", [0, 1.185, 0.016], [0.35, 0, 0]], ...[-1, 1].flatMap((s) => [[esf(0.014, 10), "#1C1412", "mate", [s * 0.042, 1.175, -0.108]]])]);
  const miembro = (x, y, l, r, c, punta) => { const m = new THREE.Group(); m.position.set(x, y, 0); g.add(m); pon(m, [[cap(r, l), c, "mate", [0, -l / 2, 0]], punta]); return m; };
  g.userData = { br: [-1, 1].map((s) => miembro(s * 0.165, 0.98, 0.28, 0.042, ropa, [esf(0.045, 12), piel, "mate", [0, -0.34, 0]])), pi: [-1, 1].map((s) => miembro(s * 0.07, 0.62, 0.48, 0.055, pant, [caja(0.09, 0.06, 0.18, 0.025), "#2A2A30", "mate", [0, -0.56, -0.03]])) }; return g;
}
export function crearMundo(tela, caja3d) {
  const W = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: "high-performance" }); W.toneMapping = THREE.NeutralToneMapping; W.setClearColor("#F2C9A8", 1); W.shadowMap.enabled = true; W.shadowMap.type = THREE.PCFSoftShadowMap;
  const E = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 40); 
  { const pm = new THREE.PMREMGenerator(W); E.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; E.environmentIntensity = 0.55; }
  const sol = new THREE.DirectionalLight("#FFF0DC", 2.5); sol.position.set(-1.8, 3.6, 2.6); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0003; sol.shadow.normalBias = 0.012; Object.assign(sol.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: 0.5, far: 9 }); const fill = new THREE.DirectionalLight("#9FD8E8", 0.7); fill.position.set(3, 1.5, -2.5); E.add(sol, fill, new THREE.HemisphereLight("#FFF6EA", "#B98A6A", 0.85));
  /* tarima con la cuadrícula para medir pasos */
  const piso = new THREE.Mesh(new THREE.CircleGeometry(9, 64).rotateX(-X), new THREE.ShadowMaterial({ color: "#7A3E1C", opacity: 0.28 })); piso.position.y = -0.081; piso.receiveShadow = true; E.add(piso);
  pon(E, [[cil(1.32, 1.36, 0.07, 72), C.oscuro, "casco", [0, -0.045, 0]], [cil(1.3, 1.3, 0.012, 72), "#35756F", "mate", [0, -0.0075, 0]]]);
  const cuad = new THREE.Mesh(new THREE.CircleGeometry(1.27, 72).rotateX(-X), new THREE.MeshStandardMaterial({ roughness: 0.8, map: lienzo(1024, 1024, (x, w) => { x.fillStyle = "#3F8A82"; x.fillRect(0, 0, w, w); for (let i = 0; i <= 26; i++) { const u = w / 2 + ((i - 13) * w) / 25.4; x.strokeStyle = (i - 13) % 5 ? "#ffffff24" : "#ffffff66"; x.lineWidth = (i - 13) % 5 ? 2 : 4; x.beginPath(); x.moveTo(u, 0); x.lineTo(u, w); x.moveTo(0, u); x.lineTo(w, u); x.stroke(); } }) })); cuad.receiveShadow = true; E.add(cuad);
  const nombre = (t, c, x) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.08).rotateX(-X), new THREE.MeshBasicMaterial({ transparent: true, map: lienzo(704, 128, (q) => { q.font = '800 84px "Baloo 2", sans-serif'; q.textAlign = "center"; q.fillStyle = c; q.fillText(t, 352, 92); }) })); m.position.set(x, 0.002, 0.42); E.add(m); }; const rotulos = () => { nombre("SU DERECHA", "#FFD2C4", -0.42); nombre("SU IZQUIERDA", "#BFF5E9", 0.42); };
  if (document.fonts?.load) document.fonts.load('800 84px "Baloo 2"').then(rotulos, rotulos); else rotulos();

  const vuelca = new THREE.Group(), c = new Cuerpo(), cara = vestir(c); vuelca.matrixAutoUpdate = false; vuelca.add(c.p.raiz); E.add(vuelca);
  /* equilibrio: la marca de los pies y el punto del peso */
  const marca = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: "#fff" })); marca.frustumCulled = false; const relleno = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide })); relleno.frustumCulled = false; const punto = new THREE.Mesh(new THREE.CircleGeometry(0.022, 28).rotateX(-X), new THREE.MeshBasicMaterial({ depthTest: false, transparent: true })), aro = new THREE.Mesh(new THREE.RingGeometry(0.022, 0.03, 28).rotateX(-X), new THREE.MeshBasicMaterial({ color: "#fff", depthTest: false, transparent: true })); punto.renderOrder = 5; aro.renderOrder = 6; E.add(marca, relleno, punto, aro);
  function equilibrio() { const P = c.base, g = P.map(([x, z]) => new THREE.Vector3(x, 0.004, z)); marca.geometry.setFromPoints(g); marca.geometry.setDrawRange(0, g.length); const t = []; for (let i = 1; i < P.length - 1; i++) t.push(g[0], g[i], g[i + 1]); relleno.geometry.setFromPoints(t); relleno.geometry.setDrawRange(0, t.length); const b = c.margen > 0.012 ? "#8CF0B5" : c.margen > 0 ? "#FFD23E" : "#FF3B30"; relleno.material.color.set(b); punto.material.color.set(b === "#8CF0B5" ? "#159A55" : b); punto.position.set(c.cm.x, 0.006, c.cm.z); aro.position.copy(punto.position); }

  /* ---- Decorado de cada reto ---- */
  const mesas = new THREE.Group(); E.add(mesas); for (const [[x, z], col] of [[DE, C.coral], [A, C.verde]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(x, z); mesas.add(g); pon(g, [[caja(0.4, 0.035, 0.24, 0.012), C.blanco, "casco", [0, MESA.alto - 0.0175, 0.02]], [caja(0.404, 0.014, 0.244, 0.006), col, "casco", [0, MESA.alto - 0.045, 0.02]], [cil(0.03, 0.03, MESA.alto - 0.05), C.acero, "metal", [0, MESA.alto / 2 - 0.02, 0.05]], [cil(0.12, 0.14, 0.03), C.oscuro, "casco", [0, 0.015, 0.05]]]); }
  const luzMesa = new THREE.Mesh(esf(0.018), new THREE.MeshBasicMaterial({ color: "#5b5b5b" })); { const g = mesas.children[0]; pon(g, [[caja(0.05, 0.05, 0.035, 0.008), C.oscuro, "casco", [0, MESA.alto + 0.03, 0.135]], [cil(0.012, 0.012, 0.01), C.acero, "metal", [0, MESA.alto + 0.03, 0.115], [X, 0, 0]]]); luzMesa.position.set(0, MESA.alto + 0.065, 0.135); g.add(luzMesa); }
  const carton = new THREE.Group(); E.add(carton); { const [w, h, d] = MESA.caja; pon(carton, [[caja(w, h, d, 0.008), "#C98F55", "mate"], [bq(w + 0.002, h + 0.002, 0.035), "#EAD3A8", "mate"], ...[-1, 1].map((s) => [bq(0.002, 0.03, 0.07), "#7B4E27", "mate", [s * (w / 2 + 0.001), 0.03, 0]])]); }
  const gente = Array.from({ length: 5 }, (_, i) => { const p = persona(i); p.visible = false; E.add(p); return p; });

  /* ---- Agarrar partes ---- */
  const asas = {}, tex = lienzo(96, 96, (x) => { x.beginPath(); x.arc(48, 48, 38, 0, 7); x.fillStyle = "#FFFFFFD9"; x.fill(); x.lineWidth = 9; x.strokeStyle = "#232B3A"; x.stroke(); x.beginPath(); x.arc(48, 48, 13, 0, 7); x.fillStyle = "#232B3A"; x.fill(); }); for (const k in ASAS) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, sizeAttenuation: false, depthTest: false, transparent: true, opacity: 0.85 })); s.renderOrder = 10; E.add(s); asas[k] = s; }
  const orb = new OrbitControls(cam, tela); orb.enablePan = false; orb.minDistance = 1.8; orb.maxDistance = 6; orb.maxPolarAngle = 1.62; orb.minPolarAngle = 0.5; orb.enableDamping = true; orb.dampingFactor = 0.12; orb.target.set(0, 0.68, 0);
  let w = 1, h = 1, ensena = true, asa = null, encima = null, al = {}, estado = null, tam = 0; const v = new THREE.Vector3(), dentro = () => tela.getBoundingClientRect();
  const lugar = (k, o = new THREE.Vector3()) => { const [p, d] = ASAS[k]; return o.set(...d).applyMatrix4(c.p[p].matrixWorld); };
  const cerca = (e) => { if (!ensena) return null; const q = dentro(); let m = null, md = e.pointerType === "touch" ? 34 : 24; for (const k in ASAS) { lugar(k, v).project(cam); const d = Math.hypot(((v.x + 1) / 2) * q.width + q.left - e.clientX, ((1 - v.y) / 2) * q.height + q.top - e.clientY); if (d < md) { md = d; m = k; } } return m; };
  const rayo = new THREE.Raycaster(), plano = new THREE.Plane(), en = (e, o) => { const q = dentro(); rayo.setFromCamera({ x: ((e.clientX - q.left) / q.width) * 2 - 1, y: 1 - ((e.clientY - q.top) / q.height) * 2 }, cam); return rayo.ray.intersectPlane(plano, o); };
  tela.addEventListener("pointerdown", (e) => {
    if (e.button || asa) return; const k = cerca(e); if (!k) return; e.stopImmediatePropagation(); e.preventDefault(); tela.setPointerCapture(e.pointerId); cam.getWorldDirection(v); plano.setFromNormalAndCoplanarPoint(v, lugar(k)); const p = en(e, new THREE.Vector3()); asa = { k, id: e.pointerId, x: e.clientX, y: e.clientY, a: { ...c.pose }, d: lugar(k).sub(p) }; al.agarra?.(k);
  }, true);
  tela.addEventListener("pointermove", (e) => {
    if (!asa) { if (e.pointerType !== "touch" && !e.buttons) { encima = cerca(e); tela.style.cursor = encima ? "grab" : ""; tela.title = encima ? ASAS[encima][2] : ""; } return; } if (e.pointerId !== asa.id) return; e.stopImmediatePropagation(); tela.style.cursor = "grabbing";
    const k = asa.k, dx = e.clientX - asa.x, dy = e.clientY - asa.y, s = v.setFromMatrixColumn(cam.matrixWorld, 0).x >= 0 ? 1 : -1, a = { ...asa.a };
    if (k === "cabeza" || k === "pecho") { const [g, i] = k === "cabeza" ? ["cg", "ci"] : ["tg", "ti"]; a[g] = tope(g, a[g] + s * dx * 0.45); a[i] = tope(i, a[i] + dy * 0.35); c.poner(a); }
    else if (k === "cadera") { const d = s * dx * 0.12; a.clI = tope("clI", a.clI - d); a.clD = tope("clD", a.clD + d); if (Math.abs(dy) > 6) for (const q of ["D", "I"]) { const f = Math.min(110, Math.max(0, a["ro" + q] + dy * 0.6)); a["cf" + q] = tope("cf" + q, a["cf" + q] + (f - a["ro" + q]) / 2); a["ro" + q] = f; } c.poner(a); }
    else { const m = en(e, new THREE.Vector3()); if (!m) return; m.add(asa.d); if (k.startsWith("pie")) m.sub(lugar(k).sub(c.donde(k))); c.llevar(k, m); }
    al.cambia?.({ ...c.pose }, k);
  }, true);
  const suelta = (e) => { if (!asa || e.pointerId !== asa.id) return; const k = asa.k; asa = null; tela.style.cursor = ""; al.suelta?.(k); }; tela.addEventListener("pointerup", suelta, true); tela.addEventListener("pointercancel", suelta, true);

  function medir() { const q = caja3d.getBoundingClientRect(); if (!q.width || !q.height) return; w = q.width; h = q.height; W.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); W.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const u = (2 * Math.tan((cam.fov * Math.PI) / 360)) / h; tam = u * 25; }
  new ResizeObserver(medir).observe(caja3d); medir();
  const vista = (k) => { const d = 2.85 * Math.max(1, 0.8 / cam.aspect), a = { frente: 0, perfil: X * 0.95, atras: Math.PI, tres: -0.42, visitas: -0.75 }[k] ?? 0, l = k === "visitas" ? 1.3 : 1; orb.target.set(0, 0.67, 0); cam.position.set(Math.sin(a) * d * l, 0.67 + d * 0.2 * l, Math.cos(a) * d * l); orb.update(); }; vista("tres");

  let caida = 0, parpa = 0; const Mz = new THREE.Matrix4(), M2 = new THREE.Matrix4();
  function tumbar(b, dt) { /* gira todo el robot sobre el borde del pie por donde se cayó */
    if (!b) { caida = 0; vuelca.matrix.identity(); vuelca.matrixWorldNeedsUpdate = true; return; } caida = Math.min(1.36, caida + dt * (0.35 + caida * 5)); const [ax, az, bx, bz] = b; v.set(bx - ax, 0, bz - az).normalize(); vuelca.matrix.makeTranslation(ax, 0, az).multiply(Mz.makeRotationAxis(v, -caida)).multiply(M2.makeTranslation(-ax, 0, -az)); vuelca.matrixWorldNeedsUpdate = true;
  }
  /* s: la corrida, o null si se está enseñando */
  function cuadro(dt, s, animo) {
    tumbar(s?.cae, dt); equilibrio(); marca.visible = relleno.visible = punto.visible = aro.visible = !s?.cae; const t = performance.now() / 1000;
    for (const k in asas) { const o = asas[k]; o.visible = ensena; if (ensena) { lugar(k, o.position); const z = asa?.k === k ? 1.35 : encima === k ? 1.2 : 1; o.scale.setScalar(tam * z); o.material.opacity = asa && asa.k !== k ? 0.3 : 0.88; } }
    parpa = t % 3.7 < 0.13 ? 0.12 : 1; cara.ojos.forEach((o) => { o.scale.set(1, s?.cae ? 0.25 : parpa, 1); }); cara.boca.rotation.z = animo === "mal" ? 0 : Math.PI; cara.boca.position.y = animo === "mal" ? -0.04 : -0.02; cara.m.color.set(animo === "mal" ? "#FFB199" : animo === "bien" ? "#B9FF9E" : "#7CF5E3");
    mesas.visible = estado === "mesas"; const k = s?.caja; carton.visible = mesas.visible && (!!k || !s); if (carton.visible) { if (k) { carton.position.set(k.x, k.y, k.z); carton.rotation.y = k.g; carton.visible = !k.ok || k.t < 1.2; if (k.en === "suelta" && !k.ok) k.y = Math.max(0.1, k.y - dt * 1.6); } else { carton.position.set(DE[0], MESA.alto + 0.1, DE[1]); carton.rotation.y = (-MESA.giro * Math.PI) / 180; } } luzMesa.material.color.set(!s || s.sen.caj ? "#37E07C" : "#6A6F78");
    const q = s?.visita; gente.forEach((p, i) => { const mio = q && q.quien === i, u = p.userData; p.visible = !!mio; if (!mio) return; const va = q.tipo === "ve", anda = va && q.t < 1.2, f = q.fuera || 0; p.position.set(va ? 0.1 + f * 1.2 : 0.95, -0.03, va ? q.z + f * 0.6 : 0.3); p.rotation.y = va ? 0 : 1.15; if (f > 0.4) p.rotation.y += 2; const paso = anda || f > 0.4 ? Math.sin(t * 11) * 0.5 : 0; u.pi[0].rotation.x = paso; u.pi[1].rotation.x = -paso; if (va) { u.br[0].rotation.set(-paso, 0, q.ok ? -2.6 + Math.sin(t * 12) * 0.25 : -0.1); u.br[1].rotation.set(paso, 0, 0.1); } else { const ap = q.ok ? 0.1 : 0.28 + Math.sin(t * 22) * 0.2; u.br[0].rotation.set(1.45, 0, ap, "ZXY"); u.br[1].rotation.set(1.45, 0, -ap, "ZXY"); } });
    orb.update(); W.render(E, cam);
  }
  return { cuerpo: c, cuadro, vista, medir, escuchar: (o) => { al = o; }, ensenar: (x) => { ensena = x; if (!x) { asa = null; encima = null; } }, escena: (e) => { estado = e; }, donde: (k) => { cam.updateMatrixWorld(); lugar(k, v).project(cam); const q = dentro(); return [((v.x + 1) / 2) * q.width + q.left, ((1 - v.y) / 2) * q.height + q.top]; }, get asa() { return asa?.k; } };
}
