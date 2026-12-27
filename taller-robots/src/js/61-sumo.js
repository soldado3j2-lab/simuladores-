"use strict";
/* Pantallas del sumo y de los robots que se comparten entre grupos. */
/* duelo = [quién pelea por este lado (0 = el mío, n = recibido n), contra quién (0–3 = rivales del Taller, 4+ = recibidos)] */
const sumistas = () => [...RIVALES_S, ...otros], enDuelo = () => { if (enT) return duelistas(enT.p); if (duelo[0] > otros.length) duelo[0] = 0; if (duelo[1] >= sumistas().length) duelo[1] = 0; return [duelo[0] ? otros[duelo[0] - 1] : mio, sumistas()[duelo[1]]]; };
const botonesCompartir = () => `<div class="dos"><button class="sec" data-comparte="1">Compartir mi robot</button><button class="sec" data-recibe="1">Recibir un robot</button></div>`;
function ladoSumo() {
  const [a] = enDuelo(), dis = corriendo ? "disabled" : "";
  return `${otros.length ? `<h2>Pelea</h2><select class="sel1" id="sMio" aria-label="Quién pelea" ${dis}>${[mio, ...otros].map((r, i) => `<option value="${i}" ${duelo[0] === i ? "selected" : ""}>${esc(r.nombre)} ${i ? "(recibido)" : "(el tuyo)"}</option>`).join("")}</select>` : ""}
    <h2 style="margin-top:${otros.length ? 14 : 0}px">${duelo[0] ? `${esc(a.nombre)} contra…` : "Tu robot contra…"}</h2>${sumistas().map((r, i) => (duelo[0] && i === 3 + duelo[0] ? "" : `<button class="riv ${duelo[1] === i ? "on" : ""}" data-riv="${i}" aria-pressed="${duelo[1] === i}" ${dis}><i class="pto" style="background:${r.color}"></i><span>${esc(r.nombre)}<small>${i < 4 ? r.que + "." : "Robot recibido"}</small></span>${av.sumo.includes(r.nombre) && i < 4 ? '<i class="ok">✓ vencido</i>' : ""}</button>`)).join("")}
    <button class="ir ${corriendo ? "para" : ""}" id="bIr">${corriendo ? "■ Detener" : "▶ Pelear"}</button>
    <p class="que">Gana quien saque al otro del tablero en 2 rondas. Cada robot se maneja solo con su programa de sumo. Si nadie sale en 1 minuto o quedan enganchados, la ronda se repite desde otro lugar.</p>${botonesCompartir()}`;
}
/* Lo que se lee sobre el tablero durante la pelea */
function cartelSumo() {
  const [a, b] = com.L; let t = ""; if (com.fin) t = com.hist[com.hist.length - 1].m; else for (const [q, o] of [[a, b], [b, a]]) if (o.lev > 0.05) t = `${ESTILO.herramienta[q.r.herramienta].nombre}: ${q.r.nombre} levanta a ${o.r.nombre}`; else if (q.agarre > 0) t = `Pinza: ${q.r.nombre} agarró a ${o.r.nombre}`;
  return `<span>Ronda ${com.ronda} · ${coma(com.t, 1)} s</span>${t ? `<em>${esc(t)}</em>` : ""}`;
}
function infoSumo(el) {
  if (!com) return; const [a, b] = com.R, P = com.puntos, h = com.hist, g = com.gana, ajeno = enT || duelo[0], prob = duelo[0] && !enT ? porQueNo(deSumo(a)) : [];
  el.innerHTML = `<h2>${g === null ? "Marcador" : g < 0 ? "Empate" : `🏆 Gana ${esc(com.R[g].nombre)}`}</h2><div class="marca"><span><i class="pto" style="background:${a.color}"></i>${esc(a.nombre)}</span><span class="n">${P[0]} – ${P[1]}</span><span><i class="pto" style="background:${colorSumo(com.R, 1)}"></i>${esc(b.nombre)}</span></div>
    ${h.length ? `<ol class="ron">${h.map((q, i) => `<li><b>Ronda ${i + 1}</b> · ${coma(q.t, 1)} s<br>${esc(q.m)} ${q.g < 0 ? "Se repite." : ""}</li>`).join("")}</ol>` : corriendo ? "" : `<p class="que" style="margin-top:12px">${prob.length ? "" : "Presiona Pelear. Mira quién encuentra primero al otro y por dónde le pega."}</p>`}
    ${g !== null && !ajeno ? `<p class="av">${g === 0 ? "¿Le ganas también a los demás? Cada uno pelea de otra manera." : consejoSumo()}</p><button class="sec" data-mejora="1">Mejorar mi robot</button>` : ""}`;
}
/* Un consejo según cómo se perdieron las rondas */
function consejoSumo() {
  const m = com.hist.filter((q) => q.g !== 0).map((q) => q.m).join(" "), r = com.R[0];
  if (/se salió solo/.test(m) && m.includes(r.nombre + " se salió solo")) return "Tu robot se salió solo. Revisa qué hace al ver blanco: ¿retrocede lo suficiente antes de girar?";
  if (/salió empujado/.test(m)) return r.herramienta === "nada" ? "Te empujó afuera. Prueba más peso, ruedas con más agarre, motores fuertes o una pieza adelante." : "Te empujó afuera. ¿Lo viste a tiempo? Prueba girar más rápido al buscar o medir más lejos.";
  return "Nadie logró sacar al otro. ¿Tu robot se rinde al llegar al borde? ¿Encuentra al rival cuando está a un lado?";
}
function finSumo() {
  if (enT) finPartido(); corriendo = false; hubo = true; med.prueba = null; $("#cuenta").textContent = ""; if (enT) { lado(); info(); return; } const gano = com.gana === 0 && !duelo[0], r = RIVALES_S[duelo[1]];
  if (gano && r && !av.sumo.includes(r.nombre)) { av.sumo.push(r.nombre); guardar(); } lado(); info(); if (gano && r && mis && mis.id === "combate") cumplida();
}

