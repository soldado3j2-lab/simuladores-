/* La pantalla del creador: escenario a la izquierda, piezas a la derecha. Se guarda solo (cuenta.js) */
import * as THREE from "three";
import { Muneco } from "./muneco.js"; import { iluminar, FONDOS, pintaFondo } from "./escena.js"; import { ICONOS } from "./iconos.js"; import { T, LADO, mini, retrato } from "./retrato.js"; import * as cta from "./cuenta.js"; import { JUEGOS, avance, nuevos } from "./premios.js"; import { METAS } from "./metas.js";
import { PESTANAS, SECCIONES, PREMIO, LISTOS, COLOR, NOTAS, BASE, ESPECIES, paletaDe, limpia, alAzar } from "./catalogo.js";
const $ = (q) => document.querySelector(q), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const guardada = cta.carga();
let r = limpia(guardada || LISTOS[0].r), tab = guardada ? "cara" : "listos", sec = 0, antes = [], despues = [];
const quieto = matchMedia("(prefers-reduced-motion:reduce)");

/* ---------- escenario ---------- */
const ALTOS = { isla: 1, chimeneas: 1.15, mago: 0.6 };
let R; try { R = new THREE.WebGLRenderer({ canvas: $("#lienzo"), antialias: true }); } catch { $("#sin3d").hidden = false; throw new Error("Sin 3D"); }
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; const S = new THREE.Scene(), K = new THREE.PerspectiveCamera(28, 1, 0.1, 60); iluminar(S, R, true);
const giro = new THREE.Group(); S.add(giro);
const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.16, 56), new THREE.MeshStandardMaterial({ color: "#8CCB5E", roughness: 0.9 })); base.position.y = -0.09; base.receiveShadow = true; S.add(base);
const filo = new THREE.Mesh(new THREE.CylinderGeometry(1.535, 1.635, 0.19, 56), new THREE.MeshBasicMaterial({ color: "#3B2618", side: THREE.BackSide })); filo.position.y = -0.09; S.add(filo);
let M, vuelta = -0.3, meta = -0.2, cam = { y: 1.5, d: 9 }, camM = { y: 1.5, d: 9 }, t0 = performance.now(), fondoPuesto = "", salto = 0, sucio = true;
function encuadre(modo) {
  const h = M.altoTotal, sombrero = r.sombrero !== "no" || ["puntas", "fuego", "nube", "cresta", "mono"].includes(r.pelo) ? 0.35 + (ALTOS[r.sombrero] || 0) : 0.05, a = K.aspect < 0.95 ? 0.95 / K.aspect : 1, aire = M.enAire ? 0.45 : 0;
  if (modo === "cara") return { y: h - M.f.d[1] * 0.92 + aire + (seccion().k === "sombrero" ? (ALTOS[r.sombrero] || 0) * 0.42 : 0), d: (seccion().k === "sombrero" ? 1 + (ALTOS[r.sombrero] || 0) * 0.25 : 1) * 6.3 * Math.max(1, a * 0.95) }; if (modo === "cuerpo") return { y: M.pl + M.tt * 0.62 + aire, d: 5.2 * a }; if (modo === "piernas") return { y: M.pl * 0.75 + aire, d: 4.8 * a };
  return { y: (h + sombrero + aire) / 2 + 0.02, d: Math.max((h + sombrero + aire + 0.55) * 2.12, r.mascota !== "no" ? 7.6 * a : 6.8 * a) };
}
function ponFondo() { const c = R.domElement, k = r.fondo + c.width + "x" + c.height; if (k === fondoPuesto || !c.width) return; fondoPuesto = k; if (S.background && S.background.dispose) S.background.dispose(); const t = new THREE.CanvasTexture(pintaFondo(r.fondo, c.width, c.height)); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; S.background = t; base.material.color.set(FONDOS[r.fondo][0]); }
function rearma() { if (M) M.suelta(); M = new Muneco(r); giro.add(M.grupo); ponFondo(); camM = encuadre(seccion().cam); sucio = true; }
let dpr = Math.min(devicePixelRatio || 1, 2), lentos = 0, ultimo = 0;
function mide() { const b = $("#escenario").getBoundingClientRect(); R.setPixelRatio(dpr); R.setSize(b.width, b.height, false); K.aspect = b.width / b.height; K.updateProjectionMatrix(); if (M) { camM = encuadre(seccion().cam); ponFondo(); } sucio = true; }
function cuadro(ahora) {
  requestAnimationFrame(cuadro); if (document.hidden) return; const dt = Math.min(0.1, (ahora - ultimo) / 1000); if (quieto.matches && !sucio) return;
  /* Si la PC va lenta, primero se bajan las sombras y luego la nitidez; el fondo se queda quieto */
  if (dt > 0.045) { if (++lentos > 24) { lentos = 0; if (R.shadowMap.enabled) { R.shadowMap.enabled = false; S.traverse((o) => o.material && (o.material.needsUpdate = true)); } else if (dpr > 0.75) { dpr = Math.max(0.75, dpr * 0.75); mide(); } } } else lentos = Math.max(0, lentos - 1);
  if (lentos > 6 && dt < 0.1 && cuadro.salta) { cuadro.salta = false; return; } cuadro.salta = true; ultimo = ahora; const k = quieto.matches ? 1 : 1 - Math.exp(-dt * 9); vuelta += (meta - vuelta) * k; for (const q of ["y", "d"]) cam[q] += (camM[q] - cam[q]) * k;
  salto = Math.max(0, salto - dt * 3.2); const e = quieto.matches ? 0 : Math.sin(salto * Math.PI) * 0.07; giro.scale.set(1 - e * 0.6, 1 + e, 1 - e * 0.6); giro.rotation.y = vuelta; M.anima(quieto.matches ? 0.6 : (ahora - t0) / 1000, quieto.matches);
  K.position.set(0, cam.y + cam.d * 0.07, cam.d); K.lookAt(0, cam.y, 0); R.render(S, K); sucio = false; if (!document.body.dataset.listo) document.body.dataset.listo = "1";
}
const esc = $("#lienzo"); let ax = null; esc.addEventListener("pointerdown", (e) => { ax = e.clientX; esc.setPointerCapture(e.pointerId); }); esc.addEventListener("pointermove", (e) => { if (ax === null) return; meta += (e.clientX - ax) * 0.012; vuelta = meta; ax = e.clientX; sucio = true; }); for (const n of ["pointerup", "pointercancel"]) esc.addEventListener(n, () => (ax = null));
const girar = (a) => { meta += a; sucio = true; }; $("#gIzq").onclick = () => girar(-Math.PI / 4); $("#gDer").onclick = () => girar(Math.PI / 4); esc.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") girar(-0.4); else if (e.key === "ArrowRight") girar(0.4); else return; e.preventDefault(); });

