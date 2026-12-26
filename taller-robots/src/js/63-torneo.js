"use strict";
/* Pantallas del torneo: juntar robots, partidos, tablas y premios. La cuenta la lleva 44-torneo.js */
const CLAVE_T = "tallerTorneo_v1"; let tor = nuevoTorneo();
try { tor = abreTorneo(JSON.parse(localStorage.getItem(CLAVE_T) || "null"), VERSION); } catch (e) { /* sin almacenamiento o dañado: se empieza vacío */ }
const guardaT = () => { try { localStorage.setItem(CLAVE_T, JSON.stringify(empacaTorneo(tor, VERSION))); } catch (e) { /* bloqueado: vale solo en esta sesión */ } };
/* tv: qué se mira · enT: lo que se ve en 3D ({ p: partido } o { td: tanda }) · faena: lo que se está resolviendo rápido · avisoT: resultado de abrir archivos */
let tv = "", enT = null, faena = null, avisoT = null, velT = 1;
const nomT = (i) => (i == null ? "Por definir" : esc(tor.R[i].nombre)), ptoT = (i) => (i == null ? '<i class="pto vacio"></i>' : `<i class="pto" style="background:${tor.R[i].color}"></i>`), botonT = (k, v, t, c = "sec", x = "") => `<button class="${c}" data-${k}="${v}" ${x}>${t}</button>`;
const duelistas = (p) => [tor.R[p.a], tor.R[p.b]], corrT = () => (enT.td ? enT.td.I.map((i) => tor.R[i]) : []);
const plural = (n, u, v) => `${n} ${n === 1 ? u : v}`;

