"""
Juega solo los 8 jefes de Code Island y sus 8 revanchas (49-jefes.js) con un robot de prueba:
presiona teclas como un alumno y usa el programa de la solución de la misión.

Para cada uno revisa:
  - con la solución (level.sol) el robot GANA;
  - sin la habilidad nueva (level.cheat, si la trae) el mismo robot NO gana.

Uso:
    python tests/probar_jefes.py             # todos
    python tests/probar_jefes.py b3 b3r      # solo esos
    python tests/probar_jefes.py --veces 5   # repite cada uno (los jefes tienen azar)

El robot juega bien, pero no es un alumno: la dificultad se juzga jugando a mano.
"""
import os, sys, pathlib
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
HTML = RAIZ / "src" / "index.html"
args = sys.argv[1:]
VECES = 1
if "--veces" in args:
    k = args.index("--veces"); VECES = int(args[k + 1]); del args[k:k + 2]
SOLO = [a for a in args if not a.startswith("--")]

AYUDA = r"""
window.cargarJ = (id, cual = 'sol') => {
  GAME = 'robo'; const L = GL(), i = L.findIndex(l => l.id === id), lv = L[i], R = robotOf();
  R[0] = []; R[1] = []; R[2] = []; store.code[lv.id] = [[], [], []];
  const D = usesRobot(lv) ? R : store.code[lv.id];   // la Pradera guarda el programa en la misión
  lv[cual].forEach((pl, pi) => pl.forEach((s, k) => D[pi].push({id: uid(), x: 20, y: 20 + k * 120, blocks: s.map(buildSpec)})));
  openLevel(lv, i); closeModal(); startGame(); return lv;
};
/* juega hasta `seg` segundos; el bot recibe {p,B,f,d,pc,bc,ir,de,pega} y devuelve las teclas */
window.jugarJ = (id, cual, seg) => {
  cargarJ(id, cual); let muertes = 0, golpes = 0, hpA = boss.hp; const kp = killPlayer;
  const causas = {}; killPlayer = (p, c) => { const a = p.inv; kp(p, c); if (p.inv > a) { muertes++; causas[c] = (causas[c] || 0) + 1; } };
  const keys = new Set(), set = w => { for (const k of [...keys]) if (!w.includes(k)) { releaseKey(k); keys.delete(k); } for (const k of w) if (!keys.has(k)) { pressKey(k); keys.add(k); } };
  const M = {}, bot = BOTS[id]; let f = 0;
  try {
    for (; f < 60 * seg && !won; f++) {
      const p = players[0], B = boss, pc = p.x + p.w / 2, bc = B.x + B.w / 2, w = [];
      const ir = (x, tol = 6) => { if (Math.abs(x - pc) > tol) { w.push(x > pc ? 'ArrowRight' : 'ArrowLeft'); return false; } return true; };
      const pega = (x) => { const s = Math.sign(x - pc) || 1; if (p.facing !== s) w.push(s > 0 ? 'ArrowRight' : 'ArrowLeft'); else if (f % 6 < 2) w.push('KeyX'); };
      const tap = (k) => { if (f % 8 < 3) w.push(k); };
      // la criatura más cercana, para apagarla si se acerca
      const ene = enemies.filter(e => e.alive && Math.abs(e.y + e.h / 2 - p.y - p.h / 2) < 60).sort((a, b) => Math.abs(a.x - pc) - Math.abs(b.x - pc))[0];
      const limpia = (d = 75) => { if (ene && Math.abs(ene.x + ene.w / 2 - pc) < d) { pega(ene.x + ene.w / 2); return true; } return false; };
      const sombra = () => { const q = [...warns, ...shots.filter(s => ['rock', 'hielo', 'bomb', 'bloque'].includes(s.kind))].find(x => Math.abs(x.x - pc) < 62); if (q) { let s = q.x > pc ? -1 : 1; if (pc < 90) s = 1; if (pc > GW * T - 90) s = -1; w.push(s > 0 ? 'ArrowRight' : 'ArrowLeft'); return true; } return false; };
      const c = {p, B, f, pc, bc, w, ir, pega, tap, ene, limpia, sombra, M};
      if (introT <= 0) M.cz ? huye(c, 150) : bot(c);   // M.cz: está saltando por encima del jefe
      set(w); frame++; update(); if (boss.hp < hpA) golpes++; hpA = boss.hp;
    }
  } finally { killPlayer = kp; set([]); }
  const r = {gana: won, seg: Math.round(f / 60), muertes, golpes, hp: boss.hp, max: boss.max, causas}; playing = false; won = false; return r;
};
// esquiva las bolitas que vienen: altas → agacharse, bajas → saltar
const bolitas = (c) => { const {p, B, pc, w, tap} = c, s = shots.find(x => (x.kind === 'orb') && Math.sign(pc - x.x) === Math.sign(x.vx) && Math.abs(x.x - pc) < 95 && x.y > p.y - 30);
  if (!s) return false; if (!level.mando && c.p.i === 0 && robotOf()[0].some(st => st.blocks[0].key === 'KeyE' || (st.blocks[0].f || {}).key === 'KeyE' || JSON.stringify(st.blocks[0]).includes('"KeyE"'))) { w.push('KeyE'); return true; }
  if (s.y < p.sy + 34 - 20) w.push('ArrowDown'); else if (Math.abs(s.x - pc) < 70 && p.onGround) w.push('ArrowUp'); return true; };
// se aleja del jefe; en una esquina espera a que se acerque y salta por encima
const huye = (c, d) => { const {p, B, pc, bc, w, M} = c, s = Math.sign(pc - bc) || 1; if (M.cz) { w.push(M.cz > 0 ? 'ArrowRight' : 'ArrowLeft'); if (p.onGround && c.f - M.cf > 8) M.cz = 0; else if (c.f - M.cf < 5 || p.vy < 0) w.push('ArrowUp'); else if (p.vy > 2 && p.vy < 6 && p.y + p.h > B.y - 40) w.push('ArrowUp'); return true; }
  if (Math.abs(pc - bc) > d) return false; if (s < 0 ? pc < 100 : pc > GW * T - 100) { if (Math.abs(pc - bc) - B.w / 2 < 112 && p.onGround) { M.cz = -s; M.cf = c.f; w.push(s > 0 ? 'ArrowLeft' : 'ArrowRight', 'ArrowUp'); } return true; } w.push(s > 0 ? 'ArrowRight' : 'ArrowLeft'); return true; };
// sube a una plataforma sólida: salta al lado y entra cuando ya pasó el borde
const escalon = (c, xEsp, yTop, xCae) => { const {p, pc, w, ir} = c, pie = p.y + p.h; if (p.onGround) { if (ir(xEsp, 5)) w.push('ArrowUp'); } else ir(pie < yTop + 3 ? xCae : xEsp, 5); };
// pelea cuerpo a cuerpo con un jefe que camina: ni muy cerca ni muy lejos
const duelo = (c, min, max) => { const {p, B, pc, bc, w, ir, pega, M} = c, dx = Math.abs(bc - pc); if (shots.some(s => s.kind === 'orb' && Math.abs(s.x - pc) < 60) && bolitas(c)) return; if (M.cz || dx < min) { huye(c, min); return; } if (c.limpia(60)) return; if (dx > max) { if (!bolitas(c)) ir(bc, max - 4); } else pega(bc); };
window.BOTS = {
  b1(c) { const {p, B, pc, bc, w, ir, pega, ene} = c, hijo = enemies.filter(e => e.hijo && e.alive).sort((a, b) => Math.abs(a.x - pc) - Math.abs(b.x - pc))[0];
    const cerca = Math.abs(bc - pc) - B.w / 2;
    if (B.state === 'jump' && cerca < 120 && Math.sign(B.vx) === Math.sign(pc - bc)) { const s = pc < 120 ? 1 : pc > 680 ? -1 : Math.sign(pc - bc); w.push(s > 0 ? 'ArrowRight' : 'ArrowLeft'); if (s !== Math.sign(pc - bc)) w.push('ArrowUp'); return; }
    if (ene && Math.abs(ene.x + ene.w / 2 - pc) < 62) return pega(ene.x + ene.w / 2);
    if (hijo) { if (cerca < 60 && Math.sign(hijo.x - pc) === Math.sign(bc - pc)) return; ir(hijo.x + 16, 40); return; }
    if (B.state === 'idle') { if (cerca > 44) ir(bc, 30); else if (cerca < 22) w.push(bc > pc ? 'ArrowLeft' : 'ArrowRight'); else pega(bc); } },
  b1r(c) { const {p, B, pc, bc, w, ir, pega, ene, f, M} = c, y0 = B.trono, arriba = p.y + p.h <= y0 + 4, hijo = enemies.filter(e => e.hijo && e.alive).sort((a, b) => Math.abs(a.x - pc) - Math.abs(b.x - pc))[0], cerca = Math.abs(bc - pc) - B.w / 2;
    if (B.vuln || hijo && hijo.y < y0) {
      if (arriba) { if (!p.onGround) { ir(pc < 400 ? 296 : 504, 6); return; }
        if (hijo) { const x = hijo.x + 16; if (Math.abs(x - pc) < 66) pega(x); return; }
        if (B.vuln) { if (cerca > 40) ir(bc, 20); else if (cerca < 14) w.push(bc > pc ? 'ArrowLeft' : 'ArrowRight'); else pega(bc); } return; }
      if (p.onGround && ene && !ene.hijo && Math.abs(ene.x + 16 - pc) < 70) return pega(ene.x + 16);
      const x0 = pc < 400 ? 255 : 545;   // al pie del trono, por fuera
      escalon(c, x0, y0, pc < 400 ? 300 : 500); if (!p.onGround && p.vy > -1 && !p.djUsed && !keysDown.has('ArrowUp')) w.push('ArrowUp'); return; }
    BOTS.b1(c); },
  b2(c) { const {p, B, pc, bc, w, ir, pega, tap, limpia} = c, d = Math.hypot(bc - pc, B.y + 22 - p.y - 17), bat = p.bat ?? 420;
    if (B.state === 'dizzy' || B.state === 'fall') { if (p.lamp && Math.abs(bc - pc) < 90) tap('KeyL'); if (Math.abs(bc - pc) > 60) ir(bc, 50); else pega(bc); return; }
    if (B.state === 'warn' || B.state === 'dive') { w.push('ArrowDown'); return; }
    if (limpia(60)) return;
    if (p.lamp ? (d > 230 || bat < 5) : (d < 150 && bat > 200)) tap('KeyL');
    if (d > 110) ir(bc, 25); },
  b2r(c) { BOTS.b2(c); },
  b3(c) { const {p, B, pc, bc, w, ir, pega, limpia, sombra, M} = c, dx = Math.abs(bc - pc);
    if (B.state === 'stunned') { if (dx > 62) ir(bc, 50); else pega(bc); return; }
    if (sombra()) return; if (limpia(70)) return;
    if (B.state === 'salto') { if (dx < 120) w.push(bc > pc ? 'ArrowLeft' : 'ArrowRight'); return; }
    if (M.cz || dx < 150) { huye(c, 150); if (w.length) return; }
    const q = shots.find(s => s.kind === 'snow' && !s.dev && Math.abs(s.x - pc) < 85 && s.y > p.y - 50 && s.y < p.y + 60);
    if (q) { const s = Math.sign(bc - pc); if (p.facing !== s) w.push(s > 0 ? 'ArrowRight' : 'ArrowLeft'); else w.push('KeyX'); } },
  b3r(c) { const {p, B, pc, bc, w, ir, pega, limpia, sombra, f, M} = c, y0 = 200, arriba = p.y + p.h <= y0 + 2, lado = Math.sign(bc - 400), mio = Math.sign(pc - 400), dx = Math.abs(bc - pc);
    if (!arriba && p.y + p.h > y0 + 90 || M.trepa) { M.trepa = !(arriba && p.onGround); w.push(lado > 0 ? 'ArrowRight' : 'ArrowLeft'); if (tocaPared(p) || !arriba) w.push('ArrowUp'); return; }
    if (B.state === 'salto') { if (dx < 110) w.push(bc > pc ? 'ArrowLeft' : 'ArrowRight'); return; }
    if (lado > 0 ? pc < 562 : pc > 238) { // cruzar el vacío: correr, saltar y doble salto a la mitad
      w.push(lado > 0 ? 'ArrowRight' : 'ArrowLeft'); if (lado > 0 ? pc > 255 : pc < 545) { if (p.onGround) w.push('ArrowUp'); else if (p.vy > 2) { if (!keysDown.has('ArrowUp')) w.push('ArrowUp'); } else if (p.vy < -8) w.push('ArrowUp'); } return; }
    if (B.state === 'stunned') { if (dx > 62) ir(bc, 50); else pega(bc); return; }
    if (sombra() ) { if (lado > 0 ? pc < 545 : pc > 255) w.length = 0; return; } if (limpia(70)) return;
    const q = shots.find(s => s.kind === 'snow' && !s.dev && Math.abs(s.x - pc) < 85 && s.y > p.y - 50 && s.y < p.y + 60), s = Math.sign(bc - pc);
    if (p.facing !== s) w.push(s > 0 ? 'ArrowRight' : 'ArrowLeft'); else if (q) w.push('KeyX'); },
  b4(c) { const {B, pc, bc, w, ir, pega, sombra, limpia} = c; if (sombra()) return; if (limpia(80)) return;
    if (B.state === 'azul') { if (Math.abs(bc - pc) > 88) ir(bc, 80); else pega(bc); } else if (pc > 7 * T) w.push('ArrowLeft'); },
  b4r(c) { const {p, B, pc, bc, w, ir, tap, sombra, limpia, f} = c; if (sombra()) return; if (limpia(80)) return;
    if (B.state === 'azul' && p.energia >= 25 && !p.shield) { if (p.facing < 0) w.push('ArrowRight'); else if (pc < 180) w.push('ArrowRight'); else tap('KeyZ'); } else ir(5.5 * T, 8); },
  b5(c) { const {p, B, pc, bc, w, ir, pega, limpia, M} = c, dx = Math.abs(bc - pc); if (B.vuln) return duelo(c, 55, 84);
    if (bolitas(c)) return; if (limpia(75)) return; huye(c, 190); },
  b5r(c) { const {p, B, pc, bc, w, ir, tap, pega, limpia, M, f} = c, dx = Math.abs(bc - pc);
    if (B.vuln) return duelo(c, 55, 84);
    if (B.state === 'pregunta') { if (B.t > 25 && B.t % 60 < 4) w.push('KeyC'); return; }
    if (bolitas(c)) return; if (limpia(75)) return;
    if (p.energia < 60) { const z = Math.abs(pc - 140) < Math.abs(pc - 660) === (bc > pc) ? (bc > pc ? 140 : 660) : (bc > 400 ? 140 : 660); M.z = z; }
    if (M.z) { ir(M.z, 8); if (p.energia >= 95) M.z = 0; else if (dx > 130) return; }
    if (M.cz || dx < 150) { w.length = 0; huye(c, 150); return; }
    if (M.z) return; const s = Math.sign(bc - pc); if (p.facing !== s) w.push(s > 0 ? 'ArrowRight' : 'ArrowLeft'); else if (f % 40 < 2) w.push('KeyZ'); },
  b6(c) { const {p, B, pc, bc, w, ir, pega, limpia} = c, y9 = 400;
    if (B.state === 'dizzy') { if (p.y + p.h < B.y + 4) ir(bc, 10); else if (p.onGround && Math.abs(bc - pc) < 80) w.push(bc > pc ? 'ArrowLeft' : 'ArrowRight'); return; }
    if (p.y + p.h > 300 && limpia(70)) return;
    const pil = [3, 7, 12, 16].filter(k => at(k, 9) === 'T'), entre = pil.filter(k => Math.sign(k * T + 20 - bc) === Math.sign(pc - bc) || pil.length === 1).sort((a, b) => Math.abs(a * T - bc) - Math.abs(b * T - bc))[0];
    if (entre != null) ir(entre * T + 20, 4); },
  b6r(c) { const {p, B, pc, bc, w, ir, tap, limpia, M, f} = c, arriba = p.y + p.h <= 202, piso = p.y + p.h > 600; M.v = Math.max(0, (M.v || 0) - 1);
    if (B.state === 'dizzy') {
      if (piso) { if (!M.v && p.portal) { w.push('KeyV'); M.v = 34; } return; }
      if (arriba && p.onGround) { if (!p.portal) { if (!M.v) { w.push('KeyV'); M.v = 34; } return; } ir(bc < 400 ? 200 : 600, 4); return; }
      if (!arriba) ir(bc, 8); return; }
    if (arriba) { if (!p.portal && p.onGround) { const x = 310; if (ir(x, 6) && !M.v) { w.push('KeyV'); M.v = 34; } return; } ir(bc < 400 ? 640 : 160, 5); return; }
    if (!piso) { ir(bc < 400 ? 640 : 160, 6); return; }
    if (limpia(70)) return; const tx = bc < 400 ? 500 : 300; if (bolitas(c)) return; ir(tx + (bc < 400 ? 60 : -60), 8);
    const s = shots.find(x => x.kind === 'arena' && Math.abs(x.x - pc) < 50); if (s) { w.length = 0; w.push(s.x > pc ? 'ArrowLeft' : 'ArrowRight'); } },
  nj(c) { const {p, B, pc, bc, w, pega, ir, sombra, limpia, M} = c, d = Math.abs(bc - pc); if (B.state === 'dizzy') { if (d > 62) ir(bc, 50); else pega(bc); return; }
    if (sombra()) return; if (bolitas(c)) return; if (limpia(70)) return; huye(c, 160); },
  njr(c) { const {p, B, pc, bc, w, pega, ir, sombra, limpia, M, f} = c, d = Math.abs(bc - pc), abajo = p.y > 400; M.v = Math.max(0, (M.v || 0) - 1);
    if (abajo) { if (p.portal) { if (!M.v) { w.push('KeyV'); M.v = 34; } } else ir(2 * T, 4); return; }
    if (B.state === 'dizzy') { if (d > 62) ir(bc, 50); else pega(bc); return; }
    if (!p.portal && !M.v && p.onGround && d < 300 && B.state === 'shoot' && B.t > 30) { w.push('KeyV'); M.v = 34; return; }
    if (sombra()) return; if (bolitas(c)) return; if (limpia(70)) return; if (M.cz || d < 150) huye(c, 150); else if (d > 240) ir(bc, 230); },
  kj(c) { nube(c, (c2) => { // sube por las nubes: piso → nube (3,7) → nube (5,5) → plataforma
      const {p, M} = c2, pie = p.y + p.h; if (p.onGround) M.e = pie > 390 ? [90, 280, 140] : pie > 270 ? [165, 200, 220] : [245, 120, 300]; escalon(c2, ...(M.e || [90, 280, 140])); }); },
  kjr(c) { nube(c, (c2) => { const {p, pc, w, ir, M} = c2, pie = p.y + p.h, izq = pc < 400; if (p.onGround && pie > 390) M.s = 0;
      if (p.onGround && pie <= 122) { w.push(izq ? 'ArrowRight' : 'ArrowLeft'); if (izq ? pc > 34 : pc < 766) { w.push('ArrowUp'); M.s = 1; } }
      else if (tocaPared(p) || (M.t && pie > 125)) { M.t = tocaPared(p); w.push(izq ? 'ArrowLeft' : 'ArrowRight', 'ArrowUp'); }
      else if (pie > 130 && !M.s) w.push(izq ? 'ArrowLeft' : 'ArrowRight');
      else { ir(izq ? 330 : 470, 8); if (p.vy > 3 && !p.djUsed && !keysDown.has('ArrowUp')) w.push('ArrowUp'); } }); },
};
// Nube Tormenta: 1) subir y dejar el portal arriba mirando al centro, 2) bajar y llevar la nube al pararrayos, 3) el programa hace el resto
function nube(c, subir) { const {p, B, pc, bc, w, ir, limpia, sombra, M} = c, arriba = p.y + p.h <= 122 && pc > 228 && pc < 572; M.v = Math.max(0, (M.v || 0) - 1);
  if (B.state === 'descansa' || B.state === 'furia' || B.state === 'baja' && p.portal) { if (arriba && B.state !== 'descansa') w.push(pc < 400 ? 'ArrowLeft' : 'ArrowRight'); return; }
  if (!p.portal) { if (!arriba) { if (p.onGround && limpia(60)) return; return subir(c); } if (!p.onGround) return ir(314, 8);
    const x = 314; if (Math.abs(x - pc) > 6) return ir(x, 6); if (p.facing < 0) { w.push('ArrowRight'); return; } if (!M.v) { w.push('KeyV'); M.v = 34; } return; }
  if (arriba) { w.push(pc < 400 ? 'ArrowLeft' : 'ArrowRight'); return; }
  const vara = level.pararrayos[(B.vara || 0) % level.pararrayos.length];
  if (B.state === 'carga' || B.state === 'rayo') { if (Math.abs(bc - pc) < 75) w.push(pc > 700 ? 'ArrowLeft' : bc > pc ? 'ArrowLeft' : 'ArrowRight'); return; }
  if (sombra()) return; if (limpia(85)) return;
  if (B.rev && p.energia < 80 && !M.z) M.z = 1; if (M.z) { ir(220, 6); if (p.energia >= 98) M.z = 0; return; }
  if (B.state === 'vuela' && B.lugares) ir(vara - B.lugares[0] * 170, 8); }
"""