/* ---------- miniaturas: cada pieza se ve puesta en el avatar del alumno ---------- */
let cola = [], andando = false;
const memoria = new Map();
function miniatura(receta, modo, k, lienzo) { if (window.AVATAR_SIN_MINIATURAS) return; /* prueba-cuentas.mjs */ cola.push([receta, modo, k, lienzo]); if (!andando) { andando = true; setTimeout(sigue, 30); } }
function sigue() {
  const x = cola.shift(); if (!x) { andando = false; return; } const [receta, modo, k, lienzo] = x, clave = JSON.stringify([receta, modo]); let img = memoria.get(clave);
  if (!img) { mini(); img = document.createElement("canvas"); img.width = img.height = LADO; const c = img.getContext("2d"); if (k === "fondo") c.drawImage(pintaFondo(receta.fondo, LADO, LADO), 0, 0); else {
      const m = new Muneco(receta, { tela: 192, borde: 0.022 }); m.anima(0.6, true); const atras = k === "espalda" || ["trenza", "cola"].includes(receta.pelo) && k === "pelo"; m.grupo.rotation.y = atras ? 2.55 : -0.2; T.S.add(m.grupo); const h = m.altoTotal, V = { cara: [h - m.f.d[1] * (k === "pelo" || k === "sombrero" ? 0.95 : 1), k === "pelo" || k === "sombrero" ? 6.9 : 4.7], cuerpo: [m.pl + m.tt * 0.5, 4.2], piernas: [m.pl * 0.62, k === "zapatos" ? 3 : 3.9], todo: [h / 2 + (m.enAire ? 0.35 : 0.05), h * 3.05] }[modo]; let [y, d] = V, cx = 0; if (k === "sombrero" && ALTOS[receta.sombrero]) { y += 0.35; d = 8.8; }
      if (k === "mascota" && receta.mascota !== "no") { cx = -1.35; y = ["colibri", "dron"].includes(receta.mascota) ? 1.95 : 0.5; d = 3.4; m.grupo.rotation.y = 0; } if (k === "mano" && receta.mano !== "no") { cx = 0.75; y = m.pl + m.tt * 0.9 + (m.enAire ? 0.3 : 0); d = 6; } if (modo !== "todo" && m.enAire) y += m.enAire;
      T.K.position.set(cx, y + d * 0.06, d); T.K.lookAt(cx, y, 0); T.R.render(T.S, T.K); c.drawImage(T.R.domElement, 0, 0); m.suelta(); }
    if (memoria.size > 260) memoria.delete(memoria.keys().next().value); memoria.set(clave, img); }
  lienzo.getContext("2d").clearRect(0, 0, LADO, LADO); lienzo.getContext("2d").drawImage(img, 0, 0); lienzo.dataset.ok = "1"; setTimeout(sigue, 0);
}