function hojaTorneo() {
  const h = $("#hoja"), y = h.scrollTop; h.innerHTML = tor.fase === "lista" ? hojaLista() : hojaJuego(); h.scrollTop = y;
}
/* ---------- 1. Juntar los robots ---------- */
function hojaLista() {
  const n = tor.R.length, no = faltaTorneo(tor), ap = aptosT(tor), c = indices(tor, 0).length, s = indices(tor, 1).length;
  const seran = no ? "" : [tor.tipo !== "sumo" && plural(tandasDe(tor).length, "carrera", "carreras"), tor.tipo !== "carrera" && plural(cuentaSumo(s), "combate", "combates")].filter(Boolean).join(" y ");
  const ins = (i, k, t) => (ap[i][k] ? `<span class="ins ok">✓ ${t}</span>` : `<span class="ins mal">${t}: ${esc((porQueNo(k ? deSumo(tor.R[i]) : tor.R[i])[0] || [""])[0])}</span>`);
  return `<div class="intro"><h2>Torneo del curso</h2><p>Cada grupo guarda su robot en un archivo con «Compartir mi robot». Abre aquí todos los archivos juntos y el juego arma las carreras, los combates y la tabla.</p></div>
    <div class="tor2"><section class="caja"><h3>1. ¿En qué compiten?</h3><div class="seg">${Object.entries(TIPOS_T).map(([k, t]) => botonT("totipo", k, t, k === tor.tipo ? "on" : "", `aria-pressed="${k === tor.tipo}"`)).join("")}</div>
      <h3>2. Trae los robots</h3><label class="ir elige">Elegir archivos<input type="file" id="arcT" accept=".txt,text/plain" multiple></label>
      <textarea class="cod" id="codT" aria-label="Códigos de los robots" placeholder="O pega aquí los códigos, uno debajo del otro"></textarea>${botonT("topega", 1, "Agregar los códigos pegados")}
      ${avisoT ? `<div role="status">${avisoT.bien ? `<p class="av bien">${avisoT.bien}</p>` : ""}${avisoT.mal.map((t) => `<p class="av mal">${esc(t)}</p>`).join("")}</div>` : ""}
      <div class="dos">${botonT("tomios", 1, "Agregar mi robot y los recibidos")}${botonT("toinv", 1, "Invitar a 4 robots del Taller")}</div></section>
    <section class="caja"><h3>3. Revisa la lista <span>${n} de ${TOPE_TORNEO}</span></h3>${n ? `<ul class="lisT">${tor.R.map((r, i) => `<li>${ptoT(i)}<div><b>${esc(r.nombre)}</b><small>${piezasDe(r)}</small>${tor.tipo !== "sumo" ? ins(i, 0, "Carreras") : ""}${tor.tipo !== "carrera" ? ins(i, 1, "Sumo") : ""}</div>${botonT("toquita", i, "Quitar", "", `aria-label="Quitar ${esc(r.nombre)}"`)}</li>`).join("")}</ul>` : '<p class="que">Todavía no hay robots.</p>'}
      <button class="ir" data-toini="1" ${no ? "disabled" : ""}>Empezar el torneo</button><p class="que">${no ? (n ? no : "") : `Serán ${seran}, con ${plural(new Set([...indices(tor, 0), ...indices(tor, 1)]).size, "robot", "robots")}${tor.tipo === "todo" && c !== s ? ` (${c} en carreras y ${s} en sumo)` : ""}.`}</p>${n ? botonT("tovacia", 1, "Quitar todos") : ""}</section></div>`;
}
/* Combates que salen con n robots: grupos más eliminatorias */
const cuentaSumo = (n) => { const k = n < 3 ? 0 : n < 6 ? 1 : n < 12 ? 2 : 4; let t = [1, 1, 4, 0, 8][k]; for (let g = 0; g < k; g++) { const m = Math.floor((n + g) / k); t += (m * (m - 1)) / 2; } return t; };
function metenRobots(textos, dañados = []) {
  let bien = 0, igual = 0; const mal = [...dañados]; for (const { t, de } of textos) {
    const L = codigosDe(t); if (!L.length) { mal.push(`${de}: no es un robot del Taller.`); continue; }
    for (const x of L) { const q = desempacar(x); if (q.error) { mal.push(`${de}: ${q.error}`); continue; } const e = entraRobot(tor, limpiarMio(q.r)); if (e === "lleno") { mal.push(`Ya hay ${TOPE_TORNEO} robots, que es el máximo. ${q.r.nombre} no entró.`); continue; } if (e === "igual") { igual++; continue; } bien++; if (e === "otro") mal.push(`Llegó otro ${q.r.nombre}, con distintas piezas o programa. Quedó como ${tor.R[tor.R.length - 1].nombre}. Si es la versión nueva del mismo grupo, quita la anterior.`); }
  }
  avisoT = { bien: [bien && (bien === 1 ? "Entró 1 robot." : `Entraron ${bien} robots.`), igual && (igual === 1 ? "1 ya estaba en la lista." : `${igual} ya estaban en la lista.`)].filter(Boolean).join(" "), mal: mal.slice(0, 8) }; guardaT(); if (pantalla === "torneo") hojaTorneo();
}