/* ---------- Compartir y recibir ---------- */
const archivoDe = (r) => "robot-" + (r.nombre.normalize("NFD").replace(/[^A-Za-z0-9 _-]/g, "").trim().replace(/ +/g, "-").toLowerCase() || "taller") + ".txt";
function dlgCompartir() {
  if (mio.nombre === "Mi robot") return aviso("Primero ponle un nombre", 'Tu robot todavía se llama «Mi robot». Escribe un nombre inventado en Diseñar, no el tuyo.</p><button class="ir" data-ir="armar">Ir a Diseñar</button><p>');
  const no = [["las carreras", porQueNo(mio)], ["el laberinto", porQueNo(deLab(mio))], ["el sumo", porQueNo(deSumo(mio))]], t = no.map(([n, L]) => (L.length ? `<p class="av mal">Todavía no puede competir en ${n}: ${L[0][0].replace(/^./, (c) => c.toLowerCase())}</p>` : `<p class="av bien">Listo para ${n}.</p>`)).join("");
  $("#dlgC").innerHTML = `<h2>Compartir ${esc(mio.nombre)}</h2><p>Pasa este código o el archivo al otro grupo. Verán las piezas de tu robot y competirán contra él, pero no verán tu programa.</p>${t}<textarea class="cod" id="cod" readonly aria-label="Código del robot"></textarea><div class="dos"><button class="sec" data-copiar="1">Copiar código</button><button class="sec" data-archivo="1">Guardar archivo</button></div>`;
  $("#cod").value = empacar(mio); abreDlg(); $("#cod").scrollTop = 0;
}
function dlgRecibir(msg, texto) {
  $("#dlgC").innerHTML = `<h2>Recibir un robot</h2><p>Pega el código del otro grupo o elige su archivo.</p>${msg ? `<p class="av mal">${esc(msg)}</p>` : ""}<textarea class="cod" id="codR" aria-label="Código recibido" placeholder="TR1.…"></textarea><label class="archivo">O elige el archivo: <input type="file" id="arcR" accept=".txt,text/plain"></label><button class="ir" data-abrir="1">Abrir robot</button>`;
  if (texto) $("#codR").value = texto; abreDlg();
}
let llega = null; /* robot recibido que espera que decidan si reemplaza a otro */
function recibe(texto) {
  const q = desempacar(texto); if (q.error) return dlgRecibir(q.error, String(texto || "").slice(0, 2000)); const r = limpiarMio(q.r), c = empacar(r);
  if (otros.some((o) => empacar(o) === c)) return aviso("Ya tienes ese robot", `${esc(r.nombre)} está en tu lista, igualito.`); if (c === empacar(mio)) return aviso("Ese es tu propio robot", "Pide el código al otro grupo y pégalo aquí.");
  const i = otros.findIndex((o) => o.nombre === r.nombre); if (i >= 0) { llega = r; $("#dlgC").innerHTML = `<h2>Ya tienes un robot llamado ${esc(r.nombre)}</h2><p>¿Es el mismo, mejorado, o es de otro grupo?</p><div class="dos"><button class="sec" data-llega="${i}">Reemplazar al anterior</button><button class="sec" data-llega="otro">Guardar los dos</button></div>`; return abreDlg(); }
  agregaOtro(r);
}
function agregaOtro(r, i = -1) {
  if (i < 0 && otros.length >= TOPE_OTROS) return aviso("Tu lista está llena", `Puedes guardar ${TOPE_OTROS} robots recibidos. Quita uno en Diseñar.`);
  if (i < 0) { const n = r.nombre; for (let k = 2; otros.some((o) => o.nombre === r.nombre); k++) r = { ...r, nombre: n.slice(0, 13) + " " + k }; otros.push(r); quienes.push(false); quienesL.push(false); } else otros[i] = r; guardar();
  const E = [["Carreras", porQueNo(r)], ["Sumo", porQueNo(deSumo(r))], ["Laberinto", porQueNo(deLab(r))]], k = i < 0 ? otros.length - 1 : i, va = [!E[0][1].length, !E[1][1].length]; if (pantalla === "correr") { montarPista(); } lado(); info();
  $("#dlgC").innerHTML = `<h2>Llegó ${esc(r.nombre)}</h2>${E.map(([t, L]) => (L.length ? `<p class="av mal"><b>${t}:</b> no puede competir. ${esc(L[0][0])}</p>` : `<p class="av bien"><b>${t}:</b> listo para competir.</p>`)).join("")}<div class="dos"><button class="sec" data-veo="${k}">Ver sus piezas</button>${va[1] ? `<button class="sec" data-reta="${k}">Retarlo en sumo</button>` : va[0] ? `<button class="sec" data-corre="${k}">Correr contra él</button>` : ""}</div>`; abreDlg();
}
/* Un robot recibido que no cumple las reglas no entra a la pista */
function puedeCorrer(i) {
  const o = otros[i - 1 - nEj()], L = o ? porQueNo(deModo(o)) : []; let t = L.length ? [`${esc(o.nombre)} no puede correr`, esc(L[0][0])] : marcados().filter(Boolean).length > 6 ? ["Máximo 6 robots a la vez", "Quita uno para que entre otro."] : null; if (!t) return true; marcados()[i] = false; lado(); aviso(...t); return false;
}
function cambiaSumo(t) {
  if (t.id === "sMio") { duelo[0] = +t.value; if (duelo[0] && duelo[1] === 3 + duelo[0]) duelo[1] = 0; montarPista(); lado(); info(); return true; }
  if (t.id === "arcR") { const f = t.files && t.files[0]; if (!f) return true; if (f.size > TOPE_CODIGO) { dlgRecibir("Ese archivo es demasiado grande: no es un robot del Taller."); return true; } f.text().then(recibe, () => dlgRecibir("No se pudo leer el archivo.")); return true; } return t.id === "codR";
}
/* Empieza la pelea si los dos cumplen las reglas */
function pelea() {
  if (corriendo) return false; const [a, b] = enDuelo(); if (!duelo[0] && falta(mio).length) { avisoFalta(); return true; }
  for (const r of [duelo[0] && a, duelo[1] > 3 && b]) if (r) { const L = porQueNo(deSumo(r)); if (L.length) { aviso(`${esc(r.nombre)} no puede pelear`, esc(L[0][0])); return true; } } return false;
}
/* Botones de estas pantallas. Devuelve true si el clic era de aquí */
function clicSumo(b, d) {
  const cierra = () => $("#dlg").open && $("#dlg").close();
  if (d.modo) { modo = d.modo; if (pantalla !== "correr") { ir("correr"); return true; } if (modo !== "sumo") marcados()[0] = !falta(mio).length; hubo = false; montarPista(); botonesCamara(); lado(); info(); }
  else if (d.slot) { slot = d.slot; hist.p = []; ed.sel = null; ed.pila = "loop"; montarPista(); botonesCamara(); entraProgramar(); info(); }
  else if (d.riv) { duelo[1] = +d.riv; montarPista(); lado(); info(); } else if (b.id === "bIr" && modo === "sumo" && pelea()) return true;
  else if (d.mejora) { slot = "sumo"; ir("programar"); } else if (d.comparte) dlgCompartir(); else if (d.recibe) dlgRecibir(); else if (d.abrir) recibe($("#codR").value);
  else if (d.llega) agregaOtro(llega, d.llega === "otro" ? -1 : +d.llega); else if (d.veo) { cierra(); ver = 1 + EJEMPLOS_R.length + +d.veo; if (mis) salirMision("armar"); else ir("armar"); }
  else if (d.reta) { cierra(); modo = "sumo"; duelo = [0, 4 + +d.reta]; if (mis) salirMision("correr"); else ir("correr"); } else if (d.corre) { cierra(); modo = "carrera"; const i = 1 + EJEMPLOS_R.length + +d.corre; quienes = quienes.map((_, k) => k === i || k === 0); if (mis) salirMision("correr"); else ir("correr"); }
  else if (d.borra) { otros.splice(ver - 1 - EJEMPLOS_R.length, 1); quienes.splice(ver, 1); quienesL.splice(ver - EJEMPLOS_R.length + EJEMPLOS_L.length, 1); duelo = [0, 0]; ver = 0; guardar(); montarTaller(); lado(); info(); }
  else if (d.copiar) { const t = $("#cod"), ya = (ok) => { b.textContent = ok ? "✓ Copiado" : "Presiona Ctrl + C"; }, mano = () => { t.focus(); t.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) { /* queda seleccionado */ } ya(ok); }; if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t.value).then(() => ya(true), mano); else mano(); }
  else if (d.archivo) { const a = document.createElement("a"), u = URL.createObjectURL(new Blob([$("#cod").value + "\n"], { type: "text/plain" })); a.href = u; a.download = archivoDe(mio); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); b.textContent = "✓ Guardado"; }
  else return false; return true;
}
