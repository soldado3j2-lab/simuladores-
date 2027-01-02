/* La foto del avatar en el botón de la cuenta de cualquier juego. Va una vez, después del código de las cuentas; no cambia nada más del juego.
   La foto sale de esta PC. Una vez por sesión se revisa si cambió, abriendo ../avatar/?foto escondido: así el juego no carga el 3D del avatar. */
(() => {
  const lee = (d, k) => { try { return d.getItem(k); } catch { return null; } }, json = (k) => { try { return JSON.parse(lee(localStorage, k)) || {}; } catch { return {}; } };
  const quien = () => { const u = lee(sessionStorage, "robomisiones_sesion"), c = u && json("robomisiones_cuentas")[u]; return c ? c.colegio + "/" + u : ""; };
  function pinta() {
    const b = document.querySelector("#ctaB,#cuentaChip,#bCuenta,#cuenta"), k = quien(); if (!b || !k) return; const f = json("avatar_fotos")[k], i = f && f.i; if (!/^data:image\/(webp|png);base64,[\w+/=]+$/.test(i || "")) return;
    const ya = b.querySelector(".fotoAv"); if (ya) { if (ya.src !== i) ya.src = i; return; }
    const m = document.createElement("img"); m.className = "fotoAv"; m.alt = ""; m.src = i; m.style.cssText = "width:34px;height:34px;margin:-3px 6px -3px -6px;border:2px solid #3B2618;border-radius:50%;flex:none;vertical-align:middle;object-fit:cover;display:inline-block";
    const t = b.firstChild; if (t && t.nodeType === 3) t.data = t.data.replace(/^\s*👤\s*/u, ""); b.prepend(m);
  }
  const mira = new MutationObserver(pinta); let visto = null;
  function busca() { const b = document.querySelector("#ctaB,#cuentaChip,#bCuenta,#cuenta"); if (b && b !== visto) { visto = b; mira.disconnect(); mira.observe(b, { childList: true }); } pinta(); }
  busca(); addEventListener("load", busca); setInterval(busca, 5000); addEventListener("avatar-foto", pinta); addEventListener("storage", (e) => { if (e.key === "avatar_fotos") pinta(); });
  const raiz = location.pathname.replace(/(aprende-a-programar|fabrica|humanoide|robots|granja-drones|granja|kipu-ecuador|kipu|taller-robots|planta-robots|taller|octavo|segundo|probar|atenas|intiyan)\/.*$/, "");
  function revisa() {
    const k = quien(); if (!k || lee(sessionStorage, "avatar_visto") === k || !lee(sessionStorage, "robomisiones_token") || navigator.onLine === false) return; try { sessionStorage.setItem("avatar_visto", k); } catch { return; }
    const f = document.createElement("iframe"); f.src = raiz + "avatar/?foto"; f.tabIndex = -1; f.setAttribute("aria-hidden", "true"); f.style.cssText = "position:fixed;left:-300px;top:0;width:200px;height:200px;border:0;visibility:hidden";
    const fin = () => { removeEventListener("message", oye); clearTimeout(t); f.remove(); busca(); }, oye = (e) => { if (e.source === f.contentWindow && e.data === "avatar-foto") fin(); }, t = setTimeout(fin, 90000); addEventListener("message", oye); document.body.append(f);
  }
  /* cada PC espera un rato distinto, para que la clase entera no llame al servidor a la vez */
  if (/^https?:$/.test(location.protocol) && /\/$/.test(raiz) && raiz !== location.pathname) setTimeout(revisa, window.AVATAR_ESPERA ?? 15000 + Math.random() * 30000);
})();