/* ---------- 2. El torneo en marcha ---------- */
const verActual = (s) => tv || (faltaCarrera(tor) ? "carreras" : s && !s.fin ? "sumo" : "tabla");
function hojaJuego() {
  const s = sumoDe(tor), v = verActual(s), td = tor.tipo === "sumo" ? [] : tandasDe(tor), V = [tor.tipo !== "sumo" && ["carreras", `Carreras ${td.filter((t) => t.hecha).length}/${td.length}`], s && ["sumo", s.espera ? "Sumo" : `Sumo ${s.P.filter((p) => p.r).length}/${s.P.length}`], ["tabla", "Tabla general"]].filter(Boolean);
  return `<div class="cabT"><h2>Torneo del curso</h2><div class="seg" role="group" aria-label="Partes del torneo">${V.map(([k, t]) => botonT("tover", k, t, k === v ? "on" : "")).join("")}</div>${botonT("tofin", 1, "Empezar otro torneo", "der2")}</div>${v === "carreras" ? hojaCarreras(td) : v === "sumo" ? hojaSumo(s) : hojaTabla(s)}`;
}
/* Franja de arriba: lo que toca ahora */
const toca = (t, B) => `<div class="toca"><p>${faena ? `<b>Resolviendo…</b> ${t}` : t}</p><div>${faena ? botonT("topara", 1, "■ Parar", "") : B}</div></div>`;
const seg2 = (t) => coma(t, 2) + " s";
function hojaCarreras(td) {
  const sig = td.find((t) => !t.hecha), nom = (t) => `${PISTAS[t.pista].nombre}${t.de > 1 ? `, tanda ${t.k + 1}` : ""}`;
  return `${sig ? toca(`<b>Siguiente: ${nom(sig)}.</b> Corren ${sig.I.map(nomT).join(", ")}.`, botonT("totan", sig.id, "▶ Ver en 3D", "ir") + botonT("tocorre", 1, "Resolver todas rápido", "")) : toca("<b>Carreras terminadas.</b>", tor.tipo === "todo" ? botonT("tover", "sumo", "Ir al sumo", "ir") : botonT("tover", "tabla", "Ver la tabla general", "ir"))}
    <div class="gT">${Object.keys(PISTAS).map((p) => `<section class="caja"><h3>${PISTAS[p].nombre}</h3><table class="tbl"><thead><tr><th>N.º</th><th>Robot</th><th class="n">Tiempo</th><th class="n">Puntos</th></tr></thead><tbody>${tablaPista(tor, p).map((f) => `<tr><td>${f.pos || "–"}</td><td>${ptoT(f.i)}${nomT(f.i)}</td><td class="n">${!f.q ? "–" : f.llego ? seg2(f.q.t) : `${Math.round(f.q.av * 100)} %`}</td><td class="n">${f.q ? f.pts : "–"}</td></tr>`).join("")}</tbody></table><div class="tnd">${td.filter((t) => t.pista === p).map((t) => botonT("totan", t.id, `${t.hecha ? "Repetir" : "▶ Ver"}${t.de > 1 ? " tanda " + (t.k + 1) : ""}`, "", faena ? "disabled" : "")).join("")}</div></section>`).join("")}</div>
    <p class="que">Puntos por pista: ${PUNTOS_C.join(", ")}. Desde el noveno, 1 punto por llegar. El que no llega no suma: se ve qué parte de la vuelta hizo.</p>`;
}
const filaP = (p) => { const g = p.gana; return `<button class="par ${p.r ? "" : "pend"}" data-topar="${p.id}" ${p.a == null || p.b == null || faena ? "disabled" : ""}><span class="${g === p.a && g != null ? "g" : ""}">${ptoT(p.a)}${nomT(p.a)}</span><b>${p.r ? `${p.r[0]} – ${p.r[1]}` : "▶"}</b><span class="${g === p.b && g != null ? "g" : ""}">${nomT(p.b)}${ptoT(p.b)}</span>${p.tabla ? `<small>Empate: pasa ${nomT(g)} ${porQuePasa()}</small>` : ""}</button>`; };
const porQuePasa = () => (indices(tor, 1).length < 3 ? "por ser más liviano" : "por su puesto en los grupos");
function hojaSumo(s) {
  if (s.espera) return `<div class="toca"><p><b>Primero las carreras.</b> Con sus puntos se arman los grupos de sumo, para que los mejores no se crucen al inicio.</p><div>${botonT("tover", "carreras", "Ir a las carreras", "ir")}</div></div>`;
  const p = sigSumo(s), E = s.L.length ? `<h3 class="tit">Eliminatorias</h3><div class="llave">${[["q"], ["s"], ["f", "t"]].map((F) => F.map((f) => s.L.find((l) => l[0] === f)).filter(Boolean)).filter((x) => x.length).map((x) => `<div>${x.map(([f, L]) => `<h4>${FASES[f]}</h4>${L.map(filaP).join("")}`).join("")}</div>`).join("")}</div>` : "",
    G = s.G.length ? `<h3 class="tit">Grupos <span>${s.G.length === 1 ? "Los 2 primeros van a la final." : "Pasan los 2 primeros de cada grupo."}</span></h3><div class="gT">${s.G.map((g) => `<section class="caja"><h3>Grupo ${g.n}</h3><table class="tbl"><thead><tr><th>N.º</th><th>Robot</th><th class="n" title="Partidos jugados">PJ</th><th class="n" title="Rondas a favor y en contra">Rondas</th><th class="n">Puntos</th></tr></thead><tbody>${g.F.map((f) => `<tr class="${f.pos < 3 && g.fin ? "pasa" : ""}"><td>${f.pos}</td><td>${ptoT(f.i)}${nomT(f.i)}</td><td class="n">${f.pj}</td><td class="n">${f.rf} – ${f.rc}</td><td class="n">${f.pts}</td></tr>`).join("")}</tbody></table>${s.P.filter((q) => q.grupo === g.n).map(filaP).join("")}</section>`).join("")}</div><p class="que">Ganar vale 3 puntos y empatar 1. Si hay igualdad, cuentan la diferencia de rondas, las rondas ganadas y después el robot más liviano.</p>` : "";
  return `${p ? toca(`<b>${p.fase === "g" ? `Grupo ${p.grupo}, jornada ${p.jor}` : FASES[p.fase]}:</b> ${nomT(p.a)} contra ${nomT(p.b)}.`, botonT("topar", p.id, "▶ Ver en 3D", "ir") + botonT("touno", p.id, "Resolver este", "") + (s.P.filter((q) => q.fase === p.fase && !q.r).length > 1 ? botonT("torap", p.fase, `Resolver ${{ g: "todos los grupos", q: "los cuartos", s: "las semifinales" }[p.fase]}`, "") : "")) : toca("<b>Sumo terminado.</b>", botonT("tover", "tabla", "Ver la tabla general", "ir"))}
    ${s.listo ? E + G : G + E}`;
}
function hojaTabla(s) {
  const F = tablaGeneral(tor, s), fin = finTorneo(tor, s), Q = tor.tipo === "sumo" ? [] : Object.keys(PISTAS), tr = tor.tipo === "todo", C = F.filter((f) => f.pos === 1);
  const puesto = (f) => (!s ? "" : f.lugar ? f.lugar + ".º" : aptosT(tor)[f.i][1] ? (s.fin ? "grupos" : "–") : "no compitió");
  return `${fin ? `<div class="podio"><p class="logro">🏆 ${C.length > 1 ? "Campeones" : "Campeón"} del torneo: ${C.map((f) => nomT(f.i)).join(" y ")}</p><ul>${premiosDe(tor, s).map(([t, L, d]) => `<li><small>${t}</small><b>${L.map(nomT).join(" y ")}</b><small>${d}</small></li>`).join("")}</ul></div>` : '<p class="av">La tabla cambia mientras se juega. En el sumo se cuentan los puntos que cada robot ya aseguró.</p>'}
    <section class="caja ancha"><table class="tbl"><thead><tr><th>N.º</th><th>Robot</th>${Q.map((p) => `<th class="n">${PISTAS[p].nombre}</th>`).join("")}${tr ? '<th class="n">Carreras</th>' : ""}${s ? '<th class="n">Puesto en sumo</th>' : ""}${tr ? '<th class="n">Sumo</th>' : ""}<th class="n">Total</th></tr></thead><tbody>${F.map((f) => `<tr class="${fin && f.pos === 1 ? "pasa" : ""}"><td>${f.pos}</td><td>${ptoT(f.i)}<b>${nomT(f.i)}</b><small>${piezasDe(tor.R[f.i])}</small></td>${Q.map((p) => `<td class="n">${f.c[p] ? (f.c[p].q ? f.c[p].pts : "–") : 0}</td>`).join("")}${tr ? `<td class="n">${f.pc}</td>` : ""}${s ? `<td class="n">${puesto(f)}</td>` : ""}${tr ? `<td class="n">${f.ps}</td>` : ""}<td class="n"><b>${f.tot}</b></td></tr>`).join("")}</tbody></table></section>
    <p class="que">${tr ? "Las carreras y el sumo valen lo mismo: hasta 40 puntos cada uno. " : ""}${s ? `Sumo: ${PUNTOS_S.slice(0, 4).join(", ")} para los cuatro primeros y 15 por llegar a cuartos o quedar quinto; los demás conservan sus puntos de grupo. ` : ""}Compara las piezas de los primeros y los últimos: ¿qué tienen de distinto?</p>${botonT("tocsv", 1, "Guardar la tabla para Excel", "sec corto")}`;
}

