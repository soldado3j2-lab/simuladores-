/* Dónde se guarda el avatar. Sin cuenta: en esta PC. Con cuenta: en el servidor, como una app más (juego «avatar») con {av: {usuario: receta}}; cada integrante cambia solo el suyo.
   CUENTAS es ../comun/cuentas.js, que build.mjs pone antes de este código. Si todavía no existe, todo sigue funcionando solo en la PC. */
const C = typeof CUENTAS === "undefined" ? null : CUENTAS, PC = "avatar.v1", MIO = "avatar_mio", FOTOS = "avatar_fotos";
const lee = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* lleno o bloqueado */ } };
const ses = (v) => { try { if (v === undefined) return sessionStorage.getItem(MIO); if (v) sessionStorage.setItem(MIO, "1"); else sessionStorage.removeItem(MIO); } catch { /* bloqueado */ } return null; };
const K = C ? C.clave("avatar_cta") : "", obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
export const cuenta = () => (C && C.cta) || null, estado = () => (C ? C.estado : "");
const todos = () => obj(obj(lee(K)).av), tiene = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export function guarda(r) { const c = cuenta(); if (!c) { pon(PC, r); ses(true); return; } const l = obj(lee(K)); pon(K, { ...l, av: { ...obj(l.av), [c.usuario]: r } }); }
export function carga() {
  const c = cuenta(); if (!c) return lee(PC); const t = todos(); if (tiene(t, c.usuario)) return t[c.usuario];
  /* Lo armó en esta misma pestaña antes de entrar: es suyo. Lo que dejó otra persona en la PC no se toma */
  const antes = ses() && lee(PC); if (!antes) return null; guarda(antes); try { localStorage.removeItem(PC); } catch { /* bloqueado */ } ses(false); return antes;
}
export const sube = async () => { if (cuenta()) await C.sincroniza(); }, baja = async () => { if (cuenta()) await C.sincroniza(true); };
/* Lo de aquí junto con lo recién bajado, sin esperar a que la página se abra otra vez */
export const juntado = () => { const c = cuenta(); if (!c) return null; const t = obj(obj(C.mezcla(lee(K), C.R.n, C.R.b)).av); return tiene(t, c.usuario) ? t[c.usuario] : null; };
export const grupo = () => { const c = cuenta(), t = c ? todos() : {}; return c ? c.integrantes.filter((a) => a.usuario !== c.usuario && tiene(t, a.usuario)).map((a) => ({ nombre: a.nombre, r: t[a.usuario] })) : []; };
/* Premios: los gana el grupo, como el avance de los juegos. Lo ganado no se pierde */
const PRE = "avatar_premios", lista = (x) => (Array.isArray(x) ? x.filter((y) => typeof y === "string") : []);
export const premios = () => (cuenta() ? lista(obj(lee(K)).pre) : lista(lee(PRE))), deGrupo = () => (cuenta() ? cuenta().grupo : "");
export function gana(L) { const t = [...new Set([...premios(), ...L])]; if (cuenta()) pon(K, { ...obj(lee(K)), pre: t }); else pon(PRE, t); }
/* Las fotos chicas quedan en la PC para que los otros juegos las muestren (foto.js) */
export const claveFoto = () => { const c = cuenta(); return c ? c.colegio + "/" + c.usuario : ""; };
export const fotoAlDia = (r) => { const f = obj(lee(FOTOS))[claveFoto()]; return !!f && f.r === JSON.stringify(r); };
export function ponFoto(r, img) { const k = claveFoto(); if (!k) return; const { [k]: _, ...F } = obj(lee(FOTOS)); pon(FOTOS, { ...Object.fromEntries(Object.entries(F).slice(-30)), [k]: { r: JSON.stringify(r), i: img } }); }
