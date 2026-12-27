/* Nivel avanzado: el programa prende y apaga cada motor, y aquí se mueven las piezas mientras esté prendido.
   Un paso de 0,05 s por llamada. Los motores pasan exactamente por cada marca (columna, piso, tope), así el sensor siempre la ve. */
import { LATA, T, PRO } from "./datos.js";
export const DP = 0.05;
const entero = (v) => Math.abs(v - Math.round(v)) < 1e-6, NUDO = "El motor quedó prendido en los dos sentidos a la vez: es un cortocircuito. Apaga uno antes de prender el otro.";
export const inicioPro = (t) => ({ pines: {}, sube: {}, baja: {}, h: 0, px: t === "brazoxy" ? 0 : 1, py: t === "brazoxy" ? 1 : 0, tope: 0, reloj: {}, hizo: {}, p1: 0, p2: 0, lista: null });
export function prender(m, p, n) {
  if (!!m.pines[p] === !!n) return; if (m.mano2 && n) for (const [a, b] of PARES) if (p === a || p === b) m.pines[p === a ? b : a] = 0; // con los botones, un sentido apaga al otro
  m.pines[p] = n ? 1 : 0; if (n) { m.sube[p] = 1; m.reloj[p] = 0; m.hizo[p] = false; } else m.baja[p] = 1;
}
const PARES = [["der", "izq"], ["sube", "baja"], ["xmas", "xmen"], ["ymas", "ymen"]];
export function fisica(s, m, falla) {
  const P = m.pines, v = DP * s.vel(m) * (m.mano2 ? 0.3 : 1), sube = m.sube, baja = m.baja; m.sube = {}; m.baja = {}; let topa = false;
  for (const [a, b] of PARES) if (P[a] && P[b]) falla(NUDO);
  const eje = (k, mas, menos, a, b, seg) => { const d = (P[mas] ? 1 : 0) - (P[menos] ? 1 : 0), q = m[k]; if (!d) return; if (q === (d > 0 ? b : a)) { topa = true; if (m.mano2) P[d > 0 ? mas : menos] = 0; return; } const marca = d > 0 ? Math.floor(q + 1e-6) + 1 : Math.ceil(q - 1e-6) - 1; m[k] = d > 0 ? Math.min(q + v / seg, marca) : Math.max(q - v / seg, marca); if (entero(m[k])) m[k] = Math.round(m[k]); };
  /* Lo que tarda en hacerse mientras el pin siga prendido. Pasa una sola vez: para repetirlo hay que apagar y prender */
  const tarda = (p, seg) => { if (!P[p] || m.hizo[p]) return false; m.reloj[p] += v; if (m.reloj[p] < seg - 1e-6) return false; m.hizo[p] = true; return true; };
  
  HACE[m.t](s, m, { P, v, sube, baja, eje, tarda, falla });
  if (topa && !m.mano2) { m.tope += DP; if (m.tope > PRO.tope) falla("El motor llegó al tope y siguió empujando. Falta apagarlo cuando el sensor avisa."); } else m.tope = 0;
}
const enSensor = (m) => m.lat && Math.abs(m.pp - 0.5) < 0.16;
const HACE = {
  almacen(s, m, { P, eje, tarda, baja, falla }) {
    /* Soltar va antes de mover: la pinza se abre donde está en ese momento */
    if (baja.pinza && m.mano) { const o = m.mano; m.mano = null; if (m.py > 0.05) { s.derrames++; s.avisar(m, "Se cayó una lata: la pinza se abrió lejos de la cinta."); } else if (!s.meter(s.frente(m), o, m.d)) { s.derrames++; s.avisar(m, "Se cayó una lata: la cinta todavía estaba ocupada."); } }
    eje("px", "der", "izq", 1, 3, PRO.eje); eje("py", "sube", "baja", 0, 2, PRO.eje); const bien = entero(m.px) && entero(m.py); m.enCinta = m.py === 0; m.pos = bien ? { x: m.px, y: m.py } : { x: 0, y: 0 };
    if (tarda("pinza", PRO.pinza) && !m.mano) { const i = (m.py - 1) * 3 + m.px - 1; if (bien && m.py > 0 && m.estante[i]) { m.mano = m.estante[i]; m.estante[i] = null; } else s.avisar(m, "La pinza se cerró vacía: ahí no había ninguna lata. Apágala y busca otro lugar."); }
    if (tarda("pedir", T.pedido)) s.surtir(m);
  },
  llenado(s, m, { P, baja }) { m.motor = !!P.banda; m.abierta = !!(P.gruesa || P.fina); if (baja.gruesa) m.resto = LATA.gota; else if (baja.fina) m.resto = Math.max(m.resto, 2); },
  tapado(s, m, { P, v, eje, tarda, baja, falla }) {
    m.motor = !!P.banda; const h0 = m.h, C = m.cabeza; if (baja.iman) { m.pegada = false; if (C.tapa) { C.tapa = false; s.avisar(m, "Se cayó una tapa: el imán se apagó antes de llegar a la lata."); } }
    eje("h", "baja", "sube", 0, 1, PRO.cabezal); C.abajo = m.h > 0.1;
    if (tarda("iman", T.tapa) && !C.tapa) { if (m.h > 0) s.avisar(m, "El imán se prendió con el cabezal abajo: las tapas están arriba."); else if (++m.nt % LATA.falla !== 2) C.tapa = true; }
    if (m.h === 1 && h0 < 1) { if (!enSensor(m)) falla("El cabezal bajó y no había lata en posición."); if (m.motor) falla("La banda sigue prendida. Falta pararla cuando la lata está en posición."); const o = m.lat; m.sello = LATA.giro[o.i % LATA.giro.length]; if (C.tapa) { C.tapa = false; m.pegada = !!P.iman; if (o.tapada) { o.golpe = 1; s.avisar(m, "La lata ya tenía tapa: con otra encima se abolló."); } o.tapada = 1; if (!s.sanas && o.i % LATA.fuga === 3) o.fuga = 1; } else if (!o.tapada) { o.golpe = 1; s.avisar(m, "El cabezal bajó sin tapa y golpeó la lata."); } }
    if (h0 === 1 && m.h < 1 && m.pegada && m.lat) { m.pegada = false; C.tapa = true; m.lat.tapada = 0; m.lat.cierre = 0; s.avisar(m, "El imán seguía prendido y se llevó la tapa de vuelta. Apágalo antes de subir."); }
    if (P.giro && m.h === 1 && m.lat && m.lat.tapada) { const o = m.lat; o.cierre += (m.sello * PRO.giro * DP * (m.mano2 ? 0.3 : 1)) / T.sello; if (o.cierre > LATA.cierre[1] && !o.golpe) { o.golpe = 1; s.avisar(m, `Se apretó demasiado y la lata se abolló: el cierre llegó a ${Math.round(o.cierre)} %.`); } }
  },
  revision(s, m, { P, v, falla }) {
    m.motor = !!P.banda; const a0 = m.p1, b0 = m.p2, va = (q, on) => (on ? Math.min(1, q + v / PRO.piston) : Math.max(0, q - v / PRO.piston)); m.p1 = va(a0, P.botar); m.p2 = va(b0, P.apartar);
    if (m.p1 > 0.3 && m.p2 > 0.3) falla("Los dos pistones salieron a la vez y chocaron."); const o = enSensor(m); if (o && m.motor && (m.p1 > 0.2 || m.p2 > 0.2)) falla("La lata chocó con el pistón. La banda debe estar parada mientras empuja, y el pistón adentro cuando la lata llega."); if (!o) return;
    if (m.p1 === 1 && a0 < 1) { m.botadas = (m.botadas || 0) + 1; if (!o.mal && o.q === 1) s.avisar(m, "Se botó una lata buena."); m.lat = null; }
    else if (m.p2 === 1) { const d = (m.d + 1) % 4, n = s.frente(m, d); if (!s.recibe(n)) falla("A la derecha no hay cinta ni camión que reciba la lata."); if (s.meter(n, m.lat, d)) m.lat = null; }
  },
  brazoxy(s, m, { P, v, eje, tarda, baja, falla }) {
    if (baja.pinza && m.mano) { const o = m.mano; m.mano = null; if (m.h < 1 || !(entero(m.px) && entero(m.py)) || !m.px) { s.derrames++; s.avisar(m, m.px ? "Se cayó una lata: la pinza se abrió antes de llegar a la caja." : "Se cayó una lata: la pinza se abrió fuera de la caja."); } else if (m.caja.some((c) => c.x === m.px && c.y === m.py)) falla(`En x ${m.px}, y ${m.py} ya hay una lata. Cada una va en un lugar distinto.`); else m.caja.push({ ...o, x: m.px, y: m.py }); }
    const x0 = m.px, y0 = m.py; eje("px", "xmas", "xmen", 0, 3, PRO.ejexy); eje("py", "ymas", "ymen", 1, 2, PRO.ejexy); if ((m.px !== x0 || m.py !== y0) && m.h > 0.25) falla("La pinza chocó: estaba abajo. Apaga el pistón y espera a que suba antes de moverte.");
    m.h = P.piston ? Math.min(1, m.h + v / PRO.piston) : Math.max(0, m.h - v / PRO.piston); m.abajo = m.h === 1; m.pos = m.px === 0 ? null : entero(m.px) && entero(m.py) ? { x: m.px, y: m.py } : { x: 0, y: 0 };
    if (tarda("pinza", PRO.pinza) && !m.mano) { if (m.h === 1 && m.px === 0 && m.ent.length && m.ent[0].e === "barra") m.mano = m.ent.shift(); else s.avisar(m, "La pinza se cerró vacía: tiene que estar abajo, sobre la cinta y con una lata esperando."); }
    if (m.px === 0 && m.ent.length && m.ent[0].e !== "barra" && s.meter(s.frente(m), m.ent[0], m.d)) { m.ent.shift(); s.avisar(m, "El brazo solo empaca latas tapadas."); }
    if (P.tapadora && m.h > 0.25 && m.px) falla("La tapadora chocó con la pinza: todavía estaba dentro de la caja."); if (tarda("tapadora", T.caja) && !m.lista) { if (!m.caja.length) falla("La caja está vacía. Pon latas antes de cerrarla."); m.lista = s.armarCaja(m); }
    if (m.lista && s.meter(s.frente(m), m.lista, m.d)) m.lista = null;
  },
};
/* Lo que marca cada sensor propio de este nivel; undefined si es de los de siempre */
export function sensorPro(m, k) {
  const r = (v) => Math.round(v * 10) / 10; switch (k) { case "col": case "posx": return r(m.px); case "piso": case "posy": return r(m.py); case "arriba": return m.h === 0 ? 1 : 0; case "abajo": return m.h === 1 ? 1 : 0; case "tiene": return m.mano ? 1 : 0; case "caja": return m.caja.length; case "afuera": return m.p1 === 1 || m.p2 === 1 ? 1 : 0; case "adentro": return !m.p1 && !m.p2 ? 1 : 0; }
}