/* ---------- 3. Un partido en 3D ---------- */
function verPartido(x) { faena = null; enT = { ...x, antes: enT ? enT.antes : [modo, idPista, camara] }; modo = x.p ? "sumo" : "carrera"; if (x.td) idPista = x.td.pista; ir("correr", true); }
function sueltaT() { if (!enT) return; [modo, idPista, camara] = enT.antes; enT = null; }
const tituloT = () => { const { p, td } = enT; return td ? `${PISTAS[td.pista].nombre}${td.de > 1 ? ` · tanda ${td.k + 1} de ${td.de}` : ""}` : p.fase === "g" ? `Grupo ${p.grupo} · jornada ${p.jor}` : FASES[p.fase]; };
/* Lo que sigue después de este partido: otro igual, o nada si la fase terminó */
function siguienteT() { if (enT.td) { const t = tandasDe(tor).find((q) => !q.hecha); return t && [`totan`, t.id, `Siguiente: ${PISTAS[t.pista].nombre}${t.de > 1 ? `, tanda ${t.k + 1}` : ""}`]; } const p = sigSumo(sumoDe(tor)); return p && ["topar", p.id, `Siguiente: ${nomT(p.a)} contra ${nomT(p.b)}`]; }
function ladoPartido() {
  const { p, td } = enT, R = p ? duelistas(p) : corrT(), dis = corriendo ? "disabled" : "", sig = hubo && siguienteT(), ya = p && hubo ? sumoDe(tor).P.find((q) => q.id === p.id) : null;
  return `<h2>${tituloT()}</h2>${R.map((r, k) => `<div class="fT"><i class="pto" style="background:${p ? colorSumo(R, k) : r.color}"></i><div><b>${esc(r.nombre)}</b><small>${piezasDe(r)}</small></div></div>`).join("")}
    ${ya && ya.tabla ? `<p class="av">Quedaron empatados: pasa <b>${nomT(ya.gana)}</b> ${porQuePasa()}.</p>` : ""}${sig ? botonT(sig[0], sig[1], sig[2], "ir") : ""}
    <button class="${sig ? "sec" : "ir"} ${corriendo ? "para" : ""}" id="bIr">${corriendo ? "■ Detener" : (hubo ? "↻ Repetir" : p ? "▶ Pelear" : "▶ Correr")}</button>
    <h3>Velocidad</h3><div class="op">${[1, 2, 4].map((v) => botonT("tovel", v, "×" + v, v === velT ? "on" : "", `aria-pressed="${v === velT}"`)).join("")}</div>${botonT("tovolver", 1, "Volver al torneo", "sec", dis)}
    ${hubo || corriendo ? "" : '<p class="que">Antes de empezar: ¿quién creen que gana? Comparen el peso, las ruedas, los motores y la pieza de adelante.</p>'}`;
}
/* Al terminar en 3D se anota igual que al resolver rápido */
function finPartido() { const { p, td } = enT; if (p) tor.m[p.id] = [...com.puntos, com.gana]; else td.I.forEach((i, k) => anotaCarrera(tor, td.pista, i, corredores[k])); guardaT(); }