NOMBRES = ["b1", "b2", "b3", "b4", "b5", "b6", "nj", "kj"]


def main():
    ids = SOLO or [x for n in NOMBRES for x in (n, n + "r")]
    fallas = 0
    with sync_playwright() as p:
        nav = p.chromium.launch(executable_path=os.environ.get("CHROME_PATH") or None)
        pag = nav.new_page(viewport={"width": 1280, "height": 800}); err = []
        pag.on("pageerror", lambda e: err.append(str(e)))
        pag.goto(HTML.as_uri()); pag.wait_for_function("typeof LEVELS !== 'undefined' && typeof startGame === 'function'")
        pag.evaluate(AYUDA)
        for i in ids:
            for v in range(VECES):
                r = pag.evaluate("(id)=>jugarJ(id,'sol',400)", i)
                ok = r["gana"]; fallas += not ok
                print(f"{'OK   ' if ok else 'FALLA'} {i:4} con la solución: {'gana' if ok else 'NO gana'} en {r['seg']} s · se apagó {r['muertes']} · energía {r['hp']}/{r['max']} {r['causas']}")
                # Mecha X no trae `cheat`: se prueba la misma solución sin el escudo automático
                pag.evaluate("(id)=>{ const l=GAMES.robo.levels.find(l=>l.id===id); if(id==='b4') l.cheat=[l.sol[0].filter(st=>st[0][0]!=='inicio')]; }", i)
                if pag.evaluate("(id)=>!!GAMES.robo.levels.find(l=>l.id===id).cheat", i):
                    r = pag.evaluate("(id)=>jugarJ(id,'cheat',150)", i)
                    ok = not r["gana"]; fallas += not ok
                    print(f"{'OK   ' if ok else 'FALLA'} {i:4} sin la habilidad: {'gana' if r['gana'] else 'no gana'} ({r['seg']} s, golpes {r['golpes']}, energía {r['hp']}/{r['max']}) {r['causas']}")
        if err: fallas += 1; print("ERRORES DE PÁGINA:", err[:5])
        nav.close()
    print(f"\n{fallas} fallas"); return 1 if fallas else 0


if __name__ == "__main__":
    sys.exit(main())