/* ---------- panel ---------- */
const pest = () => PESTANAS.find((p) => p.id === tab), seccion = () => pest().s[sec] || pest().s[0];
const con = (k, v) => { const n = { ...r, [k]: v }; if (k === "especie") { const viejo = ESPECIES.find((e) => e.id === r.especie), nuevo = ESPECIES.find((e) => e.id === v); if (viejo !== nuevo) n.c = { ...r.c, ...nuevo.c }; } return n; };
function cambia(n, nuevoColor) { n = limpia(n); if (igual(n, r)) return; if (!nuevoColor || nuevoColor === "fin") { antes.push(r); if (antes.length > 60) antes.shift(); despues = []; } r = n; aplica(); }
function aplica() { salto = 1; rearma(); cta.guarda(r); pinta(); }
$("#pestanas").innerHTML = PESTANAS.map((p) => `<button role="tab" data-tab="${p.id}">${ICONOS[p.id]}<span>${p.n}</span></button>`).join("");
$("#pestanas").onclick = (e) => { const b = e.target.closest("[data-tab]"); if (!b) return; tab = b.dataset.tab; sec = 0; $("#opciones").scrollTop = 0; camM = encuadre(seccion().cam); if (seccion().k === "espalda") meta = Math.PI * 0.86; else if (Math.abs(meta) > 1.2) meta = -0.2; sucio = true; pinta(); };
$("#partes").onclick = (e) => { const b = e.target.closest("[data-sec]"); if (!b) return; const era = seccion().k; sec = +b.dataset.sec; $("#opciones").scrollTop = 0; camM = encuadre(seccion().cam); if (seccion().k === "espalda") meta = Math.PI * 0.86; else if (era === "espalda") meta = -0.2; sucio = true; pinta(); };
/* ---------- premios ---------- */
const tengo = new Set(cta.premios()), piezaDe = (j) => { const [k, id] = Object.keys(PREMIO).find((x) => PREMIO[x] === j).split("|"), s = SECCIONES.find((x) => x.k === k); return { k, id, s, n: s.o.find((o) => o.id === id).n }; };
let porVer = [];
function ventana(j) {
  const p = piezaDe(j), ganada = tengo.has(j), a = avance(j, cta.deGrupo()), J = JUEGOS[j]; $("#pt").textContent = ganada ? `¡Ganaste ${p.n}!` : p.n; $("#pTxt").textContent = ganada ? `Es tu premio por terminar ${J.n}.` : `Es un premio de ${J.n}. ${J.que} para ganar esta pieza. Llevas ${a.van} de ${a.total}.`; $("#pBarra").hidden = ganada; $("#pBarra i").style.width = (100 * a.van) / a.total + "%"; $("#pSi").hidden = !ganada; $("#pNo").textContent = ganada ? "Después" : "Cerrar";
  const c = $("#pFoto").getContext("2d"); c.clearRect(0, 0, 296, 296); c.drawImage(retrato(limpia({ ...con(p.k, p.id), ...(p.k === "mano" ? { pose: "saludo" } : {}) }), 296, false, p.k === "espalda" ? 2.75 : undefined), 0, 0); $("#pSi").onclick = () => { cambia(con(p.k, p.id)); const t = PESTANAS.findIndex((q) => q.s.includes(p.s)); tab = PESTANAS[t].id; sec = PESTANAS[t].s.indexOf(p.s); if (p.k === "espalda") meta = Math.PI * 0.86; pinta(); $("#premio").close(); }; if (!$("#premio").open) $("#premio").showModal();
}
$("#pNo").onclick = () => $("#premio").close(); $("#premio").addEventListener("close", () => { const j = porVer.shift(); if (j) ventana(j); });
/* Se mira al abrir y al volver a esta pestaña desde un juego */
function premia() { const L = nuevos([...tengo], cta.deGrupo()); if (!L.length) return; L.forEach((j) => tengo.add(j)); cta.gana(L); pinta(); porVer.push(...L); if (!$("#premio").open && !$("#final").open) ventana(porVer.shift()); }
let dibujada = "";
function pinta() {
  const p = pest(), s = seccion(), nota = NOTAS[r.especie + "|" + s.k]; for (const b of document.querySelectorAll("#pestanas button")) b.setAttribute("aria-selected", b.dataset.tab === tab);
  const act = document.activeElement, foco = act && act.dataset && (act.dataset.op ? `[data-op="${act.dataset.op}"]` : act.dataset.sec ? `[data-sec="${act.dataset.sec}"]` : act.dataset.col ? `[data-col="${act.dataset.col}"][data-k="${act.dataset.k}"]` : "");
  $("#partes").innerHTML = p.s.length > 1 ? p.s.map((x, i) => `<button data-sec="${i}" aria-pressed="${x === s}">${x.n}</button>`).join("") : `<h2>${s.n}</h2>`;
  const sinColor = nota || (s.k !== "talla" && s.k !== "material" && r[s.k] === "no");
  $("#colores").innerHTML = sinColor || !s.col ? "" : s.col.filter((k) => !(k === "pelo" && s.k === "cejas" && r.cejas === "no")).map((k) => { const v = r.c[k], P = paletaDe(k, r.especie), propio = !P.includes(v); return `<div class="tira"><b id="t-${k}">${COLOR[k]}</b><div role="group" aria-labelledby="t-${k}">${P.map((c, i) => `<button class="col" style="--c:${c}" data-k="${k}" data-col="${c}" aria-label="Color ${i + 1}" aria-pressed="${c === v}"></button>`).join("")}<label class="col otro" style="--c:${propio ? v : "conic-gradient(#f33,#fd3,#3c5,#3cf,#63f,#f3a,#f33)"}" data-puesto="${propio}" title="Otro color">${ICONOS.color}<input type="color" value="${v.toLowerCase()}" data-k="${k}" aria-label="Otro color para ${COLOR[k].toLowerCase()}"></label></div></div>`; }).join("");
  const op = s.k === "listos" ? LISTOS.map((x, i) => ({ id: String(i), n: x.n, r: limpia(x.r) })) : s.o.map((o) => ({ ...o, r: con(s.k, o.id) })), donde = $("#opciones"), claveD = tab + sec + (nota || ""); cola = [];
  if (dibujada !== claveD) { let g = ""; donde.innerHTML = nota ? `<p class="nota">${nota}</p>` : op.map((o) => { const t = o.g && o.g !== g ? `<h3>${(g = o.g)}</h3>` : ""; return `${t}<button class="op" data-op="${o.id}"><canvas width="${LADO}" height="${LADO}"></canvas><span>${o.n}</span>${o.premio ? `<i class="candado" hidden>${ICONOS.candado}</i>` : ""}</button>`; }).join(""); dibujada = claveD; }
  if (!nota) op.forEach((o) => { const b = donde.querySelector(`[data-op="${o.id}"]`), on = s.k === "listos" ? igual(o.r, r) : r[s.k] === o.id; b.setAttribute("aria-pressed", on); if (o.premio) { const cerrada = !tengo.has(o.premio) && !on; b.toggleAttribute("data-cerrada", cerrada); b.querySelector(".candado").hidden = !cerrada; b.setAttribute("aria-label", cerrada ? `${o.n}. Se gana en ${JUEGOS[o.premio].n}` : o.n); } const quietoR = { ...o.r, ...(s.k === "pose" || s.k === "listos" ? {} : { pose: s.k === "mano" ? "saludo" : "parado" }), ...(s.k === "mascota" || s.k === "listos" ? {} : { mascota: "no" }), ...(tab === "cara" ? { lentes: "no", sombrero: "no" } : {}), ...(s.k === "fondo" ? {} : { fondo: "pradera" }), ...(s.k === "espalda" || s.k === "listos" || s.k === "pose" ? {} : { espalda: "no" }), ...(s.k === "mano" || s.k === "listos" || s.k === "pose" ? {} : { mano: "no" }) }; miniatura(s.k === "fondo" ? { ...limpia({}), fondo: o.id } : quietoR, s.cam, s.k, b.firstChild); });
  $("#deshacer").disabled = !antes.length; $("#rehacer").disabled = !despues.length; for (const c of document.querySelectorAll(".col[aria-pressed=true]")) { const f = c.parentElement; if (f.scrollWidth > f.clientWidth) f.scrollLeft = c.offsetLeft - f.offsetLeft - 60; } if (foco) { const f = document.querySelector(foco); if (f && f !== document.activeElement) f.focus({ preventScroll: true }); }
}
$("#opciones").onclick = (e) => { const b = e.target.closest("[data-op]"); if (!b) return; const s = seccion(); if (b.hasAttribute("data-cerrada")) return ventana(PREMIO[s.k + "|" + b.dataset.op]); cambia(s.k === "listos" ? LISTOS[+b.dataset.op].r : con(s.k, b.dataset.op)); if (s.k === "listos") { meta = -0.2; $("#aviso").textContent = LISTOS[+b.dataset.op].n; } };
$("#colores").addEventListener("click", (e) => { const b = e.target.closest("[data-col]"); if (b) cambia({ ...r, c: { ...r.c, [b.dataset.k]: b.dataset.col } }); });
/* Mientras se arrastra en el selector solo cambia el muñeco; al soltar se guarda un solo paso para deshacer */
let previo = null, espera = 0; $("#colores").addEventListener("input", (e) => { const k = e.target.dataset.k; if (!k) return; previo = previo || r; const v = e.target.value; clearTimeout(espera); espera = setTimeout(() => { r = limpia({ ...r, c: { ...r.c, [k]: v } }); rearma(); }, 40); });
$("#colores").addEventListener("change", (e) => { const k = e.target.dataset.k; if (!k) return; clearTimeout(espera); const n = { ...(previo || r), c: { ...(previo || r).c, [k]: e.target.value } }; r = previo || r; previo = null; cambia(n); });
$("#deshacer").onclick = () => { if (!antes.length) return; despues.push(r); r = antes.pop(); aplica(); }; $("#rehacer").onclick = () => { if (!despues.length) return; antes.push(r); r = despues.pop(); aplica(); };
$("#azar").onclick = () => { cambia(alAzar()); meta += Math.PI * 2; };
addEventListener("keydown", (e) => { if (!(e.ctrlKey || e.metaKey)) return; const k = e.key.toLowerCase(); if (k === "z") { e.preventDefault(); (e.shiftKey ? $("#rehacer") : $("#deshacer")).click(); } if (k === "y") { e.preventDefault(); $("#rehacer").click(); } });