/* ---------- 4. Resolver rápido, sin 3D ---------- */
/* que(): el siguiente trabajo (un generador) o null cuando no queda más */
function resuelve(que) {
  const g = (function* () { let x; while ((x = que())) { yield* x; guardaT(); yield "listo"; } })(); faena = g; hojaTorneo(); let pinta = 0;
  const paso = () => { if (faena !== g) return; const t = performance.now(); let r, hubo1 = false; do { r = g.next(); if (r.value === "listo") hubo1 = true; } while (!r.done && performance.now() - t < 40); if (r.done) faena = null; if (r.done || (hubo1 && performance.now() - pinta > 250)) { pinta = performance.now(); hojaTorneo(); } if (!r.done) setTimeout(paso); }; setTimeout(paso);
}
/* Clics de estas pantallas. Devuelve true si el clic era de aquí */
function clicTorneo(b, d) {
  if (b.id === "bIr" && enT) { correr(); return true; } if (d.ir === "torneo" && mis) { salirMision("torneo"); return true; }
  const arma = (f) => { tor.R = f; tor.ap = tor.masas = null; avisoT = null; guardaT(); hojaTorneo(); };
  if (d.totipo) { tor.tipo = d.totipo; tor.ap = null; guardaT(); hojaTorneo(); } else if (d.topega) { const t = $("#codT").value; if (t.trim()) metenRobots([{ t, de: "Texto pegado" }]); else { avisoT = { bien: "", mal: ["No hay nada pegado."] }; hojaTorneo(); } }
  else if (d.tomios) { const L = [mio, ...otros].filter((r) => cuentaBloques(r.prog, "mover") || cuentaBloques(r.sumo, "mover")); if (L.length) metenRobots(L.map((r) => ({ t: empacar(r), de: r.nombre }))); else { avisoT = { bien: "", mal: ["Tu robot todavía no tiene programa y no has recibido otros."] }; hojaTorneo(); } }
  else if (d.toinv) metenRobots(invitadosT().map((r) => ({ t: empacar(r), de: r.nombre }))); else if (d.toquita) arma(tor.R.filter((_, i) => i !== +d.toquita)); else if (d.tovacia) arma([]);
  else if (d.toini) { if (!faltaTorneo(tor)) { empiezaTorneo(tor); tv = ""; avisoT = null; guardaT(); hojaTorneo(); $("#hoja").scrollTop = 0; } }
  else if (d.tover) { tv = d.tover; faena = null; hojaTorneo(); $("#hoja").scrollTop = 0; } else if (d.topara) { faena = null; hojaTorneo(); }
  else if (d.tocorre) resuelve(() => { const t = tandasDe(tor).find((q) => !q.hecha); return t && juegaTanda(tor, t); });
  else if (d.torap) resuelve(() => { const p = sigSumo(sumoDe(tor)); return p && p.fase === d.torap && juegaSumo(tor, p); });
  else if (d.touno) { let ya = false; resuelve(() => { const p = sumoDe(tor).P.find((q) => q.id === d.touno); if (ya || !p) return null; ya = true; return juegaSumo(tor, p); }); }
  else if (d.totan) { const t = tandasDe(tor).find((q) => q.id === d.totan); if (t) verPartido({ td: t }); } else if (d.topar) { const p = sumoDe(tor).P.find((q) => q.id === d.topar); if (p && p.a != null && p.b != null) verPartido({ p }); }
  else if (d.tovel) { velT = +d.tovel; lado(); } else if (d.tovolver) { tv = enT.p ? (finTorneo(tor) ? "tabla" : "sumo") : "carreras"; ir("torneo"); }
  else if (d.tofin) { $("#dlgC").innerHTML = `<h2>¿Empezar otro torneo?</h2><p>Se borran los resultados de este. Si los necesitas, guarda antes la tabla para Excel. Los robots se quedan en la lista.</p>${botonT("tosi", 1, "Sí, borrar los resultados")}`; abreDlg(); }
  else if (d.tosi) { $("#dlg").close(); faena = null; tor.fase = "lista"; tor.c = {}; tor.m = {}; tor.ap = null; tv = ""; guardaT(); hojaTorneo(); }
  else if (d.tocsv) { const a = document.createElement("a"), u = URL.createObjectURL(new Blob([csvTorneo(tor)], { type: "text/csv" })); a.href = u; a.download = "torneo-robots.csv"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); b.textContent = "✓ Guardada"; }
  else return false; return true;
}
function cambiaTorneo(t) {
  if (t.id === "codT") return true; if (t.id !== "arcT") return false; const F = [...t.files]; if (!F.length) return true;
  Promise.all(F.map((f) => (f.size > TOPE_CODIGO * 4 ? { mal: `${f.name}: es demasiado grande, no es un robot.` } : f.text().then((x) => ({ t: x, de: f.name }), () => ({ mal: `${f.name}: no se pudo leer.` }))))).then((L) => metenRobots(L.filter((x) => !x.mal), L.filter((x) => x.mal).map((x) => x.mal))); return true;
}
