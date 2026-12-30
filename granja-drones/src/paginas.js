/* ---------- Pantallas: Inicio → Lecciones → módulo → ejercicio ----------
   El mismo recorrido de Code Island: una cosa a la vez y siempre «←» arriba a la izquierda. La dirección lleva el lugar (#modulo-4),
   así también sirve el botón de atrás del celular. FOTOS_P lo pone build.mjs. */
const TITULO_JUEGO = "Granja de drones", DEL_CURSO = RUTA.filter((i) => !TODAS[i].bioma);
let sitio = "", listo = false, yendo = false;
const fuera = () => !$("#mapa").hidden, esNivel = (s) => !/^(inicio|lecciones|modulo-\d|lugar-\w+)$/.test(s);
const abiertoM = (n) => !cierre(TODAS[MODULOS[n].unidades[0]].aprende[0]), pasadasDe = (n) => MODULOS[n].unidades.filter(pasada).length;
/* La primera lección sin pasar. Si alguien ya iba más adelante cuando se agregó un taller, no lo regresa */
const porPasar = () => DEL_CURSO.find((k) => !pasada(k) && !(k >= N_TALLER && guardado.aprendidas.some((j) => j < N_TALLER && RUTA.indexOf(j) > RUTA.indexOf(k))));
const deUnidad = (i) => (!guardado.aprendidas.includes(i) ? TODAS[i].aprende[0] : TODAS[i].ejercicios.find((q) => !hecho(q)));
function arribaDe(s) {
  if (s === "inicio") return null; if (s === "lecciones") return ["inicio", "Inicio"]; if (!esNivel(s)) return ["lecciones", "Lecciones"];
  if (M.bioma) return ["lugar-" + M.bioma, TODAS[deBioma(M.bioma)].lugar]; if (M.libre) return ["inicio", "Inicio"]; const n = moduloDe(M.unidad); return ["modulo-" + n, `Módulo ${n + 1}`];
}
const fotoP = (k) => `style="background-image:url(${FOTOS_P[k]})"`, barraP = (n, de) => `<div class="avance" role="img" aria-label="${n} de ${de}"><i style="width:${n / de * 100}%"></i></div>`;
const tarjetaP = (s, foto, chico, t, txt, c, fin) => `<button class="lugar" data-va="${s}" ${fotoP(foto)}${c ? " disabled" : ""}><span class="pie-l"><small>${chico}</small><b>${t}</b><span>${txt}</span><em>${c ? "Cerrado. " + c : fin}</em></span></button>`;
const seccion = (i, t) => { const u = TODAS[i], c = cierre(u.aprende[0]), ya = guardado.aprendidas.includes(i); return `<section class="${c ? "cerrada" : ""}"><h3>${t}${u.concepto}${pasada(i) ? ' <span class="ya">pasada</span>' : ""}</h3><div class="cartas"><button data-m="u${i + 1}-0"${c ? " disabled" : ""} class="${ya ? "hecha" : ""}"><b>Aprende</b><span>${u.aprende.length} pantallas</span><span>${ya ? "Visto" : c || "Empieza aquí"}</span></button>${u.ejercicios.map((q) => boton1(q)).join("")}</div></section>`; };
const trazo = (d, mas = "") => `<svg viewBox="0 0 24 24"${mas}>${d}</svg>`, CANDADO = trazo('<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>', ' class="ico" aria-hidden="true"');
/* La escarapela: el premio de las ferias agrícolas */
const ESCARAPELA = '<svg class="escarapela" viewBox="0 0 48 60" aria-hidden="true"><path d="M15 32l-7 24 9-4 6 7 3-24zM33 32l7 24-9-4-6 7-3-24z" fill="#1D5E9E"/><path d="M24 1l5 5 7-2 2 7 7 2-2 7 5 5-5 5 2 7-7 2-2 7-7-2-5 4-5-4-7 2-2-7-7-2 2-7-5-5 5-5-2-7 7-2 2-7 7 2z" fill="#2E86C1" stroke="#17466F" stroke-width="1.5"/><circle cx="24" cy="24" r="12" fill="#FFF6E0" stroke="#17466F" stroke-width="1.5"/><path d="M18 24l4.5 5L31 19" fill="none" stroke="#2F6B3C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SOBRES = {
  lecciones: trazo('<path d="M3 10l2-6h14l2 6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 13v7h14v-7"/>'), libre: trazo('<path d="M12 21v-9M12 13c-6 0-7-4-7-7 5 0 7 2 7 7zM12 10c0-4 2-6 7-6 0 4-2 6-7 6zM5 21h14"/>'),
  kit: trazo('<path d="M4 6h16v12H4zM8 18v3M12 18v3M16 18v3M8 6V3M12 6V3M16 6V3"/><circle cx="12" cy="12" r="2.5"/>'), mesa: trazo('<path d="M14 6a4 4 0 0 1 5-3l-2.500 3 1.500 2 3.500-1a4 4 0 0 1-5.500 4L8 19.500a2 2 0 0 1-3.500-3L13 9"/>'),
  tienda: trazo('<path d="M7 9V7a5 5 0 0 1 10 0v2M4 9h16l-1 12H5z"/>'), diploma: trazo('<path d="M4 4h16v11H4zM8 8h8M8 11h5M14 15v6l2-1.500 2 1.500v-6"/>'),
};
const PINTA = {
  inicio() {
    const i = porPasar(), q = i === undefined ? null : deUnidad(i), n = DEL_CURSO.filter(pasada).length, nuevo = !guardado.aprendidas.length;
    const sobre = (va, t, txt, c = "") => `<button class="sobre s-${va}" data-va="${va}"${c ? " disabled" : ""}><i aria-hidden="true">${SOBRES[va]}</i><b>${t}</b><span>${c || txt}</span></button>`;
    return `<div class="letrero"><p>Aprende Arduino con</p><h1>${TITULO_JUEGO}</h1><p class="que">Programa con bloques, haz crecer tu granja y lleva tu programa a una placa de verdad.</p>${barraP(n, DEL_CURSO.length)}<p class="cuantas"><b>${n}</b> de ${DEL_CURSO.length} lecciones · <b>${guardado.monedas}</b> monedas</p>
      <button id="seguir" data-va="${q ? q.id : "libre"}">▶ ${nuevo ? "Empezar" : q ? "Seguir" : "Jugar en mi granja"}</button>${q && !nuevo ? `<p class="cuantas">${nombreDe(i)}: ${q.titulo}</p>` : ""}</div>
      <div class="repisa">${sobre("lecciones", "Lecciones", "El mapa de la feria: 8 puestos")}${sobre("libre", "Mi granja", "Prueba lo que aprendiste, sin tareas")}${sobre("kit", "Mi kit", "Mueve el dron con botones y sensores")}${sobre("mesa", "Mi mesa", "Inventa tu proyecto con tus piezas", cierre(MESA))}${sobre("tienda", "Tienda", "Drones, mascotas y adornos")}${ganadas() < UNIDADES.length ? "" : sobre("diploma", "Mi diploma", "Terminaste el curso")}</div>`;
  },
  /* Cada puesto de la feria es un módulo. LETREROS dice dónde va cada letrero, en el mapa acostado y en el parado */
  lecciones: () => { const aqui = porPasar(), m = aqui === undefined ? -1 : moduloDe(aqui); return `<div class="feria"><h1>Lecciones</h1>${MODULOS.map((q, n) => { const h = pasadasDe(n), de = q.unidades.length, c = !abiertoM(n), [a, b] = LETREROS.map((l) => l[n]); const s = LETREROS.map((_, k) => SIEMBRAS[k][n]); return `${c ? "" : `<i class="siembra" style="--n:${n};--e:${h === de ? 1 : 0};--x:${s[0][0]}%;--y:${s[0][1]}%;--w:${s[0][2]}%;--px:${s[1][0]}%;--py:${s[1][1]}%;--pw:${s[1][2]}%"></i>`}<button class="puesto${n === m ? " aqui" : ""}${h === de ? " listo" : ""}" data-va="modulo-${n}" style="--x:${a[0]}%;--y:${a[1]}%;--px:${b[0]}%;--py:${b[1]}%"${c ? " disabled" : ""} title="${q.unidades.map((i) => TODAS[i].concepto).join(", ")}">${n === m ? '<em>Sigue aquí</em>' : ""}<small>Módulo ${n + 1}</small><b>${q.nombre}</b><span>${c ? `${CANDADO} Pasa el módulo ${n}` : h === de ? `${ESCARAPELA} Terminado` : `${h} de ${de} lecciones`}</span></button>`; }).join("")}</div>
    <h2>Expediciones</h2><p>Lugares con animales nuevos. Son para después de la unidad 10.</p><div class="lugares tres">${BIOMAS.map((u) => tarjetaP("lugar-" + u.bioma, u.bioma, "Expedición", u.lugar, u.concepto, cierre(u.aprende[0]), `${guardado.album.filter((k) => FAUNA[k] && FAUNA[k].bioma === u.bioma).length} de 12 especies`)).join("")}</div>`; },
  modulo(x) { const n = +x, m = MODULOS[n], us = m.unidades; return `<div class="cinta-m" ${fotoP("m" + (n + 1))}><div><small>Módulo ${n + 1}</small><h1>${m.nombre}</h1></div></div><p>En cada lección aprendes primero y practicas después. La pasas con los <b>fáciles</b> y el <b>medio</b>; difícil ★ y extremo ★★ son opcionales.</p>${us.map((i) => seccion(i, `${TODAS[i].lugar || "Unidad " + (i + 1)}. `)).join("")}${pieModulo(us.at(-1))}`; },
  lugar(b) { const i = deBioma(b), u = TODAS[i], c = cierre(u.reserva); return `<div class="cinta-m" ${fotoP(b)}><div><small>Expedición</small><h1>${u.lugar}</h1></div></div><p><button data-m="${u.reserva.id}" class="irA"${c ? " disabled" : ""}>Ir a mi reserva</button>${c ? " Se abre al terminar «Aprende»." : ""}</p>${seccion(i, "")}`; },
};
function pintaP() {
  const [k, x] = sitio.split("-"); $("#hoja").innerHTML = PINTA[k](x); $("#mapa").dataset.p = k; const a = arribaDe(sitio); $("#mapa .arriba").hidden = !a; if (a) $("#mapa .arriba").textContent = "← " + a[1];
  /* El ejercicio que toca se ve de una vez */
  const i = porPasar(), b = k === "modulo" && i !== undefined && $(`#hoja [data-m="${deUnidad(i).id}"]`); if (b) { b.classList.add("sigue"); b.lastChild.textContent = "Sigue aquí"; }
}
/* La historia guarda el camino. Así, subir a un lugar por donde ya se pasó es volver atrás y no agrega pasos */
function anota(s, sube) {
  if (!listo || yendo) return;
  try {
    const c = (history.state && history.state.camino) || [], j = c.lastIndexOf(s); if (j >= 0 && j === c.length - 1) return;
    if (j >= 0) { yendo = true; history.go(j - c.length + 1); return; }
    const cambia = sube || !c.length || (esNivel(s) && esNivel(c.at(-1))); history[cambia ? "replaceState" : "pushState"]({ camino: [...(cambia ? c.slice(0, -1) : c), s] }, "", "#" + s);
  } catch { /* sin historia, los botones de la pantalla funcionan igual */ }
}
/* Lo llama «abrir»: se ve un ejercicio, la granja o la mesa */
function enNivel(id) { sitio = id; $("#mapa").hidden = true; $("header").inert = $("main").inert = false; $("#bVolver").textContent = "← " + arribaDe(id)[1]; anota(id); }
function verPagina(s, sube) {
  if (corriendo) $("#run").onclick(); sitio = s; $("#gano").hidden = true; pintaP(); $("#mapa").hidden = false; $("header").inert = $("main").inert = true; $("#mapa").scrollTop = 0; $("#mapa").focus({ preventScroll: true }); $("#hoja .sigue, #hoja .aqui")?.scrollIntoView({ block: "nearest" }); anota(s, sube);
}
const existe = (s) => { const [k, x] = s.split("-"); if (!esNivel(s)) return k === "modulo" ? !!MODULOS[x] && abiertoM(+x) : k !== "lugar" || BIOMAS.some((u) => u.bioma === x && !cierre(u.aprende[0])); const q = buscaNivel(s); return !!q && !cierre(q); };
function va(s, sube) {
  if (s === "tienda") { $("#bEquipo").onclick(); return; } if (s === "diploma") { diploma(); $("#diploma").showModal(); return; }
  if (!existe(s)) s = "inicio"; if (!esNivel(s)) verPagina(s, sube); else if (!corriendo) abrir(s);
}
$("#hoja").onclick = (e) => { const b = e.target.closest("[data-va],[data-m]"); if (b) va(b.dataset.va || b.dataset.m); };
$("#hoja").addEventListener("click", (e) => { const b = e.target.closest("[data-repaso]"); if (b) repasar(+b.dataset.repaso); });
$("#bVolver").onclick = $("#mapa .arriba").onclick = () => va(arribaDe(sitio)[0], true);
for (const d of ["#repaso", "#equipo"]) $(d).addEventListener("close", () => { if (fuera()) pintaP(); });
addEventListener("popstate", () => {
  const s = location.hash.slice(1) || "inicio"; if (yendo) { yendo = false; if (s !== sitio) anota(sitio); return; }
  for (const d of $$("dialog[open]")) d.close(); if (s !== sitio) va(s);
});
if (/^https?:/.test(location.protocol)) $("#aJuegos").hidden = false;
/* Al ganar caen semillas y pétalos. Al pasar una lección, además, la escarapela */
function fiesta(pasa) {
  $("#gano .escarapela")?.remove(); if (pasa) $("#gano").insertAdjacentHTML("afterbegin", ESCARAPELA); $("#semillas")?.remove(); if (quieto) return;
  const c = ["#B3392F", "#F2B632", "#2E86C1", "#3E9B4F", "#FFF6E0"], n = document.createElement("div"); n.id = "semillas"; n.ariaHidden = "true"; n.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${c[i % 5]};animation-delay:${(i % 9) * 0.09}s;animation-duration:${1.6 + (i % 5) * 0.25}s"></i>`).join(""); $("#escena").append(n); setTimeout(() => n.remove(), 3600);
}
