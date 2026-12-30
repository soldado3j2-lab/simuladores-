/* Las páginas para moverse por el juego, en el mismo orden que Code Island: Inicio → Mapa → Fábrica (sus ejercicios) → Ejercicio.
   Arriba a la izquierda siempre hay un solo botón «←» que dice a dónde regresa. Cada lugar tiene su dirección (#mapa, #fabrica-2, #ejercicio-3a…),
   así también sirven «atrás» del navegador y recargar. Aquí no se decide qué está abierto ni se corre nada: eso llega de juego.js en «c». */
import { FABRICAS, fabDe } from "./datos.js";
import { ZONAS, PASOS, DIF, esOpcional, zonaPasada } from "./lecciones.js";
import { dibujarMapa, dibujoFabrica, TONO } from "./mapa.js";
const PAGINAS = ["inicio", "mapa", "mundo"], zona = (n) => ZONAS.find((z) => z.n === n), numero = (p) => { const l = zona(p.zona).pasos.filter((q) => !q.pro === !p.pro && !q.extra === !p.extra); return [l.findIndex((q) => q.id === p.id) + 1, l.length]; };

export function crearPaginas(c) {
  const { $, esc, av } = c; let lugar = "", dir = "", callado = false, zonaV = 1, pasoV = null, vuelta = null;
  const hecho = (p) => !!av.hechos[p.id], abierta = (n) => c.abierto(ZONAS[ZONAS.findIndex((z) => z.n === n) - 1]?.n || 0), pasada = (n) => zonaPasada(n, av.hechos), falta = () => PASOS.find((p) => !hecho(p) && !esOpcional(p));
  const cuenta = (l) => { const o = l.filter((p) => !esOpcional(p)); return { hechos: o.filter(hecho).length, total: o.length }; }, deFab = (f) => cuenta(PASOS.filter((p) => FABRICAS[f].zonas.includes(p.zona))), ganada = (f) => FABRICAS[f].zonas.every(pasada);
  const barra = (q, que) => `<div class="avance" role="progressbar" aria-label="${que}" aria-valuemin="0" aria-valuemax="${q.total}" aria-valuenow="${q.hechos}"><i style="width:${(100 * q.hechos) / Math.max(1, q.total)}%"></i></div>`;
  const deZona = (n) => PASOS.filter((p) => p.zona === n), primero = (n) => deZona(n).find((p) => !hecho(p) && !esOpcional(p)) || deZona(n)[0], porque = (n) => { const f = fabDe(n), k = FABRICAS[f].zonas.indexOf(n); return `Se abre al pasar ${k ? "la zona " + k : "la " + c.minus(f - 1)}.`; };

  /* ---------- La barra de arriba ---------- */
  function cabeza(t, chico, atras, ir) { $("#titulo").textContent = t; $("#donde").textContent = chico; $("#donde").hidden = !chico; document.title = (t === "Fábricas 3D" ? t : `${t} · Fábricas 3D`) + (c.profe ? " (profesor)" : ""); vuelta = ir; const b = $("#atras"); b.hidden = !atras; b.textContent = "← " + atras; $("#aJuegos").hidden = lugar !== "inicio" || !/^https?:/.test(location.protocol); }
  function poner(l, d) {
    lugar = l; const pag = PAGINAS.includes(l); document.body.toggleAttribute("data-pag", pag); document.body.dataset.lugar = l; $("#paginas").hidden = !pag; for (const q of PAGINAS) $("#" + q).hidden = q !== l; $("main").inert = pag;
    $("#bFabrica").hidden = !["mapa", "mundo"].includes(l); $("#bFabricas").hidden = l !== "fabrica"; if (d !== dir) scrollTo(0, 0); if (pag) { $("#dinero").hidden = $("#iniciar").hidden = true; $("#paginas").scrollTop = 0; }
    if (d !== undefined && d !== dir) { try { if (!callado) history[dir ? "pushState" : "replaceState"](null, "", "#" + d); } catch { /* sin historial: se navega igual con los botones */ } dir = d; }
  }

  /* ---------- Inicio ---------- */
  function inicio() {
    c.parar(); poner("inicio", "inicio"); const q = cuenta(PASOS), n = Object.keys(FABRICAS).filter((f) => ganada(+f)).length, s = falta(); document.body.dataset.fab = s ? s.fab : 10; cabeza("Fábricas 3D", "", "", null);
    $("#inicio").innerHTML = `<div class="iFab"><h2>Los diez pabellones</h2><div class="seis">${Object.keys(FABRICAS).map(Number).map((f) => { const ab = abierta(FABRICAS[f].zonas[0]), d = deFab(f); return `<button data-f="${f}" style="--f:${TONO[f]}"${ab ? "" : ' class="cerrada"'} aria-label="${FABRICAS[f].nombre}. ${ab ? `${d.hechos} de ${d.total} ejercicios` : "Cerrada"}">${dibujoFabrica(f, ab)}<b>${f}. ${FABRICAS[f].corto}</b><small>${ganada(f) ? "✓ Pasada" : ab ? `${d.hechos} de ${d.total}` : "Cerrada"}</small></button>`; }).join("")}</div></div>
      <div class="iDer"><div class="rotulo"><small>Gran feria industrial</small><b>Fábricas 3D</b></div><h2>Programa cada máquina y haz crecer tu fábrica</h2><p>Aprende en los ejercicios. Después arma tu propia fábrica y gana más dinero que nadie.</p>${barra(q, "Ejercicios hechos")}<p class="datos"><span><b>${q.hechos}</b> de ${q.total} ejercicios</span><span><b>${n}</b> de ${Object.keys(FABRICAS).length} fábricas</span></p><button class="si grande" id="iJugar">▶ ${!q.hechos ? "Empezar a jugar" : s ? "Seguir jugando" : "Jugar"}</button><div class="mas"><button id="iMia">Mi fábrica</button><button id="iComp">Competencia y diploma</button></div></div>`;
    $("#iJugar").onclick = () => mapa(); $("#iMia").onclick = () => c.miFabrica(); $("#iComp").onclick = c.verFabricas; $("#inicio").querySelectorAll("[data-f]").forEach((b) => { b.onclick = () => { const l = FABRICAS[b.dataset.f].zonas; mapa(l.find((k) => !pasada(k)) || l[0]); }; }); if (!callado) $("#iJugar").focus({ preventScroll: true });
  }

  /* ---------- Mapa: se escoge una parada y se entra ---------- */
  /* Una sombra abajo o arriba avisa que el mapa sigue */
  const hayMas = (M) => { const v = () => { M.classList.toggle("sigue", M.scrollTop + M.clientHeight < M.scrollHeight - 8); M.classList.toggle("viene", M.scrollTop > 8); }; M.onscroll = v; v(); };
  function mapa(n) { c.parar(); zonaV = n || falta()?.zona || zonaV; poner("mapa", "mapa"); cabeza("Mapa de fábricas", "Fábricas 3D", "Inicio", inicio); pintaMapa(); const M = $("#mapaN"), q = M.querySelector(".elegida").getBoundingClientRect(), m = M.getBoundingClientRect(); M.scrollLeft += q.left + q.width / 2 - m.left - m.width / 2; M.scrollTop += q.top + q.height / 2 - m.top - m.height * 0.62; hayMas(M); $("#entrar").focus({ preventScroll: true }); }
  function pintaMapa() {
    const z = zona(zonaV), f = fabDe(z.n), k = FABRICAS[f].zonas.indexOf(z.n) + 1, ab = abierta(z.n), q = deFab(f), s = primero(z.n), ahora = falta()?.zona; document.body.dataset.fab = f;
    $("#mapaN").innerHTML = dibujarMapa({ elegida: z.n, nombreZona: (n) => zona(n).nombre, estado: (n) => ({ abierta: abierta(n), pasada: pasada(n), ahora: n === ahora, ...cuenta(zona(n).pasos) }) });
    $("#zonas").innerHTML = `<p class="z">Fábrica ${f} · Zona ${k}</p><h2>${z.nombre}</h2><p><b>${z.concepto}.</b> ${k === 1 ? FABRICAS[f].que : ""}</p>${z.abre.length ? `<p class="maq">Máquinas: ${z.abre.map((t) => c.nom(t, f).toLowerCase()).join(", ")}.</p>` : ""}${barra(q, "Avance de esta fábrica")}<p>${q.hechos} de ${q.total} ejercicios de la ${c.minus(f)}.${ab && !pasada(z.n) ? ` Sigue: <b>${esc(c.tx(s.tit, f))}</b>` : ""}</p>${ab ? "" : `<p class="cons">${porque(z.n)}</p>`}<button class="si grande" id="entrar">${ab ? "Entrar" : "Ver qué hay"} →</button>`;
    $("#entrar").onclick = () => mundo(f, primero(zonaV).id); const toca = (n) => { if (n === zonaV) return mundo(fabDe(n), primero(n).id); zonaV = n; pintaMapa(); };
    $("#mapaN").querySelectorAll("[data-f]").forEach((g) => { g.onclick = () => { const l = FABRICAS[g.dataset.f].zonas; toca(l.includes(zonaV) ? zonaV : l.find((n) => !pasada(n)) || l[0]); }; });
    $("#mapaN").querySelectorAll("[data-z]").forEach((g) => { g.onclick = () => toca(+g.dataset.z); g.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); toca(+g.dataset.z); if (lugar === "mapa") $("#entrar").focus({ preventScroll: true }); } }; });
  }

  /* ---------- Fábrica: sus zonas, con los ejercicios en fila ---------- */
  function mundo(f, id) { c.parar(); pasoV = PASOS.find((p) => p.id === id) || primero(FABRICAS[f].zonas.find((n) => !pasada(n)) || FABRICAS[f].zonas[0]); zonaV = pasoV.zona; poner("mundo", "fabrica-" + f); document.body.dataset.fab = f; cabeza(FABRICAS[f].nombre, `Fábrica ${f}`, "Mapa", () => mapa(zonaV)); pintaMundo(f); const e = $("#mundo .elegido"), P = $("#paginas"); if (e) { const a = e.closest(".zonaF").getBoundingClientRect(), b = P.getBoundingClientRect(); P.scrollTop += a.top - b.top - 26; } $("#jugar")?.focus({ preventScroll: true }); }
  function pintaMundo(f) {
    const nodo = (p, i) => { const ab = abierta(p.zona), h = hecho(p); return `<button data-p="${p.id}" class="${h ? "hecho" : ab ? "libre" : "cerrado"}${falta()?.id === p.id ? " ahora" : ""}${p.id === pasoV.id ? " elegido" : ""}" aria-pressed="${p.id === pasoV.id}" aria-label="${i + 1}. ${esc(c.tx(p.tit, f))}. ${DIF[p.tipo]}. ${h ? "Hecho" : ab ? "Por hacer" : "Cerrado"}"><i aria-hidden="true">${h ? "✓" : ab ? i + 1 : '<svg viewBox="0 0 24 24" width="22"><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor"/></svg>'}</i><span>${esc(c.tx(p.tit, f))}</span></button>`; };
    $("#caminos").innerHTML = FABRICAS[f].zonas.map((n, k) => { const z = zona(n), q = cuenta(z.pasos), a = z.pasos.filter((p) => !p.pro && !p.extra), x = z.pasos.filter((p) => p.extra), b = z.pasos.filter((p) => p.pro); return `<section class="zonaF" aria-label="Zona ${k + 1}"><header><h2>Zona ${k + 1}: ${z.nombre}</h2><span>${pasada(n) ? "✓ Pasada" : `${q.hechos} de ${q.total}`}</span></header><p>${abierta(n) ? z.concepto + "." : porque(n)}</p><div class="ruta">${a.map(nodo).join("")}</div>${x.length ? `<p class="tituloPro"><b>Como en una fábrica de verdad, opcional</b> Un paso más, y tu producto vale más.</p><div class="ruta">${x.map(nodo).join("")}</div>` : ""}${b.length ? `<p class="tituloPro"><b>Nivel avanzado, opcional</b> Motor por motor, con sus sensores.</p><div class="ruta">${b.map(nodo).join("")}</div>` : ""}</section>`; }).join("");
    ladoMundo(f); $("#caminos").querySelectorAll("[data-p]").forEach((b) => { b.onclick = () => { if (b.dataset.p === pasoV.id) { if (abierta(pasoV.zona)) c.abrirPaso(pasoV.id); return; } pasoV = PASOS.find((p) => p.id === b.dataset.p); zonaV = pasoV.zona; $("#caminos").querySelectorAll("[data-p]").forEach((q) => { q.classList.toggle("elegido", q === b); q.setAttribute("aria-pressed", q === b); }); ladoMundo(f); }; });
  }
  function ladoMundo(f) {
    const p = pasoV, ab = abierta(p.zona), [i] = numero(p);
    $("#elegido").innerHTML = `<p class="z">Zona ${FABRICAS[f].zonas.indexOf(p.zona) + 1} · ${p.pro ? "Avanzado" : p.extra ? "Paso extra" : "Ejercicio"} ${i} · ${DIF[p.tipo]}${esOpcional(p) && !p.pro ? ", opcional" : ""}</p><h2>${esc(c.tx(p.tit, f))}</h2><p class="texto">${c.tx(p.texto, f)}</p>${p.edita ? `<p>Programas: <b>${p.edita.map((t) => c.nom(t, f).toLowerCase()).join(", ")}</b>.</p>` : ""}${ab ? `<button class="si grande" id="jugar">▶ ${hecho(p) ? "Jugar otra vez" : "Jugar"}</button>` : `<p class="cons">${porque(p.zona)}</p>`}`; if (ab) $("#jugar").onclick = () => c.abrirPaso(p.id);
  }

  /* ---------- Los lugares con la fábrica en 3D ---------- */
  function juego({ banco, paso, fab }) {
    if (banco) { poner("taller", `taller-${banco.t}${paso ? "-" + paso.id : ""}`); cabeza(c.nom(banco.t, fab), "Taller", paso ? "Ejercicio" : "Mi fábrica", c.cerrarBanco); }
    else if (paso && !paso.id.startsWith("prueba")) { const [i, n] = numero(paso); poner("ejercicio", "ejercicio-" + paso.id); zonaV = paso.zona; cabeza(`${paso.pro ? "Avanzado" : paso.extra ? "Paso extra" : "Ejercicio"} ${i} de ${n}`, `${FABRICAS[fab].nombre} · Zona ${FABRICAS[fab].zonas.indexOf(paso.zona) + 1}`, "Ejercicios", () => mundo(paso.fab, paso.id)); }
    else if (paso) { poner("prueba"); cabeza("Prueba de velocidad", "", "Inicio", inicio); }
    else { poner("fabrica", "mi-fabrica"); zonaV = (FABRICAS[fab].zonas.find((n) => !pasada(n) && abierta(n))) || zonaV; cabeza(FABRICAS[fab].nombre, "Mi fábrica", "Mapa", () => mapa(fabDe(zonaV) === fab ? zonaV : FABRICAS[fab].zonas[0])); }
  }
  /* Abre el lugar que dice la dirección. Si ese ejercicio sigue cerrado, muestra su fábrica */
  function abrir(d) {
    document.querySelectorAll("dialog[open]").forEach((q) => q.close()); const [l, a, b] = d.split("-"), p = (id) => PASOS.find((q) => q.id === id), puede = (id) => p(id) && abierta(p(id).zona); callado = true; const antes = dir; dir = d;
    try { if (l === "mapa") mapa(zonaV); else if (l === "fabrica" && FABRICAS[a]) mundo(+a, pasoV && pasoV.fab === +a ? pasoV.id : 0); else if (l === "ejercicio" && puede(a)) c.abrirPaso(a); else if (l === "ejercicio" && p(a)) mundo(p(a).fab, a); else if (d === "mi-fabrica") c.abrirFabrica(); else if (l === "taller" && (b ? puede(b) : antes) && c.hay(a, b)) c.abrirBanco(a); else if (l === "taller" && !b) c.abrirFabrica(); else inicio(); } finally { callado = false; } if (dir !== d) try { history.replaceState(null, "", "#" + dir); } catch { /* igual se juega */ }
  }
  addEventListener("popstate", () => { const d = location.hash.slice(1); if (d !== "velocidad" && d !== dir) abrir(d); });
  $("#atras").onclick = () => vuelta && vuelta();
  /* Teclas, como en Code Island: Esc regresa, las flechas cambian de parada o de ejercicio y Enter entra */
  addEventListener("keydown", (e) => {
    if (!PAGINAS.includes(lugar) || document.querySelector("dialog[open]") || e.ctrlKey || e.altKey || e.metaKey) return; if (e.key === "Escape") { if (vuelta) { e.preventDefault(); vuelta(); } return; } const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return;
    if (lugar === "mapa") { const l = Object.values(FABRICAS).flatMap((q) => q.zonas), n = l[l.indexOf(zonaV) + s]; if (n) { e.preventDefault(); zonaV = n; pintaMapa(); $("#entrar").focus({ preventScroll: true }); } }
    if (lugar === "mundo") { const l = [...$("#caminos").querySelectorAll("[data-p]")], n = l[l.findIndex((q) => q.dataset.p === pasoV.id) + s]; if (n) { e.preventDefault(); n.click(); n.focus({ preventScroll: true }); n.scrollIntoView({ block: "nearest" }); } }
  });
  return { mudo(f) { callado = true; f(); callado = false; }, inicio, mapa, mundo, juego, abrir, get lugar() { return lugar; }, get enPagina() { return PAGINAS.includes(lugar); }, get fabVista() { return fabDe(zonaV); } };
}