/* ---------- foto ---------- */
const chica = (x) => retrato(x, 96, true).toDataURL("image/webp", 0.85);
const alDia = () => { cta.ponFoto(r, chica(r)); window.dispatchEvent(new Event("avatar-foto")); }; if (guardada && cta.cuenta() && !cta.fotoAlDia(r)) setTimeout(alDia, 1500);
$("#listo").onclick = async () => {
  cola = []; $("#foto").src = retrato(r).toDataURL("image/png"); const c = cta.cuenta(), G = cta.grupo(); if (c) { cta.guarda(r); alDia(); }
  $("#mio").textContent = c ? "Guardando en tu cuenta…" : "Quedó guardado solo en esta PC." + (typeof CUENTAS === "undefined" ? "" : " Entra con tu usuario para tenerlo en todos los juegos.");
  $("#grupo").replaceChildren(...G.map((a) => { const f = document.createElement("figure"), i = new Image(), n = document.createElement("figcaption"); i.src = chica(limpia(a.r)); i.alt = ""; n.textContent = a.nombre; f.append(i, n); return f; })); $("#miGrupo").hidden = !G.length; if (!$("#final").open) $("#final").showModal();
  if (c) { await cta.sube(); $("#mio").textContent = cta.estado() === "ok" ? "Quedó guardado en tu cuenta. Tu foto sale en los juegos." : "Por ahora quedó en esta PC. Se sube a tu cuenta cuando haya conexión."; }
}; $("#final").addEventListener("close", () => pinta());
$("#bajar").onclick = () => { const a = document.createElement("a"); a.href = $("#foto").src; a.download = "mi-avatar.png"; a.click(); }; $("#sigue").onclick = () => $("#final").close();
if (!/^https?:$/.test(location.protocol) || !location.pathname.includes("/avatar")) $("#aJuegos").hidden = true;
for (const [id, i] of [["#azar", "dado"], ["#deshacer", "atras"], ["#rehacer", "adelante"], ["#gIzq", "izq"], ["#gDer", "der"], ["#bajar", "foto"]]) $(id).insertAdjacentHTML("afterbegin", ICONOS[i]);
setTimeout(premia, 900); addEventListener("visibilitychange", () => { if (!document.hidden) premia(); });
rearma(); mide(); cam = { ...camM }; new ResizeObserver(mide).observe($("#escenario")); pinta(); requestAnimationFrame(cuadro); quieto.addEventListener("change", () => (sucio = true));
window.__avatar = { get r() { return r; }, get M() { return M; }, get cola() { return cola.length + (andando ? 1 : 0); }, cambia, alAzar, PREMIO, METAS, LISTOS, chica,
  /* Para la prueba: arma cada opción con cada especie, sombreros sobre cada peinado y 150 al azar, y busca medidas rotas */
  revisa() { const L = [], fallas = []; for (const e of ESPECIES) for (const s of SECCIONES) for (const o of s.o) L.push({ ...BASE, especie: e.id, [s.k]: o.id }); const de = (k) => SECCIONES.find((s) => s.k === k).o; for (const a of de("pelo")) for (const b of de("sombrero")) L.push({ ...BASE, pelo: a.id, sombrero: b.id }); for (let i = 0; i < 150; i++) L.push(alAzar()); for (const x of LISTOS) L.push(x.r);
    for (const x of L) { try { const m = new Muneco(x, { tela: 16 }); m.anima(1.7); m.grupo.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(m.grupo), v = [...c.min.toArray(), ...c.max.toArray()]; if (v.some((n) => !Number.isFinite(n) || Math.abs(n) > 6)) fallas.push(x.especie + " medidas " + v.map((n) => n.toFixed(1))); m.suelta(); } catch (er) { fallas.push(`${x.especie}/${x.pelo}/${x.sombrero}: ${er.message}`); } } return { n: L.length, fallas }; } };
