/* Con ?foto la página trabaja escondida: baja el avatar de la cuenta y deja su foto lista para el juego que la llamó */
import { limpia } from "./catalogo.js"; import * as cta from "./cuenta.js";
if (!location.search.includes("foto")) import("./app.js");
else (async () => { await cta.baja(); const x = cta.juntado(); if (!x) return; const r = limpia(x); if (cta.fotoAlDia(r)) return; const { retrato } = await import("./retrato.js"); cta.ponFoto(r, retrato(r, 96, true).toDataURL("image/webp", 0.85)); })().catch(() => {}).finally(() => { try { parent.postMessage("avatar-foto", location.origin); } catch { /* sin juego */ } });
