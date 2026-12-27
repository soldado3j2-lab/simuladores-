"""
Pruebas de reglas del juego que no son «ganar una misión»:
progreso guardado de los alumnos, física de las habilidades nuevas, jefes y paleta del modo libre.

Uso:
    python tests/probar_progreso.py          # prueba src/index.html (los archivos separados)

Variables opcionales:
    CHROME_PATH=/ruta/a/chrome   usa ese navegador en vez del de Playwright
"""
import os, sys, pathlib
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
HTML = RAIZ / "src" / "index.html"

# Cada prueba es JS que devuelve [ok, detalle]. Se corre en una página recién cargada.
PRUEBAS = {}

# Ayuda disponible en cada prueba: cargar(id, juego='robo', cual='sol') abre la misión con su solución
# y arranca el juego (sin dibujar). Devuelve la misión.
AYUDA = r"""
const cargar = (id, juego = 'robo', cual = 'sol') => {
  GAME = juego; const L = GL(); const i = L.findIndex(l => l.id === id); const lv = i < 0 ? GAMES[GAME].free : L[i];
  const R = robotOf(); R[0] = []; R[1] = []; R[2] = []; store.code[lv.id] = [[], [], []];
  lv[cual].forEach((pl, pi) => pl.forEach((s, k) => {
    const st = {id: uid(), x: 20, y: 20 + k * 120, blocks: s.map(buildSpec)};
    ((usesRobot(lv) && lv.zone !== 'nivel') ? R[pi] : store.code[lv.id][pi]).push(st);
  }));
  openLevel(lv, i); closeModal(); startGame(); return lv;
};
"""

def prueba(nombre):
    def reg(js):
        PRUEBAS[nombre] = js
        return js
    return reg

# Punto 1 de «En qué fijarse»: un alumno con progreso viejo no pierde misiones.
prueba("progreso viejo: m10 pasa al Nivel 1 del Hielo (ha) abierta y completada")(r"""
() => {
  store.done = {c1:true, m9:true, c3:true, b2:true, h1:true, m10:true}; store.teacher = false; normalizar(store);
  GAME = 'robo'; const tarjeta = id => { const lv = GL().find(l => l.id === id); MAPA.mundo = lv.world; renderMap(); return document.querySelector(`#levelGrid [data-id="${id}"]`); };
  const i = GL().findIndex(l => l.id === 'ha');
  const card = tarjeta('ha');
  return [i >= 0 && !card.classList.contains('locked') && card.classList.contains('done') && store.done.ca && store.done.cb && store.done.cc, card ? card.className : 'sin tarjeta'];
}
""")
prueba("una misión completada siempre está abierta, aunque la anterior no lo esté")(r"""
() => {
  store.done = {hb:true}; store.teacher = false;
  GAME = 'robo'; const tarjeta = id => { const lv = GL().find(l => l.id === id); MAPA.mundo = lv.world; renderMap(); return document.querySelector(`#levelGrid [data-id="${id}"]`); };
  const card = tarjeta('hb');
  return [!card.classList.contains('locked'), card.className];
}
""")
prueba("progreso viejo: m9 y c3 completadas en el juego 2")(r"""
() => {
  store.done = {c1:true, m9:true, c3:true, b2:true, h1:true, m10:true}; store.teacher = false;
  if (!GAMES.robo2) return [false, 'no existe GAMES.robo2'];
  GAME = 'robo2'; const tarjeta = id => { const lv = GL().find(l => l.id === id); MAPA.mundo = lv.world; renderMap(); return document.querySelector(`#levelGrid [data-id="${id}"]`); };
  const ids = GL().map(l => l.id);
  const ok = ['m9','c3'].every(id => { const c = tarjeta(id); return c && c.classList.contains('done'); });
  const mapa1 = GAMES.robo.levels.some(l => ['m9','c3','m11','f3'].includes(l.id));
  return [ok && !mapa1 && ids.join() === 'm9,c3,m11,f3', 'juego2=' + ids.join() + ' juego1 tiene automáticas=' + mapa1];
}
""")
prueba("portada: solo Code Island (los demás juegos pausados) y el juego 2 guarda su propio «Mi robot»")(r"""
() => {
  if (!GAMES.robo2) return [false, 'no existe GAMES.robo2'];
  GAME = 'robo2'; const r2 = robotOf(); GAME = 'robo'; const r1 = robotOf();
  renderCourses();
  const libro = $('rmLibro').offsetParent !== null, tarjetas = document.querySelectorAll('#courses .course').length;
  const islas = document.querySelectorAll('#rmIslas .rm-isla').length, abiertas = document.querySelectorAll('#rmIslas .rm-isla:not(.cerrada)').length;
  $('rmJugar').click(); const mapa = $('map').classList.contains('active') && GAME === 'robo';
  return [r1 !== r2 && r2 === store.robot2 && libro && tarjetas === 0 && islas === 8 && abiertas === 1 && mapa && JUEGOS_PAUSADOS.length === 6 && !GAMES.cocina,
    `libro=${libro} tarjetas=${tarjetas} islas=${islas} abiertas=${abiertas} mapa=${mapa}`];
}
""")
prueba("techo bajo: al soltar ↓ dentro del túnel sigue agachado y no atraviesa el techo")(r"""
() => {
  GAME = 'robo'; const i = GL().findIndex(l => l.id === 'ca'); if (i < 0) return [false, 'no existe ca'];
  openLevel(GL()[i], i); closeModal(); startGame();
  const p = players[0], c = grid[9].indexOf('n');
  p.x = c * T + 8; p.h = 20; p.y = 10 * T - 20 - 0.01; p.crouch = true; p.onGround = true;
  for (let f = 0; f < 30; f++) update();       // nadie presiona ↓: crouchReq es falso
  const techo = 9 * T + 16;
  const ok = p.crouch && p.h === 20 && p.y >= techo && p.onGround;
  playing = false;
  return [ok, `crouch=${p.crouch} h=${p.h} y=${p.y.toFixed(1)} techo=${techo}`];
}
""")
prueba("linterna: al presionar L se ve más lejos (píxel 100 px delante del robot más claro)")(r"""
() => {
  if (!LEVELS.some(l => l.id === 'ca')) return [false, 'no existe ca'];
  cargar('ca'); const p = players[0]; p.x = p.sx = 79 * T; p.y = p.sy = 9 * T + 5; update(); updateCam(true);
  if (!level.lamp) return [false, 'la zona sin luz no se activó'];
  const luz = () => { ctx = gctx; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); drawWorld();
    const d = gctx.getImageData(Math.round((p.x + p.w / 2 + 100 - camX) * DPR), Math.round((p.y + p.h / 2) * DPR), 1, 1).data;
    return d[0] + d[1] + d[2]; };
  const antes = luz();
  pressKey('KeyL'); update(); update(); releaseKey('KeyL'); update();
  const despues = luz(); playing = false;
  return [p.lamp === true && despues > antes + 40, `antes=${antes} después=${despues} lamp=${p.lamp}`];
}
""")
prueba("enemigos nuevos: uno por mundo, se apagan con «pegar» y el orbe los congela")(r"""
() => {
  const mal = [];
  for (const [id, kind] of [['p2','abeja'],['cb','murcielago'],['hb','pinguino'],['fb','torreta'],['db','escorpion'],['nb','dron'],['kb','pajaro']]) {
    cargar(id); const e = enemies.find(x => x.kind === kind);
    if (!e) { mal.push(id + ': sin ' + kind); continue; }
    const p = players[0]; p.facing = 1; p.x = e.x - p.w - 4; p.y = e.y + e.h - p.h; hit(p);
    if (e.alive) mal.push(kind + ' no se apaga');
    const e2 = enemies.find(x => x.kind === kind && x.alive);
    if (e2) { e2.frozen = 300; const x0 = e2.x, y0 = e2.y; for (let f = 0; f < 20; f++) update(); if (e2.x !== x0 || e2.y !== y0) mal.push(kind + ' se mueve congelado'); }
    playing = false;
  }
  return [!mal.length, mal.join(', ') || 'ok'];
}
""")
prueba("escudo: aguanta el láser fijo (zona de fa)")(r"""
() => {
  if (!LEVELS.some(l => l.id === 'fa')) return [false, 'no existe fa'];
  cargar('fa'); const p = players[0]; p.inv = 0;
  const L = lasers[0]; p.x = L.x - 13; p.y = L.y1 - p.h - 0.01; zonaUpdate(); if (!level.laserAlways) return [false, 'zona sin láser fijo']; p.x = L.x - 13; p.y = L.y1 - p.h - 0.01; p.onGround = true;
  pressKey('KeyE'); for (let f = 0; f < 10; f++) update(); releaseKey('KeyE');
  const ok = Math.abs(p.x - (L.x - 13)) < 20 && p.x !== p.sx; playing = false;
  return [ok, `x=${p.x.toFixed(1)} sx=${p.sx} láser=${L.x}`];
}
""")
prueba("escudo: NO protege de la lava (vuelve al inicio)")(r"""
() => {
  if (!LEVELS.some(l => l.id === 'fa')) return [false, 'no existe fa'];
  cargar('fa'); const p = players[0]; p.inv = 0;
  let c = 0; while (grid[10][c] !== 'L') c++;
  p.x = c * T + 6; p.y = 9 * T; pressKey('KeyE');
  for (let f = 0; f < 15 && p.x !== p.sx; f++) update();
  releaseKey('KeyE'); playing = false;
  return [p.x === p.sx, `x=${p.x} sx=${p.sx}`];
}
""")
prueba("modo libre: tiene las 5 habilidades y ningún bloque de otros juegos")(r"""
() => {
  const nuevas = ['agachar', 'linterna', 'dsalto', 'escudo', 'planear'];
  const faltan = nuevas.filter(b => !FREE.blocks.includes(b));
  const ajenos = FREE.blocks.filter(b => /^(h_|b_|fu_|ct_)/.test(b));
  return [!faltan.length && !ajenos.length && FREE.players === 2, `faltan=${faltan} ajenos=${ajenos.length}`];
}
""")
prueba("murciélago: la picada pega de pie y no agachado; solo se le pega con la linterna")(r"""
() => {
  const pasa = (agachado) => {
    cargar('b2'); introT = 0; const B = boss, p = players[0];
    p.x = 400; p.inv = 0; if (agachado) { p.crouch = true; p.h = 20; p.y = B.suelo - 20 - 0.01; }
    B.state = 'warn'; B.t = 999; B.side = 1; B.x = 17 * T - B.w; B.y = B.suelo - 23 - B.h;
    for (let f = 0; f < 120 && B.state !== 'fall'; f++) { if (agachado) { p.crouch = true; p.crouchReq = true; } updateBoss(); if (p.inv > 0) break; }
    return p.inv > 0;
  };
  const dePie = pasa(false), agachado = pasa(true);
  cargar('b2'); introT = 0; const B = boss, p = players[0];
  B.state = 'dizzy'; B.t = 0; B.x = p.x + 30; B.y = B.suelo - B.h; p.facing = 1;
  p.lamp = false; updateBoss(); const aOscuras = B.vuln;
  p.lamp = true; updateBoss(); const conLuz = B.vuln;
  playing = false;
  return [dePie && !agachado && !aOscuras && conLuz, `de pie=${dePie} agachado=${agachado} vuln a oscuras=${aOscuras} con luz=${conLuz}`];
}
""")
prueba("cada mundo de aprender: Nivel 1, Nivel 2, 3 coop, 3 Solo, jefe y desafío")(r"""
() => {
  const L = GAMES.robo.levels, mal = [];
  for (const w of ['pradera', 'cueva', 'hielo', 'fabrica']) {
    const ls = L.filter(l => l.world === w && !l.zone), tipo = l => l.long ? 'largo' : l.boss ? 'jefe' : l.desafio ? 'desafío' : l.solo ? 'solo' : l.players === 2 ? 'coop' : '?';
    const t = ls.map(tipo).join(',');
    if (t !== 'largo,largo,coop,coop,coop,solo,solo,solo,jefe,desafío') mal.push(w + ': ' + t);
  }
  return [!mal.length, mal.join(' | ')];
}
""")
prueba("bifurcación: después del Nivel 2 se elige Solo o Con compañero, y cualquiera abre el jefe")(r"""
() => {
  const L = GAMES.robo.levels, ix = id => L.findIndex(l => l.id === id);
  const antes = JSON.stringify(store.done), prof = store.teacher; store.teacher = false;
  const hasta = id => { store.done = {}; for (const l of L.slice(0, ix(id))) store.done[l.id] = true; };
  const res = [];
  // solo terminó el Nivel 2: abren el 1.er coop y el Solo 1, no el jefe
  store.done = {}; for (const l of L.slice(0, ix('p2') + 1)) store.done[l.id] = true;
  res.push(isUnlocked(ix('pc1')), isUnlocked(ix('ps1')), !isUnlocked(ix('ps2')), !isUnlocked(ix('b1')));
  // camino Solo completo, sin cooperativos: abre el jefe
  store.done['ps1'] = true; store.done['ps2'] = true; store.done['ps3'] = true;
  res.push(isUnlocked(ix('ps2')), isUnlocked(ix('b1')));
  // camino con compañero completo, sin Solo: abre el jefe
  store.done = {}; for (const l of L.slice(0, ix('pc3') + 1)) store.done[l.id] = true;
  res.push(isUnlocked(ix('b1')));
  // «Siguiente» después del último coop salta el camino Solo
  const sig = L[sigNivel(ix('pc3'))].id;
  store.done = JSON.parse(antes); store.teacher = prof;
  return [res.every(x => x) && sig === 'b1', `res=${res} siguiente de pc3=${sig}`];
}
""")
prueba("niveles Solo: verticales (cámara que sube y baja) y con su mecánica nueva")(r"""
() => {
  const L = GAMES.robo.levels, ss = L.filter(l => l.solo), mal = [];
  for (const lv of ss) {
    const i = L.indexOf(lv); openLevel(lv, i); closeModal(); startGame();
    if (!(GH > 12)) mal.push(lv.id + ': no es vertical');
    playing = false;
  }
  const L2 = L.find(l => l.id === 'ps1'); openLevel(L2, L.indexOf(L2)); closeModal(); startGame();
  const p = players[0]; p.y = (GH - 3) * T; updateCam(true); const cy = camY; playing = false;
  return [ss.length === 21 && !mal.length && cy > 0, `solos=${ss.length} ${mal.join(', ')} camY=${cy}`];
}
""")
prueba("pantalla temática: el mundo pinta la pantalla del nivel y de la isla; la portada sigue de papel")(r"""
() => {
  const L = GAMES.robo.levels, i = L.findIndex(l => l.id === 'ca');
  openLevel(L[i], i); closeModal(); const enNivel = document.body.dataset.mundo;
  const fondo = !!document.body.style.getPropertyValue('--fondo-mundo');
  stopGame(); show('map'); MAPA.mundo = 'hielo'; renderMap(); const enIsla = document.body.dataset.mundo;
  MAPA.mundo = null; renderMap(); const enIslas = document.body.dataset.mundo;
  show('home'); const enPortada = document.body.dataset.mundo;
  return [enNivel === 'cueva' && fondo && enIsla === 'hielo' && !enIslas && !enPortada, `nivel=${enNivel} fondo=${fondo} isla=${enIsla} islas=${enIslas} portada=${enPortada}`];
}
""")
prueba("estrella de programador: se gana si corre el concepto de la isla, se guarda y suma un punto")(r"""
() => {
  const L = GAMES.robo.levels, hb = L.find(l => l.id === 'hb'), pa = L.find(l => l.id === 'p1');
  const antes = JSON.stringify(store.prog || {}), doneAntes = JSON.stringify(store.done); store.prog = {};
  const res = [];
  PROG_USO.clear(); ['tecla', 'tecla:ArrowRight', 'mover'].forEach(x => PROG_USO.add(x));
  res.push(!progUsado(hb));                                  // sin bucle: no
  const sin = progRevisar(hb); res.push(sin.includes('para ganarla') && !progTiene('hb'));
  PROG_USO.add('repetir'); const con = progRevisar(hb); res.push(con.includes('¡Estrella de programador!') && progTiene('hb'));
  PROG_USO.clear(); ['tecla:ArrowRight', 'tecla:ArrowLeft'].forEach(x => PROG_USO.add(x)); res.push(!progUsado(pa));
  PROG_USO.add('tecla:ArrowUp'); res.push(progUsado(pa));    // Pradera: 3 teclas distintas
  store.done = Object.assign({}, store.done, {hb: true}); const p1 = calcResumen().puntos; store.prog = {}; const p0 = calcResumen().puntos;
  res.push(p1 === p0 + 1);
  res.push(INSIGNIAS.some(i => i.id === 'programador'));
  res.push(!progConcepto(L.find(l => l.editor)));            // el nivel propio no tiene estrella
  store.prog = JSON.parse(antes); store.done = JSON.parse(doneAntes); PROG_USO.clear();
  return [res.every(x => x), `res=${res}`];
}
""")
prueba("desafíos: son opcionales (el mundo siguiente se abre con el jefe) y cuentan como moneda en el resumen")(r"""
() => {
  const L = GAMES.robo.levels, i = L.findIndex(l => l.id === 'dpr'), sig = L.findIndex(l => l.id === 'ca');
  const antes = JSON.stringify(store.done); store.teacher = false; store.done = {};
  for (const l of L.slice(0, i)) store.done[l.id] = true;            // todo menos el desafío
  const ok1 = isUnlocked(i) && isUnlocked(sig);
  const r1 = calcResumen(); store.done.dpr = true; const r2 = calcResumen();
  const ok2 = !r1.desafios.includes('dpr') && r2.desafios.includes('dpr') && r2.puntos === r1.puntos + 5;
  const ok3 = etiquetaNivel(L[i]) === '🪙 Desafío' && L.filter(l => l.desafio).length === 7;   // Pradera, Cueva, Hielo, Fábrica, Desierto, Neón y Cielo
  store.done = JSON.parse(antes);
  return [ok1 && ok2 && ok3, JSON.stringify({ok1, ok2, ok3})];
}
""")
prueba("yeti: solo queda aturdido si el robot lo saltó; si huye por el suelo, frena")(r"""
() => {
  const run = (enElAire) => {
    cargar('b3'); introT = 0; const B = boss, p = players[0];
    B.state = 'charge'; B.t = 0; B.dir = 1; B.x = 8 * T; B.fooled = false;
    p.x = B.x - 120; p.y = enElAire ? B.y - p.h - 30 : 400 - p.h - 0.01; p.onGround = !enElAire;
    if (enElAire) p.x = B.x + 20;
    for (let f = 0; f < 120 && B.state === 'charge'; f++) { lt++; updateBoss(); if (enElAire && f < 10) { p.x = B.x + 20; p.y = B.y - p.h - 30; p.onGround = false; } }
    playing = false; return B.state;
  };
  const suelo = run(false), aire = run(true);
  return [suelo !== 'stunned' && aire === 'stunned', `suelo=${suelo} aire=${aire}`];
}
""")
prueba("mecha: el barrido no tiene huecos; el escudo automático («si ¿peligro delante?») lo aguanta, sin escudo te apaga; con escudo no se pega y si te apaga se repara")(r"""
() => {
  const lvB = GL().find(l => l.id === 'b4'), sol0 = lvB.sol;
  const run = (escudo) => {
    // con escudo: la solución (escudo automático); sin escudo: la misma sin el «al hacer clic en ▶»
    lvB.sol = escudo ? sol0 : [sol0[0].filter(st => st[0][0] !== 'inicio')];
    cargar('b4'); introT = 0; const B = boss, p = players[0]; p.inv = 0;
    p.x = 6 * T; p.y = 400 - p.h - 0.01;
    B.state = 'laser'; B.t = 0; const hp0 = B.hp = B.max - 1;
    let golpe = false;
    for (let f = 0; f < 260 && B.state === 'laser'; f++) { update(); if (p.inv > 0) golpe = true; }
    const fin = B.state, cura = B.hp > hp0; playing = false; return [golpe, fin, cura];
  };
  const [g1, e1, c1] = run(true), [g2, , c2] = run(false);
  lvB.sol = sol0;
  // con el escudo puesto, X no le pega al núcleo abierto
  cargar('b4'); introT = 0; const B = boss, p = players[0]; B.state = 'open'; B.t = 0; B.vuln = true;
  p.x = B.x - p.w - 4; p.y = B.y + B.h - p.h; p.facing = 1; const hp1 = B.hp;
  p.shield = true; hit(p); const conEscudo = B.hp; p.shield = false; playing = false;
  return [!g1 && g2 && e1 === 'open' && !c1 && c2 && conEscudo === hp1 && !!lvB.mando && !lvB.mando.includes('KeyE'),
    `con escudo apagado=${g1} sin escudo apagado=${g2} estado después=${e1} se repara=${c1}/${c2} pega con escudo=${conEscudo !== hp1} mando=${lvB.mando}`];
}
""")
prueba("jefe Arcade: la pantalla muestra A + B al azar; solo se marea si el robot DICE la suma (el orbe ya no basta)")(r"""
() => {
  const prep = () => { cargar('nj'); update(); threads = []; introT = 0; const B = boss, p = players[0]; p.inv = 999;   // sin el programa automático de la solución
    B.state = 'shoot'; B.t = 200; B.shots = 0; update(); return [B, p]; };
  let [B, p] = prep(); const enPantalla = B.state === 'pantalla', a = B.numA, b = B.numB;
  const repA = pwRep(p, {type: 'pw_numa'}), repB = pwRep(p, {type: 'pw_numb'});
  p.bubble = String(a + b + 1); p.bubbleT = 60; update(); const conMal = B.state;
  p.bubble = String(a + b); p.bubbleT = 60; update(); const conBien = B.state;
  [B, p] = prep(); JEFES_EXTRA.arcade.orbeGolpe(B); const conOrbe = B.state; playing = false;
  const lv = GL().find(l => l.id === 'nj');
  return [enPantalla && a >= 2 && b >= 2 && repA === a && repB === b && conMal === 'pantalla' && conBien === 'dizzy' && conOrbe === 'pantalla' && lv.blocks.includes('pw_numa'),
    `pantalla=${enPantalla} ${a}+${b} reporteros=${repA},${repB} mal=${conMal} bien=${conBien} orbe=${conOrbe}`];
}
""")
prueba("Cielo, control pequeño: un evento con más de un bloque (o con si/repetir) no corre; llamando a un bloque propio sí")(r"""
() => {
  const portal = (cual) => { cargar('kc1', 'robo', cual); const p = players[0]; p.inv = 999;
    for (let f = 0; f < 20; f++) { frame++; update(); }
    const largos = (robotOf()[0] || []).filter(teclaLarga).length;
    pressKey('KeyV'); for (let f = 0; f < 6; f++) { frame++; update(); } releaseKey('KeyV');
    const r = [largos, !!p.portal]; playing = false; return r; };
  const [lSol, pSol] = portal('sol'), [lCheat, pCheat] = portal('cheat');
  const cielo = GL().filter(l => l.teclaCorta).map(l => l.id).sort().join(',');
  return [lSol === 0 && pSol && lCheat > 0 && !pCheat && cielo === 'kc1,kc2,kc3,kj,ks1,ks2,ks3',
    `solución: largos=${lSol} portal=${pSol} · sin bloques propios: largos=${lCheat} portal=${pCheat} · niveles=${cielo}`];
}
""")
prueba("Cueva, puente de cristal: solo es sólido mientras una linterna encendida lo alumbra")(r"""
() => {
  cargar('cs3'); const p = players[0]; p.inv = 999;
  let c = -1, r = -1; for (let rr = 0; rr < GH && c < 0; rr++) { const k = grid[rr].indexOf('y'); if (k >= 0) { c = k; r = rr; } }
  p.x = c * T; p.y = (r - 1) * T; p.lamp = false; const apagada = solidAt(c, r);
  p.lamp = true; const prendida = solidAt(c, r);
  p.x = (c + 8) * T; const lejos = solidAt(c, r); playing = false;
  const cueva = GL().filter(l => l.world === 'cueva' && (l.map || []).some(f => f.includes('y'))).map(l => l.id).sort().join(',');
  return [c >= 0 && !apagada && prendida && !lejos && cueva === 'ca,cb,cc,cc1,cs1,cs2,cs3,dcu',
    `tile=${c},${r} apagada=${apagada} prendida=${prendida} lejos=${lejos} · niveles=${cueva}`];
}
""")
prueba("Hielo, tormenta por robot: congela solo al robot que está dentro de la zona")(r"""
() => {
  cargar('hc1'); const [a, b] = players; a.inv = b.inv = 999;
  const z = level.zonas.find(z => z.congela);
  a.x = ((z.de + z.a) / 2) * T; b.x = (z.de - 4) * T;
  frame++; update(); const r = [!!a.congela, !!b.congela]; playing = false;
  return [r[0] && !r[1], `dentro=${r[0]} fuera=${r[1]}`];
}
""")
prueba("doble salto: mantener ↑ y tocar → en el aire NO hace doble salto; soltar y volver a tocar ↑ sí")(r"""
() => {
  const run = (segunda) => {
    cargar('ha'); const p = players[0]; p.inv = 999;
    for (let f = 0; f < 30; f++) { frame++; update(); }         // aterriza
    pressKey('ArrowUp');
    for (let f = 0; f < 8; f++) { frame++; update(); }          // despega con ↑ mantenida
    if (segunda === 'otra') pressKey('ArrowRight');             // otra tecla nueva, ↑ sigue mantenida
    else { releaseKey('ArrowUp'); frame++; update(); pressKey('ArrowUp'); }
    for (let f = 0; f < 6; f++) { frame++; update(); }
    const dj = p.djUsed; releaseKey('ArrowUp'); releaseKey('ArrowRight'); playing = false; return dj;
  };
  const otra = run('otra'), arriba = run('arriba');
  return [!otra && arriba, `con → nueva: ${otra} · con ↑ nueva: ${arriba}`];
}
""")
prueba("spr: carga un SVG una vez y lo pinta naranja para el jugador 2")(r"""
() => {
  if (typeof spr !== 'function') return [false, 'no existe spr'];
  const libro = ESTILO_LIBRO.on; ESTILO_LIBRO.on = false;   // colores originales; el estilo libro se prueba aparte
  ASSETS['prueba_robot'] = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#0A84FF" stroke="#0062CC"/></svg>';
  const a = spr('prueba_robot'), b = spr('prueba_robot'), c = spr('prueba_robot', 'p2');
  const svgC = decodeURIComponent(c.src.split(',')[1]);
  const ok = a && a === b && a !== c && svgC.includes('#FF9F0A') && svgC.includes('#C77700') && !svgC.includes('#0A84FF') && spr('no_existe') === null;
  ESTILO_LIBRO.on = libro;
  return [ok, svgC.slice(0, 120)];
}
""")
prueba("robotPose: elige la pose según lo que hace el robot")(r"""
() => {
  if (typeof robotPose !== 'function') return [false, 'no existe robotPose'];
  const base = {onGround: true, vx: 0, vy: 0, moving: false, walkT: 0, crouch: false, shield: false, glide: 0, djUsed: false, hitT: 0, held: null, inv: 0};
  const casos = [[{}, /^idle_[12]$/], [{moving: true, vx: 5}, /^walk_[1-4]$/], [{moving: true, vx: 9}, /^run_[12]$/], [{vx: 20, moving: true}, /^dash$/],
    [{onGround: false, vy: -5}, /^jump$/], [{onGround: false, vy: 4}, /^fall$/], [{onGround: false, vy: -5, djUsed: true}, /^doublejump$/],
    [{crouch: true}, /^crouch$/], [{shield: true}, /^shield$/], [{onGround: false, vy: 1.5, glide: 2}, /^glide$/],
    [{hitT: 10}, /^punch$/], [{held: {}}, /^carry$/], [{inv: 85}, /^hurt$/]];
  const malos = casos.filter(([c, re]) => !re.test(robotPose(Object.assign({}, base, c)))).map(([c]) => JSON.stringify(c) + '→' + robotPose(Object.assign({}, base, c)));
  return [!malos.length, malos.join(' | ')];
}
""")
prueba("sha256 del cliente: vectores conocidos (ASCII, UTF-8 y más de un bloque)")(r"""
() => {
  if (typeof sha256 !== 'function') return [false, 'no existe sha256'];
  const c = [['abc', 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'],
             ['', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'],
             ['ñandú 🤖', '05dd30ca86a0dba12fe656464a8d8695add2015224902b7413eab7da91452c76'],
             ['x'.repeat(200), 'aa20c23e3201834050679e1d88941b9a6fed0557c9a705cb2c315e2e63fd486d']];
  const malos = c.filter(([t, h]) => sha256(t) !== h).map(([t]) => t.slice(0, 10));
  return [!malos.length, malos.join(', ')];
}
""")
prueba("usarStore: la cuenta tiene su propio progreso y el del invitado queda intacto en robomisiones_v1")(r"""
() => {
  if (typeof usarStore !== 'function') return [false, 'no existe usarStore'];
  store.done = {m1: true}; save();
  usarStore('robomisiones_u_prueba');
  const vacio = Object.keys(store.done).length === 0 && Array.isArray(store.robot2) && store.v === 3;
  store.done.m3 = true; save();
  const inv = JSON.parse(localStorage.getItem('robomisiones_v1'));
  const cuenta = JSON.parse(localStorage.getItem('robomisiones_u_prueba'));
  usarStore('robomisiones_v1');
  const vuelve = store.done.m1 === true && !store.done.m3;
  localStorage.removeItem('robomisiones_u_prueba');
  return [vacio && inv.done.m1 && !inv.done.m3 && cuenta.done.m3 && vuelve, JSON.stringify({vacio, inv: inv.done, cuenta: cuenta.done, vuelve})];
}
""")
prueba("normalizar completa un store viejo o incompleto sin perder lo que trae")(r"""
() => {
  if (typeof normalizar !== 'function') return [false, 'no existe normalizar'];
  const s = normalizar({done: {m2: true}, robot: 'roto', vars: null, v: 3});
  const ok = s.done.m2 && ['robot', 'robotH', 'robotB', 'robotF', 'robotC', 'robot2'].every(k => Array.isArray(s[k]) && s[k].length === 2) && Array.isArray(s.vars);
  const n = normalizar(null);
  return [ok && n.v === 3 && Object.keys(n.done).length === 0, JSON.stringify(s).slice(0, 150)];
}
""")
prueba("sin servidor configurado no aparece nada de cuentas")(r"""
() => [typeof SERVIDOR === 'string' && (SERVIDOR !== '' || !!window.SERVIDOR_PRUEBA) ? !!document.getElementById('cuentaChip') : !document.querySelector('#cuentaChip:not(.oculto)'), 'SERVIDOR=' + (typeof SERVIDOR === 'string' ? JSON.stringify(SERVIDOR) : 'no existe')]
""")

# 8.º: mundo de NPC, modo aventura y nivel propio
prueba("NPC: el enemigo corre su propio programa y el robot puede apagarlo")(r"""
() => {
  cargar('n2');
  for (let f = 0; f < 200; f++) { frame++; update(); }
  const n = npcs[0], movio = NPS.walk > 3 && NPS.turns >= 1;
  players[0].x = n.x - 40; players[0].y = n.y; players[0].facing = 1; players[0].inv = 0; hit(players[0]);
  return [npcs.length === 1 && movio && n.off > 0, JSON.stringify({nps: NPS, off: n.off})];
}
""")
prueba("NPC: el evento «al golpear a un enemigo» corre el sonido y el efecto")(r"""
() => {
  cargar('n7');
  const p = players[0], e = enemies[0]; p.x = e.x - 40; p.y = e.y - 8; p.facing = 1; hit(p);
  for (let f = 0; f < 3; f++) { frame++; update(); }
  return [NPS.fxS > 0 && NPS.fxE > 0, JSON.stringify(NPS)];
}
""")
prueba("aventura: juega seguidas las misiones ganadas, con vidas y puntaje")(r"""
() => {
  GAME = 'robo'; store.done = {p1: true, p2: true, crea: true}; store.teacher = false;
  store.code.p1 = [[{id: uid(), x: 20, y: 20, blocks: [B('tecla', {key: 'ArrowRight'}), B('mover', {n: 5})].map(buildSpec)}], []];
  avStart(); closeModal(); avIniciar(avLista(1), 'dificil', false);
  const lista = AV.list.map(x => x.lv.id).join(','), usa = stacksOf(0).length;
  pressKey('ArrowRight'); for (let f = 0; f < 60; f++) { frame++; update(); } releaseKey('ArrowRight');
  const camino = players[0].x > 200; won = true; finishLevel('ok');   // (winLevel llama a finishLevel con setTimeout)
  const gano = !playing && AV.score >= 500; closeModal();
  avPlay(1); players[0].inv = 0; killPlayer(players[0], 'pinchos');
  const vidas = AV.lives; avEnd();
  return [lista === 'p1,p2' && usa === 1 && camino && gano && vidas === 2, JSON.stringify({lista, usa, gano, score: AV.score, vidas})];
}
""")
prueba("nivel propio: se dibuja, se guarda y la ficha escapa el texto")(r"""
() => {
  GAME = 'robo'; delete store.miNivel2; const L = GL(), i = L.findIndex(l => l.id === 'crea'); openLevel(L[i], i);
  edPieza = 'L'; edPoner(4, 10);
  const guardado = edDatos().map[10][4] === 'L' && grid[10][4] === 'L';
  const d = edDatos(); d.map = edVacio(20, 12); edGuardar(d); const sinInicio = !edValido();
  edPieza = '1'; edPoner(1, 9); edPieza = 'F'; edPoner(18, 9); edPieza = '1'; edPoner(3, 9);
  const unSoloInicio = edDatos().map.join('').split('1').length === 2 && edValido();
  store.ficha = {noSePudo: '<b>volar</b>'}; const html = fichaHTML();
  return [guardado && sinInicio && unSoloInicio && html.includes('&lt;b&gt;volar') && !html.includes('<b>volar'), JSON.stringify({guardado, sinInicio, unSoloInicio})];
}
""")
prueba("crear y retar: mundo, tamaño, jugadores, código para compartir y reto")(r"""
() => {
  const malo = []; GAME = 'robo'; delete store.miNivel2; delete store.miNivelOk;
  // el formato viejo (solo el mapa 20×12) se sigue leyendo
  store.miNivel = ED_EJEMPLO.slice(); if (edDatos().map.join('') !== ED_EJEMPLO.join('') || edDatos().m !== 'npc') malo.push('no leyó el nivel viejo');
  show('map'); renderMap(); const mundoMapa = MAPA.mundo; $('btnFreeMap').click();
  if (!level.editor || $('btnFreeMap').textContent.indexOf('Crear y retar') < 0) malo.push('el botón del mapa no abre el editor');
  edConfig({m: 'cueva'}); if (level.world !== 'cueva' || theme.kind !== 'cueva') malo.push('no cambió el mundo');
  if (MAPA.mundo !== mundoMapa) malo.push('cambió la isla del mapa');
  edConfig({t: 'largo'}); if (GW !== 60 || GH !== 12 || !edValido()) malo.push('largo: ' + GW + 'x' + GH);
  edConfig({j: 2}); if (players.length !== 2 || !edValido()) malo.push('no puso al jugador 2');
  edConfig({t: 'alto'}); if (GW !== 20 || GH !== 30 || WH <= H) malo.push('vertical: ' + GW + 'x' + GH);
  edPieza = '='; edPoner(6, 20); if (edDatos().map[20][6] !== '=') malo.push('no puso el resorte');
  // el código va y vuelve igual, en los 3 tamaños
  for (const t of ['corto', 'largo', 'alto']) { edConfig({t}); const c = retoCodigo(edDatos()), r = retoLeer(c);
    if (!r.d || JSON.stringify(r.d) !== JSON.stringify(edDatos())) malo.push('el código no vuelve igual en ' + t);
    if (!/^RM1-[0-9A-Z-]+$/.test(c)) malo.push('código raro: ' + c); }
  edConfig({t: 'corto'}); edConfig({j: 1}); const cod = retoCodigo(edDatos());
  // un código mal copiado, cortado o inventado no se abre
  const cambia = cod.slice(0, 10) + (cod[10] === 'A' ? 'B' : 'A') + cod.slice(11);
  for (const [n, x] of [['cambiado', cambia], ['cortado', cod.slice(0, 14)], ['basura', 'hola'], ['vacío', ''], ['largo', 'RM1-' + 'Z'.repeat(3000)]])
    if (!retoLeer(x).error) malo.push('abrió un código ' + n);
  if (!retoLeer(cod.toLowerCase().replace(/-/g, ' ')).d) malo.push('no acepta el código en minúsculas y con espacios');
  // sin inicio o con dos banderas no vale
  const d2 = JSON.parse(JSON.stringify(edDatos())); d2.map[9] = d2.map[9].replace('1', '.'); if (!retoLeer(retoCodigo(d2)).error) malo.push('aceptó un nivel sin inicio');
  // compartir: solo después de ganarlo
  retoCompartir(); if (!$('modalCard').textContent.includes('Primero')) malo.push('dejó compartir sin ganar'); closeModal();
  startGame(); won = true; finishLevel('ok'); closeModal(); stopGame();
  if (store.miNivelOk !== cod) malo.push('ganar no habilitó compartir');
  retoCompartir(); if (!$('retoCod') || $('retoCod').textContent !== cod) malo.push('no mostró el código'); closeModal();
  // el reto se juega con el robot del alumno y no cuenta como misión
  const antes = JSON.stringify(store.done); retoAbrir(retoLeer(cod).d);
  if (!level.reto || zone !== 'robot' || level.world !== 'cueva') malo.push('el reto no abrió bien: ' + [level.reto, zone, level.world]);
  startGame(); won = true; finishLevel('ok'); if (!$('modalCard').textContent.includes('Superaste')) malo.push('no felicitó el reto'); closeModal(); stopGame();
  if (JSON.stringify(store.done) !== antes) malo.push('el reto cambió el progreso');
  delete store.miNivel; return [!malo.length, malo.join(' | ') || 'ok'];
}
""")
prueba("crear y retar: piezas a la izquierda, solo el juego a la derecha, botón para programar")(r"""
() => {
  const malo = []; GAME = 'robo'; show('map'); renderMap(); $('btnFreeMap').click();
  const vis = el => !!el && getComputedStyle(el).display !== 'none' && el.offsetParent !== null;
  if (!$('level').classList.contains('ed-crear')) malo.push('no abrió en modo crear');
  if (!vis($('edCrear')) || vis($('mission')) || vis($('palette'))) malo.push('crear: piezas, meta o bloques mal');
  if (document.querySelectorAll('#edCrear .ed-pieza').length < 30) malo.push('faltan piezas en el panel');
  if (document.querySelectorAll('#edCrear .ed-pieza .ed-arte').length < 30) malo.push('faltan dibujos a crayón: ' + document.querySelectorAll('#edCrear .ed-arte').length);
  $('edProgramar').click();
  if (vis($('edCrear')) || !vis($('palette')) || !vis($('btnEdCrear'))) malo.push('programar: no se ve la hoja de bloques');
  if (edActivo()) malo.push('se pueden poner piezas mientras programa');
  $('btnEdCrear').click(); if (!edActivo()) malo.push('no volvió a crear');
  const L = GL(), i = L.findIndex(l => l.id === 'hb'); openLevel(L[i], i);
  if ($('level').classList.contains('ed-crear') || !$('btnEdCrear').hidden) malo.push('el modo crear quedó en otra misión');
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")
prueba("mi robot: una sola hoja, N1 y N2 vacíos, después del Nivel 2 se queda todo")(r"""
() => {
  const malo = []; GAME = 'robo'; const L = GL(), R = robotOf(), ir = id => { const i = L.findIndex(l => l.id === id); abrirNivel(L[i], i); };
  const pila = t => ({x: 0, y: 0, blocks: [{type: 'tecla', args: {key: 'ArrowUp'}}, {type: t, args: {}}]});
  R[0] = [pila('saltar'), pila('repetir')]; save(); ir('hc1');
  if (R[0].length !== 2) malo.push('el cooperativo de hielo borró teclas');
  if ($('zoneSeg').style.display !== 'none' || zone !== 'robot') malo.push('se ven las pestañas');
  // lo que quedó en «Este nivel» pasa a la hoja
  codeFor(L[L.findIndex(l => l.id === 'hc')])[0] = [pila('saltar')]; R[0] = [pila('saltar')]; save(); ir('hc');
  if (R[0].length !== 2 || codeFor(level)[0].length) malo.push('no pasó «Este nivel» a la hoja');
  // Pradera no guarda; N1 y N2 empiezan vacíos
  R[0] = [pila('saltar')]; ir('hb'); if (robotOf()[0].length) malo.push('N2 no empezó vacío');
  R[0] = [pila('saltar')]; ir('cb'); if (robotOf()[0].length) malo.push('N2 de la cueva no empezó vacío');
  R[0] = [pila('saltar'), pila('agachar')]; ir('cs1'); if (robotOf()[0].length !== 2) malo.push('el Solo de la cueva borró agachar');
  R[0] = [pila('saltar'), pila('agachar')]; ir('hc1'); if (robotOf()[0].length !== 2) malo.push('en hielo quitó lo de la cueva');
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")
prueba("estaciones: las indicaciones se pueden volver a leer (botón en la misión y clic en la estación)")(r"""
() => {
  const malo = []; GAME = 'robo'; store.teacher = false; delete store.done.p1; store.est = {}; const L = GL(), i = L.findIndex(l => l.id === 'p1'); abrirNivel(L[i], i); closeModal();
  if (document.querySelectorAll('[data-est]').length) malo.push('hay botones antes de llegar');
  startGame(); const s = EST.list.find(s => (level.stations[s.k].blocks || []).length); players[0].x = s.c * T; players[0].y = s.r * T; for (let k = 0; k < 3; k++) update();
  closeModal(); const bt = document.querySelector('[data-est]'); if (!bt) malo.push('no salió el botón'); else { bt.click(); if ($('modal').classList.contains('hidden')) malo.push('el botón no abrió'); closeModal(); }
  estSeguir(); for (let k = 0; k < 3; k++) update();
  const rc = canvas.getBoundingClientRect();
  canvas.dispatchEvent(new MouseEvent('click', {bubbles: true, clientX: (s.c * T + T / 2 - camX) / W * rc.width + rc.left, clientY: (s.r * T - camY) / H * rc.height + rc.top}));
  if ($('modal').classList.contains('hidden') || !EST.pausa) malo.push('clic en la estación no abrió o no pausó');
  closeModal(); estSeguir(); stopGame();
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")
prueba("crear tu nivel: el mapa siempre grande, nunca la hoja grande de programar")(r"""
async () => {
  const malo = []; GAME = 'robo'; const L = GL(); let i = L.findIndex(l => l.id === 'hb'); openLevel(L[i], i); hojaGrande(true);
  i = L.findIndex(l => l.editor); openLevel(L[i], i); closeModal(); edModo = 'crear'; edAplicarModo();
  if ($('level').classList.contains('hoja-grande')) malo.push('entró con la hoja grande');
  hojaGrande(true); if ($('level').classList.contains('hoja-grande')) malo.push('se puso la hoja grande creando');
  const pz = document.querySelector('.ed-pieza'); pz.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); document.dispatchEvent(new PointerEvent('pointerup', {bubbles: true}));
  await new Promise(r => setTimeout(r, 30));
  if ($('level').classList.contains('hoja-grande')) malo.push('clic en una pieza agrandó la hoja');
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")
prueba("cajones: se ordenan solos, se mueven, se renombran, se guardan por nivel y la hoja se agranda")(r"""
async () => {
  const malo = []; cargar('cs2'); stopGame(); delete store.cajones; const L = GL(), ir = id => { const i = L.findIndex(l => l.id === id); openLevel(L[i], i); };
  ir('cs2'); const D = store.cajones['cs2#0'];
  if (!D || D.c.length !== 3 || D.c.reduce((a, c) => a + c.ids.length, 0) !== curStacks().length) malo.push('no ordenó todas las teclas');
  const pegar = curStacks().find(st => tiposDe([st]).has('pegar'));
  if (!D.c[1].ids.includes(pegar.id)) malo.push('pegar no fue a Ataques');
  if (!document.querySelector('.stack.de-antes')) malo.push('falta «📦 de antes»');
  // arrastrar una tecla entera a Especiales: conserva su id y cambia de cajón
  hojaGrande(true);
  const el = wsInner.querySelector(`.stack[data-id="${pegar.id}"] .blk, .stack[data-id="${pegar.id}"] .hat`) || wsInner.querySelector(`.stack[data-id="${pegar.id}"] > *`);
  const r = el.getBoundingClientRect(), col = document.querySelectorAll('.caj-col')[0].getBoundingClientRect();
  const destino = [...document.querySelectorAll('.caj-col')].find(c => c.querySelector('.caj-n').textContent === '✨ Especiales').getBoundingClientRect();
  const ev = (t, x, y) => el.dispatchEvent(new PointerEvent(t, {bubbles: true, button: 0, clientX: x, clientY: y}));
  ev('pointerdown', r.left + 5, r.top + 5);
  window.dispatchEvent(new PointerEvent('pointermove', {clientX: r.left + 30, clientY: r.top + 30}));
  window.dispatchEvent(new PointerEvent('pointermove', {clientX: destino.left + 30, clientY: destino.bottom - 20}));
  window.dispatchEvent(new PointerEvent('pointerup', {clientX: destino.left + 30, clientY: destino.bottom - 20}));
  const D2 = store.cajones['cs2#0'], esp = D2.c.find(c => c.n === '✨ Especiales');
  if (!esp.ids.includes(pegar.id) || D2.c[1].ids.includes(pegar.id)) malo.push('no se movió a Especiales: ' + JSON.stringify(D2.c.map(c => c.ids.length)));
  if (!curStacks().some(st => st.id === pegar.id)) malo.push('la tecla movida cambió de id');
  // cambiar nombre y agregar cajón (el nombre se limpia)
  const pr = window.prompt; window.prompt = () => '<b>⚔️ Combate</b>'; document.querySelector('[data-ren="1"]').click();
  document.querySelector('.caj-mas').click(); window.prompt = pr;
  const D3 = store.cajones['cs2#0'];
  if (D3.c[1].n.includes('<') || !D3.c[1].n.includes('Combate') || D3.c.length !== 4) malo.push('nombre o cajón nuevo: ' + D3.c.map(c => c.n));
  if (document.querySelector('.caj-n b')) malo.push('el nombre se dibujó como HTML');
  // otro nivel tiene su propio orden; al volver, se mantiene el del primero
  ir('fs1'); if (store.cajones['fs1#0'].c.length !== 3) malo.push('el otro nivel no empezó con sus cajones');
  ir('cs2'); if (store.cajones['cs2#0'].c.length !== 4) malo.push('no se guardó el orden del nivel');
  // hoja grande: botón; clic en los bloques la agranda sola; clic en el juego o ▶ Jugar agranda el juego (pedido del profesor)
  hojaGrande(false); $('btnHojaGrande').click(); if (!$('level').classList.contains('hoja-grande')) malo.push('no se agrandó la hoja');
  stopGame(); hojaGrande(false);
  const ws = $('workspace'); ws.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); document.dispatchEvent(new PointerEvent('pointerup', {bubbles: true}));
  await new Promise(r => setTimeout(r, 30));
  if (!$('level').classList.contains('hoja-grande')) malo.push('clic en los bloques no agrandó la hoja');
  canvas.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true}));
  if ($('level').classList.contains('hoja-grande')) malo.push('clic en el juego no lo agrandó');
  hojaGrande(true); $('btnPlay').click(); await new Promise(r => setTimeout(r, 30));
  if ($('level').classList.contains('hoja-grande') || !$('mission').classList.contains('plegada')) malo.push('▶ Jugar no agrandó el juego ni plegó la misión');
  stopGame();
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")
prueba("dificultad: fácil, heavy y los mundos de aprender en normal")(r"""
() => {
  GAME = 'robo'; const L = GL(), i = L.findIndex(l => l.id === 'n2');
  openLevel(L[i], i); const practica = difClave(), sinSelector = !document.querySelector('#mission .dif-mision');
  const velSlime = d => { AV.on = true; AV.dif = d; return dif().vel; };
  const facil = velSlime('facil'), heavy = velSlime('heavy');
  // NPC: en heavy camina más rápido que en fácil
  const paso = d => { AV.on = true; AV.dif = d; cargar('n2'); playing = true; const n = npcs[0], x0 = n.x; for (let f = 0; f < 20; f++) { frame++; update(); } return Math.abs(n.x - x0); };
  const pf = paso('facil'), ph = paso('heavy'); AV.on = false;
  // un mundo nuevo con dificultad:true muestra el selector
  const W = GAMES.robo.worlds[L[i].world]; W.dificultad = true; store.difPractica = 'heavy';
  openLevel(L[i], i); const conSelector = !!document.querySelector('#mission .dif-mision'), clave = difClave(); delete W.dificultad;
  return [practica === 'normal' && sinSelector && facil < 1 && heavy > 1 && ph > pf && conSelector && clave === 'heavy',
    JSON.stringify({practica, sinSelector, facil, heavy, pf, ph, conSelector, clave})];
}
""")
prueba("aventura heavy: 1 vida y si pierdes vuelves a la primera misión")(r"""
() => {
  GAME = 'robo'; store.done = {p1: true, p2: true, ca: true}; store.teacher = false;
  avIniciar(avLista(1), 'heavy', false); const vidas0 = AV.lives;
  AV.score = 900; avPlay(2); players[0].inv = 0; killPlayer(players[0], 'pinchos');
  const msg = $('modal').textContent.includes('primera misión');
  const btn = [...document.querySelectorAll('#modal button')].find(b => b.textContent.includes('Empezar de nuevo')); btn && btn.click();
  const ok = vidas0 === 1 && msg && AV.k === 0 && AV.score === 0 && AV.lives === 1; avEnd();
  return [ok, JSON.stringify({vidas0, msg, k: AV.k, score: AV.score, lives: AV.lives})];
}
""")
prueba("una misión con vidas: no guarda récord y vuelve a la práctica")(r"""
() => {
  GAME = 'robo'; store.avBest = 0; const L = GL(), i = L.findIndex(l => l.id === 'p2'); openLevel(L[i], i);
  const visible = $('btnAvSolo').style.display !== 'none';
  avSolo(); const b = [...document.querySelectorAll('#modal button')].find(b => b.textContent.includes('Jugar')); b.click();
  const solo = AV.on && AV.solo && AV.list.length === 1 && AV.lives === 3;
  AV.score = 5000; avSalir();
  return [visible && solo && !AV.on && !store.avBest && level.id === 'p2', JSON.stringify({visible, solo, best: store.avBest, lv: level.id})];
}
""")
prueba("arte: cada misión de un mundo usa otro fondo, hay adornos y el taller tiene su arte")(r"""
() => {
  GAME = 'robo'; const L = GL(), abrir = id => { const i = L.findIndex(l => l.id === id); openLevel(L[i], i); return [bgNombre('far'), decoLista().length]; };
  const [a] = abrir('p1'), [b] = abrir('p2'), [c, decos] = abrir('pc1'), [t] = abrir('n1');
  const fx = (fxSpr('fx_spark', 10, 10), fxs.length);
  return [a === 'bg_meadow_far' && b === 'bg_meadow_far_2' && c === 'bg_meadow_far_3' && decos > 0 && t.startsWith('bg_workshop_far') && artW() === 'workshop' && fx === 1,
    JSON.stringify({a, b, c, decos, t, fx})];
}
""")
prueba("nivel largo: la estación pausa, abre el bloque nuevo y queda como punto de control")(r"""
() => {
  GAME = 'robo'; store.done = {}; store.est = {}; store.teacher = false; EST.auto = false;
  const L = GL(), i = L.findIndex(l => l.id === 'p1'); openLevel(L[i], i);
  const antes = level.blocks.includes('saltar');
  store.code.p1 = [[{id: uid(), x: 20, y: 20, blocks: [B('tecla', {key: 'ArrowRight'}), B('mover', {n: 5})].map(buildSpec)}], []];
  startGame(); pressKey('ArrowRight'); for (let f = 0; f < 200 && !EST.pausa; f++) { frame++; update(); }
  const pausa = EST.pausa, ahora = level.blocks.includes('saltar'), xa = players[0].x; closeModal();
  for (let f = 0; f < 30; f++) { frame++; update(); }
  const quieto = players[0].x === xa; $('btnPlay').click(); releaseKey('ArrowRight');
  players[0].inv = 0; killPlayer(players[0], 'pinchos'); const cp = Math.abs(players[0].x - xa) < T * 2;
  stopGame(); const reinicia = Math.abs(players[0].x - xa) < T * 2;
  return [!antes && pausa && ahora && quieto && !EST.pausa && cp && reinicia && store.est.p1 === 1, JSON.stringify({antes, pausa, ahora, quieto, cp, reinicia, est: store.est})];
}
""")
prueba("puerta parlante: se abre cuando el robot dice algo cerca")(r"""
() => {
  GAME = 'robo'; store.teacher = true; const L = GL(), i = L.findIndex(l => l.id === 'p1'); openLevel(L[i], i); startGame();
  const q = EST.q[0], p = players[0]; p.x = (q.c - 2) * T; p.y = q.r * T + T - 34;
  frame++; update(); const cerrada = grid[q.r][q.c] === 'Q';
  p.bubble = '¡Ábrete!'; p.bubbleT = 60; frame++; update(); store.teacher = false;
  return [cerrada && grid[q.r][q.c] === '.', JSON.stringify({cerrada, ahora: grid[q.r][q.c]})];
}
""")
prueba("progreso viejo de la Pradera (m1…m8) pasa a los niveles nuevos")(r"""
() => {
  const a = normalizar({v: 3, done: {m4: true}}), b = normalizar({v: 3, done: {m8: true, b1: true}});
  return [a.done.p1 && !a.done.p2 && b.done.p1 && b.done.p2 && b.done.pc, JSON.stringify({a: a.done, b: b.done})];
}
""")
prueba("progreso viejo de Cueva, Hielo y Fábrica pasa a los niveles nuevos")(r"""
() => {
  const a = normalizar({v: 3, done: {c2: true, h1: true}}), b = normalizar({v: 3, done: {c5: true, b3: true, f2: true}});
  const ok = a.done.ca && !a.done.cb && a.done.ha && !a.done.hb && b.done.ca && b.done.cb && b.done.cc && b.done.ha && b.done.hb && b.done.hc && b.done.fa && !b.done.fb;
  return [ok, JSON.stringify({a: a.done, b: b.done})];
}
""")
prueba("zonas: la roca rueda en su tramo y se rompe al final; la oscuridad y el láser fijo cambian por tramo")(r"""
() => {
  cargar('ca'); const p = players[0]; p.inv = 999;
  p.x = 40 * T; zonaUpdate(); const oscuroIni = level.dark === true && !level.lamp;
  p.x = p.sx = 109 * T; p.y = p.sy = 9 * T + 5; for (let f = 0; f < 3; f++) { frame++; update(); }
  const rueda = !!chaser && chaser.zona && !level.dark;
  p.x = 137 * T; for (let f = 0; f < 3; f++) { frame++; update(); }
  const rota = !chaser;
  cargar('fa'); const q = players[0]; q.x = 99 * T; zonaUpdate(); const laser = level.laserAlways; q.x = 139 * T; zonaUpdate();
  const ok = oscuroIni && rueda && rota && laser && !level.laserAlways; playing = false;
  return [ok, JSON.stringify({oscuroIni, rueda, rota, laser, despues: level.laserAlways})];
}
""")
prueba("zona sin teclas (Fábrica): los «al presionar tecla» se apagan y el bucle del juego con «si ¿tecla?» sí mueve")(r"""
() => {
  cargar('fa'); const p = players[0]; p.inv = 999; p.x = p.sx = 145 * T; p.y = p.sy = 9 * T + 5;
  for (let f = 0; f < 5; f++) { frame++; update(); }
  const apagado = hatOff(buildSpec(B('tecla', {key: 'ArrowRight'})));
  let x0 = p.x; pressKey('ArrowRight'); for (let f = 0; f < 20; f++) { frame++; update(); } releaseKey('ArrowRight');
  const conFlecha = p.x - x0; x0 = p.x;
  pressKey('KeyM'); for (let f = 0; f < 20; f++) { frame++; update(); } releaseKey('KeyM');
  const conBucle = p.x - x0; playing = false;
  return [apagado && Math.abs(conFlecha) < 15 && conBucle > 25, JSON.stringify({apagado, conFlecha, conBucle})];
}
""")
prueba("tormenta del Hielo: ninguna tecla arranca algo nuevo, pero el «por siempre» que ya corría sigue")(r"""
() => {
  cargar('ha'); const p = players[0]; p.inv = 999; p.x = p.sx = 124 * T; p.y = p.sy = 9 * T + 5;
  for (let f = 0; f < 5; f++) { frame++; update(); }
  let x0 = p.x; pressKey('ArrowRight'); for (let f = 0; f < 20; f++) { frame++; update(); } releaseKey('ArrowRight');
  const conFlecha = p.x - x0;
  pressKey('KeyG'); frame++; update(); releaseKey('KeyG'); for (let f = 0; f < 60; f++) { frame++; update(); }
  const gDentro = p.x - x0 - conFlecha; stopGame();
  cargar('ha'); const q = players[0]; q.inv = 999; q.x = q.sx = 116 * T; q.y = q.sy = 9 * T + 5;
  for (let f = 0; f < 5; f++) { frame++; update(); }
  pressKey('KeyG'); frame++; update(); releaseKey('KeyG');
  for (let f = 0; f < 240 && !won; f++) { frame++; update(); }
  const col = (q.x + q.w / 2) / T; playing = false;
  return [Math.abs(conFlecha) < 15 && Math.abs(gDentro) < 15 && col > 128, JSON.stringify({conFlecha, gDentro, col})];
}
""")
prueba("batería de la linterna (Cueva): prendida se gasta, se apaga sola y apagada se recarga")(r"""
() => {
  cargar('ca'); const p = players[0]; p.inv = 999; frame++; update();
  const max = level.bateria; p.lamp = true;
  for (let f = 0; f < max + 5; f++) { frame++; update(); }
  const seApago = !p.lamp && p.bat <= 10;
  for (let f = 0; f < 100; f++) { frame++; update(); }
  const recarga = p.bat >= 95; playing = false;
  return [max > 0 && seApago && recarga, JSON.stringify({max, seApago, bat: p.bat})];
}
""")
prueba("estación de idea (correr): pausa sin bloque nuevo y la caja sirve de escalón")(r"""
() => {
  GAME = 'robo'; store.done = {}; store.est = {ca: 4}; store.teacher = false; EST.auto = false;
  const L = GL(), i = L.findIndex(l => l.id === 'ca'); openLevel(L[i], i);
  store.code.ca = [[], []]; const R = robotOf(); R[0] = [{id: uid(), x: 20, y: 20, blocks: [B('tecla', {key: 'ArrowRight'}), B('mover', {n: 5})].map(buildSpec)}];
  startGame(); const p = players[0]; p.inv = 999; p.x = p.sx = 104 * T; p.y = p.sy = 9 * T + 5;
  pressKey('ArrowRight'); for (let f = 0; f < 80 && !EST.pausa; f++) { frame++; update(); } releaseKey('ArrowRight');
  const pausa = EST.pausa && EST.nuevos.length === 0 && $('modal').textContent.includes('Idea nueva'); closeModal(); estSeguir(); stopGame();
  cargar('pc'); const q = players[0], caja = items.find(t => t.type === 'box'); q.inv = 999;
  q.x = caja.x + 3; q.y = caja.y - q.h - 30; q.vy = 0; for (let f = 0; f < 30; f++) { frame++; update(); }
  const escalon = q.onGround && Math.abs(q.y + q.h - caja.y) < 2; playing = false;
  return [pausa && escalon, JSON.stringify({pausa, escalon, y: q.y + q.h, caja: caja.y})];
}
""")

prueba("Nivel 1 y Nivel 2 de un mundo: al abrirlos desde el mapa el robot empieza vacío")(r"""
() => {
  GAME = 'robo'; store.teacher = false; store.done = {}; store.est = {}; const R = robotOf();
  R[0] = [{id: uid(), x: 20, y: 20, blocks: [B('tecla', {key: 'ArrowRight'}), B('mover', {n: 5})].map(buildSpec)}];
  const L = GL(); let i = L.findIndex(l => l.id === 'cb'); abrirNivel(L[i], i); const conserva = robotOf()[0].length === 0;   // el Nivel 2 también borra
  i = L.findIndex(l => l.id === 'ca'); abrirNivel(L[i], i); const vacio = robotOf()[0].length === 0;
  const pal = level.blocks; const repaso = !pal.includes('saltar') && pal.includes('mover') && level.stations[0].blocks.includes('saltar');
  return [conserva && vacio && repaso, JSON.stringify({conserva, vacio, repaso})];
}
""")
prueba("arte del encargo 3: estaciones, rejas de color, roca y jefe del Taller")(r"""
() => {
  const faltan = ['station_block','station_idea','checkpoint_on','talk_door','boulder','gate_red','gate_blue','gate_green','button_blue_up','sign_magnet','icon_coop','boss_bigbot_idle'].filter(n => !ASSETS[n]);
  const b5 = LEVELS.find(l => l.id === 'b5');
  cargar('b5'); const jefe = boss && boss.kind === 'bigbot' && bossSprite(boss).startsWith('boss_bigbot_'); playing = false;
  return [!faltan.length && b5 && jefe && GATENOM.B === 'blue', JSON.stringify({faltan, jefe})];
}
""")

# Desafíos «desde cero» (diciembre 2026): sin saltar/planear, con subir y bajar, programa propio
prueba("desafíos: programa propio con subir/bajar, sin saltar; Mi robot no se toca; subir tiene tope")(r"""
() => {
  GAME = 'robo'; const L = GL(), malo = [];
  const q = {dpr:['saltar'], dcu:['saltar'], dhi:['saltar','dsalto'], dfa:['saltar','dsalto','planear']};
  for (const [id, fuera] of Object.entries(q)) {
    const lv = L.find(l => l.id === id);
    if (!lv.propio || usesRobot(lv)) malo.push(id + ' debía tener programa propio');
    for (const b of fuera) if (lv.blocks.includes(b)) malo.push(id + ' no debía tener ' + b);
    if (!lv.blocks.includes('subir') || !lv.blocks.includes('bajar')) malo.push(id + ' sin subir/bajar');
  }
  if (L.filter(l => !l.desafio && !l.trepar && !l.soloAscensor).some(l => l.blocks.includes('subir'))) malo.push('subir se coló en otro nivel');   // fs1: «subir» solo mueve ascensores   // en el Desierto se trepa con «subir»
  // Mi robot sigue igual al abrir un Desafío
  const i = L.findIndex(l => l.id === 'dpr'); store.robot[0] = [{id: uid(), x: 20, y: 20, blocks: [buildSpec(['tecla', {key:'ArrowUp'}]), buildSpec(['saltar', {n:12}])]}];
  openLevel(L[i], i); closeModal();
  if (store.robot[0].length !== 1 || zone !== 'nivel') malo.push('el Desafío tocó Mi robot o no abrió «Este nivel»');
  // subir: recto, como mucho SUBE.max por subida y 1 subida en el aire
  startGame(); const p = players[0]; p.x = 1 * T + 7; for (let f = 0; f < 30; f++) { frame++; update(); }   // columna 1: 5 bloques libres hacia arriba
  const y0 = p.y; for (let f = 0; f < 40; f++) { lt++; p.dy = 0; subirRobot(p, 8); moveY(p, p.dy); }
  if (Math.round(y0 - p.y) !== SUBE.max) malo.push('subió ' + Math.round(y0 - p.y) + ' en vez de ' + SUBE.max);
  lt += 3; const y1 = p.y; p.dy = 0; subirRobot(p, 8); if (p.dy !== 0 || p.y !== y1) malo.push('una segunda subida en el aire no debía funcionar');
  playing = false; store.robot[0] = [];
  return [!malo.length, malo.join(' | ')];
}
""")

prueba("desafío del Hielo: ↑ corre una vez por pulsación; el salto se arma con repetir")(r"""
() => {
  const alto = (sol) => { cargar('dhi', 'robo', sol); const p = players[0]; for (let f = 0; f < 20; f++) { frame++; update(); }
    const y0 = p.y; let min = p.y; pressKey('ArrowUp'); for (let f = 0; f < 30; f++) { frame++; update(); min = Math.min(min, p.y); } releaseKey('ArrowUp'); playing = false; return Math.round(y0 - min); };
  const sinBucle = alto('cheat'), conBucle = alto('sol');
  return [sinBucle < 30 && conBucle > 120, JSON.stringify({sinBucle, conBucle})];
}
""")

prueba("Neón: la puerta que pregunta se abre solo con la cuenta correcta y el monitor muestra la variable")(r"""
() => {
  cargar('na'); const p = players[0]; p.energia = 100; frame++; update();
  const k = level.map[9].indexOf('&') >= 0 ? 0 : 0;
  PW.lanzados = 3; runVars.orbes = 3;
  const puerta = []; for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) if (grid[r][c] === '&') puerta.push([c, r]);
  const [c0] = puerta[0]; p.x = (c0 - 1) * T + 4; p.y = 9 * T + 6;
  p.bubble = '2'; p.bubbleT = 60; frame++; update(); const malo = !PW.abiertoC;
  p.bubble = '3'; p.bubbleT = 60; frame++; update(); const bueno = PW.abiertoC;
  store.code.na = [[{id: uid(), x: 20, y: 20, blocks: [B('tecla', {key: 'KeyC'}), B('decir', {t: ''}, null, null, null, {t: B('v_get', {v: 'orbes'})})].map(buildSpec)}], [], []];
  const vars = pwVarsUsadas(); playing = false;
  return [puerta.length > 0 && malo && bueno && vars.includes('orbes'), JSON.stringify({n: puerta.length, malo, bueno, vars})];
}
""")

# arte ilustrado del paquete 2 (28-arte-ilus.js): imágenes incrustadas y piezas de piso
prueba("arte ilustrado: robots, slime, Rey Slime, objetos y pisos de los 5 mundos")(r"""
() => {
  const malo = [];
  const falta = ['pj_robot1_idle','pj_robot1_caminar','pj_robot1_saltar','pj_robot1_victoria',
    'ene_slime_idle','ene_slime_saltar','ene_slime_deslizar','jefe_slime_rey','obj_estrella','obj_meta','obj_checkpoint']
    .concat(...['pradera','cueva','hielo','fabrica','taller'].map(m => ['izq','centro','der','relleno'].map(p => `plat_${m}_${p}`)))
    .filter(n => !ILUS[n] || !ILUS[n].startsWith('data:image/webp;base64,'));
  if (falta.length) malo.push('faltan: ' + falta.join(', '));
  for (const m of Object.values(FONDO_DE)) if (!PLAT.SUP[m]) malo.push('sin altura de piso: ' + m);
  const ps = (q, o) => posesIlus(q, Object.assign({walkT: 0}, o));
  if (ps('happy')[0] !== 'victoria' || ps('fall')[0] !== 'caer' || ps('crouch')[0] !== 'agachado' || ps('glide')[0] !== 'planear') malo.push('poses mal');
  if (ps('walk_1')[0] !== 'caminar' || ps('walk_1', {walkT: 7})[0] !== 'caminar2' || ps('idle_1', {lamp: true})[0] !== 'linterna') malo.push('caminar o linterna mal');
  if (ps('fall')[1] !== 'saltar') malo.push('sin pose nueva debía usar la del paquete 2');
  return [!malo.length, malo.join(' | ')];
}
""")

# paquete 3 (28-arte-ilus.js): poses, jefes, NPC, peligros, efectos, adornos, accesorios, portada y victoria
prueba("arte paquete 3: cada SVG con acuarela la usa (objetos incluidos), y los 30 accesorios tienen dibujo")(r"""
() => {
  const malo = [];
  const poses = ['caminar2','caer','agachado','escudo','planear','doble_salto','embestida','empujar','cargar','linterna','mareado'];
  for (const k of ['pj_robot1']) for (const q of poses) if (!ILUS[k + '_' + q]) malo.push('falta ' + k + '_' + q);
  for (const n of ['portada_robo','victoria']) if (!ILUS[n]) malo.push('falta ' + n);
  const svg = Object.keys(SUST_ILUS).concat(['boss_bat_idle','boss_yeti_attack','boss_mecha_dizzy','boss_bigbot_idle','deco_meadow_1','deco_workshop_6','box','door_tall','talk_door','gate_red','trapdoor_blue','button_green_down','station_idea','sign_magnet','heart_empty','boulder']);
  for (const n of svg) if (!ILUS[nombreIlus(n)]) malo.push(n + ' → ' + nombreIlus(n) + ' no existe');
  if (nombreIlus('boss_bat_attack') !== 'jefe_murcielago_ataque' || nombreIlus('deco_ice_3') !== 'ado_hielo_3' || nombreIlus('trapdoor_open') !== null) malo.push('nombres mal');
  for (const a of ACCESORIOS) { if (!ILUS['acc_' + a.id]) malo.push('accesorio sin dibujo: ' + a.id); if (!LUGARES.includes(a.lugar)) malo.push('lugar mal: ' + a.id); }
  if (ACCESORIOS.length !== 30) malo.push('debían ser 30 accesorios: ' + ACCESORIOS.length);
  for (const q of ['idle'].concat(poses)) if (!ACC_POSE[q] || ACC_POSE[q].length !== 4) malo.push('sin ancla: ' + q);
  // el jugador 2 es el mismo robot pintado de verde menta
  if (colorJugador(1).id !== 'menta') malo.push('el jugador 2 debía ir en verde menta');
  if (imgIlus('pj_robot1_idle') && robotIlusColor(0, 'idle', 'menta') === imgIlus('pj_robot1_idle')) malo.push('el jugador 2 debía ser el robot 1 pintado de menta');
  // uno nuevo cada 2 misiones
  store.teacher = false; store.done = {p1: true, p2: true}; store.look = {color: 'azul', acc: {cabeza: 'sombrero_paja', cara: 'lentes_estrella', espalda: 'capa'}};
  const L = look();
  if (L.acc.cabeza !== 'sombrero_paja' || L.acc.cara || L.acc.espalda) malo.push('premios por misiones mal: ' + JSON.stringify(L.acc));
  if (accesoriosPuestosIlus('delante').join() !== 'acc_sombrero_paja' || accesoriosPuestosIlus('atras').length) malo.push('accesorios en acuarela mal');
  store.done = {}; store.look = {};
  return [!malo.length, malo.join(' | ')];
}
""")

# Cooperativos con mecánicas nuevas (diciembre 2026): apilarse, dos botones, botón con reloj, poner bloque y lanzar
prueba("cooperativos: apilarse, dos botones a la vez, botón con reloj, poner bloques (máximo) y lanzar la llave")(r"""
() => {
  const malo = []; const pie = q => q.y + q.h;
  const enCol = (q, c) => { q.x = c * T + T / 2 - q.w / 2; q.vx = 0; q.vy = 0; };
  // apilar (pc): el 2 cae sobre la cabeza del 1
  cargar('pc'); let [a, b] = players; enCol(a, 4); enCol(b, 4); b.y = a.y - 90;
  for (let f = 0; f < 40; f++) update();
  if (Math.abs(pie(b) - a.y) > 2) malo.push('no se apila: ' + pie(b) + ' vs ' + a.y);
  // ambos (pc3): un botón no basta, los dos sí
  cargar('pc3'); [a, b] = players; enCol(a, 3); enCol(b, 6); for (let f = 0; f < 5; f++) update();
  if (gateOpen.A) malo.push('con un botón ya abre');
  enCol(b, 16); for (let f = 0; f < 5; f++) update();
  if (!gateOpen.A) malo.push('con los dos botones no abre');
  // tiempo (hc): se queda abierta un rato después de soltar el botón
  cargar('hc'); [a, b] = players; enCol(a, 3); for (let f = 0; f < 5; f++) update();
  enCol(a, 1); for (let f = 0; f < 60; f++) update();
  if (!gateOpen.B) malo.push('el reloj no la deja abierta');
  for (let f = 0; f < 200; f++) update();
  if (gateOpen.B) malo.push('no se cierra al acabar el tiempo');
  // poner (fc): solo 3 bloques
  cargar('fc'); [a] = players; enCol(a, 5); a.facing = 1;   // botón de acción que decide: con hueco delante, pone bloque
  for (let k = 0; k < 5; k++) { pressKey('Space'); for (let f = 0; f < 3; f++) update(); releaseKey('Space'); for (let f = 0; f < 20; f++) update(); enCol(a, 5 + Math.min(k + 1, 2)); }
  const P = grid.flat().filter(c => c === 'P').length;
  if (P !== 3 || COOP.puestos !== 3) malo.push('bloques puestos: ' + P);
  // lanzar (hc3): la llave sale volando hacia delante
  cargar('hc3'); [a] = players; enCol(a, 3); a.facing = 1; for (let f = 0; f < 3; f++) update();
  pressKey('Space'); update(); update(); releaseKey('Space'); for (let f = 0; f < 20; f++) update();
  if (!a.held || a.held.type !== 'key') malo.push('no cogió la llave');
  else { const k = a.held; pressKey('KeyM'); update(); update(); releaseKey('KeyM'); for (let f = 0; f < 15; f++) update();
    if (k.heldBy || k.x < a.x + 3 * T) malo.push('la llave no voló: x=' + (k.x / T).toFixed(1)); }
  playing = false;
  return [!malo.length, malo.join(' | ')];
}
""")

# Desierto (29-islas.js): sensor «¿toco pared?», trepar sin límite y arena movediza
prueba("fábrica: mando con pocos botones, ¿hueco delante?, ¿peligro delante? encima del láser y ascensor que solo se mueve con «subir»")(r"""
() => {
  const malo = [];
  cargar('fc1'); const p = players[0];
  const tE = {type: 'tecla', args: {key: 'KeyE'}}, tR = {type: 'tecla', args: {key: 'ArrowRight'}}, tD = {type: 'tecla', args: {key: 'KeyD'}};
  if (!hatOff(tE, 0) || hatOff(tR, 0)) malo.push('mando del jugador 1');
  if (hatOff(tD, 1) || !hatOff(tR, 1)) malo.push('mando del jugador 2');
  pressKey('KeyE'); if (cond(p, {type: 'stecla', args: {key: 'KeyE'}})) malo.push('¿tecla E? dice que sí fuera del mando'); releaseKey('KeyE');
  if (!mandoHtml().includes('<kbd>')) malo.push('la misión no muestra el mando');
  // ¿peligro delante? sigue en sí mientras el láser está encima del robot
  const L0 = lasers[0]; p.x = L0.x - p.w / 2; p.facing = 1; p.y = 400 - p.h - 0.01;
  if (!cond(p, {type: 'speligro'})) malo.push('peligro encima no cuenta');
  p.x = L0.x + 60; if (cond(p, {type: 'speligro'})) malo.push('peligro detrás cuenta');
  playing = false;
  // ¿hueco delante? en la orilla de la lava (fc)
  cargar('fc'); const a = players[0]; a.facing = 1; a.x = 5 * T + T / 2 - a.w / 2; a.y = 400 - a.h - 0.01;
  if (!cond(a, {type: 'shueco'})) malo.push('no ve el hueco');
  a.x = 2 * T; if (cond(a, {type: 'shueco'})) malo.push('ve hueco en suelo firme');
  playing = false;
  // fs1: «subir» fuera del ascensor no hace nada
  cargar('fs1'); const r = players[0]; for (let f = 0; f < 10; f++) update(); const y0 = r.y;
  subirRobot(r, 8); r.dy && (r.y += r.dy); if (r.dy) malo.push('subir funciona fuera del ascensor');
  playing = false;
  return [malo.length === 0, malo.join(' · ')];
}
""")
prueba("jefe Mecha X: un robot de prueba gana con el escudo automático; con escudo siempre o sin escudo, no")(r"""
() => {
  const lvB = GL().find(l => l.id === 'b4'), sol0 = lvB.sol, base = sol0[0].filter(st => st[0][0] !== 'inicio');
  const jugar = (sol) => {
    lvB.sol = sol; cargar('b4'); lvB.sol = sol0;
    const keys = new Set(), set = (w) => { for (const k of [...keys]) if (!w.includes(k)) { releaseKey(k); keys.delete(k); } for (const k of w) if (!keys.has(k)) { pressKey(k); keys.add(k); } };
    let f = 0;
    for (; f < 60 * 240 && !won; f++) { const p = players[0], B = boss, pc = p.x + p.w / 2, bc = B.x + B.w / 2, w = [];
      const bomba = warns.find(x => x.kind === 'bomb' && Math.abs(x.x - pc) < 60);
      if (B.state === 'open') { if (bc - pc > 50) w.push('ArrowRight'); else if (f % 6 < 2) w.push('KeyX'); }
      else if (bomba) w.push(bomba.x > pc ? 'ArrowLeft' : 'ArrowRight');
      else if (pc > 6 * T) w.push('ArrowLeft');
      set(w); frame++; update(); }
    set([]); const g = won; playing = false; won = false; return g;
  };
  const conSi = jugar(sol0), siempre = jugar([[...base, [['inicio', {}], ['siempre', {}, [['escudo', {}]]]]]]), nada = jugar([base]);
  return [conSi && !siempre && !nada, `con si=${conSi} escudo siempre=${siempre} sin escudo=${nada}`];
}
""")
prueba("jefe Escarabajo (fase 5): sin ↑ en el mando, gana con el trepar automático; con el trepar de tecla, no (cada vez que lo apaga, se repara)")(r"""
() => {
  const lv = GL().find(l => l.id === 'b6');
  const jugar = (cual) => {
    cargar('b6','robo',cual); let muertes=0; const kp=killPlayer; killPlayer=(p,c)=>{muertes++; kp(p,c);};
    const keys = new Set(), set = (w) => { for (const k of [...keys]) if (!w.includes(k)) { releaseKey(k); keys.delete(k); } for (const k of w) if (!keys.has(k)) { pressKey(k); keys.add(k); } };
    let f = 0, golpes=0;
    for (; f < 60 * 180 && !won; f++) { const p = players[0], B = boss, pc = p.x + p.w / 2, bc = B.x + B.w / 2, w = [];
      const pil = bc > 10*T ? 3 : 16;   // pilar lejos del jefe... el del lado contrario
      if (B.state === 'dizzy') { const d=bc-pc; if (Math.abs(d) > 60) w.push(d>0?'ArrowRight':'ArrowLeft'); else { if(p.facing!==Math.sign(d)) w.push(d>0?'ArrowRight':'ArrowLeft'); if (f % 6 < 2) w.push('KeyX'); } }
      else { const tx = (pil + (pil===3? 0.5:0.5)) * T, d = tx - pc; if (Math.abs(d) > 6 || B.state==='prep'||B.state==='roll') w.push(d>0?'ArrowRight':'ArrowLeft'); }
      set(w); frame++; update(); }
    set([]); killPlayer=kp; const g = won, hp=boss.hp; playing = false; won = false; return {g,f,muertes,hp};
  };
  const a = jugar('sol'), b = jugar('cheat');
  return [a.g && !b.g, `automático: gana=${a.g} apagado ${a.muertes} veces · con tecla: gana=${b.g} energía del jefe ${b.hp}`];
}
""")
prueba("jefe Arcade (fase 5): sin la tecla C, gana con «si número A > 0 → decir A + B»; si habla siempre, el ruido lo repara")(r"""
() => {
  const jugar = (cual) => {
    cargar('nj','robo',cual); let muertes=0, cura=0; const kp=killPlayer; killPlayer=(p,c)=>{muertes++; kp(p,c);};
    const keys = new Set(), set = (w) => { for (const k of [...keys]) if (!w.includes(k)) { releaseKey(k); keys.delete(k); } for (const k of w) if (!keys.has(k)) { pressKey(k); keys.add(k); } };
    let f = 0, hp0=boss.hp;
    for (; f < 60 * 180 && !won; f++) { const p = players[0], B = boss, pc = p.x + p.w / 2, bc = B.x + B.w / 2, w = [];
      const d = bc - pc, s = Math.sign(d)||1;
      const tiro = shots.find(x => x.kind==='orb' && Math.sign(pc - x.x)===Math.sign(x.vx) && Math.abs(x.x-pc) < 90);
      if (B.state === 'dizzy') { if (Math.abs(d) > 55) w.push(d>0?'ArrowRight':'ArrowLeft'); else { if(p.facing!==s) w.push(d>0?'ArrowRight':'ArrowLeft'); else if (f % 6 < 2) w.push('KeyX'); } }
      else if (tiro) w.push(tiro.y < B.y+B.h-20 ? 'ArrowDown' : 'ArrowUp');
      else if (Math.abs(d) < 160) w.push(d>0 ? 'ArrowLeft':'ArrowRight');
      if (B.hp > hp0) cura++; hp0 = B.hp;
      set(w); frame++; update(); }
    set([]); killPlayer=kp; const g = won, hp=boss.hp; playing = false; won = false; return {g,f,muertes,hp,cura};
  };
  const a = jugar('sol'), b = jugar('cheat');
  return [a.g && !b.g, `con si: gana=${a.g} · habla siempre: gana=${b.g} energía ${b.hp}`];
}
""")
prueba("jefe Nube Tormenta (fase 5): el trueno congela las teclas; gana con «por siempre: si ¿la nube descansa? → viajar y pegar»")(r"""
() => {
  const jugar = (cual) => {
    cargar('kj','robo',cual); let muertes=0; const kp=killPlayer; killPlayer=(p,c)=>{muertes++; kp(p,c);};
    const keys = new Set(), set = (w) => { for (const k of [...keys]) if (!w.includes(k)) { releaseKey(k); keys.delete(k); } for (const k of w) if (!keys.has(k)) { pressKey(k); keys.add(k); } };
    let f = 0, poner = 0, viajes=0;
    for (; f < 60 * 180 && !won; f++) { const p = players[0], B = boss, pc = p.x + p.w / 2, w = [];
      const arriba = p.y < 5 * T;
      if (!p.portal && B.state !== 'descansa' && B.state !== 'baja' && !poner) { p.x = 310; p.y = 3*T - p.h; p.vy = 0; p.facing = 1; poner = 12; }
      if (poner) { poner--; if (poner > 4 && poner < 10) w.push('KeyV'); if (poner === 0 && p.portal) { p.x = 3*T; p.y = 9*T; p.vy = 0; } }
      else if (arriba && B.state !== 'descansa') { w.push('ArrowLeft'); }
      else { const r = warns.find(x => x.kind === 'rock' && Math.abs(x.x - pc) < 60); if (r) w.push(r.x > pc ? 'ArrowLeft' : 'ArrowRight'); }
      set(w); frame++; update(); }
    set([]); killPlayer=kp; const g = won, hp=boss.hp; playing = false; won = false; return {g,f,muertes,hp};
  };
  const a = jugar('sol'), b = jugar('cheat');
  return [a.g && !b.g, `automático: gana=${a.g} · solo teclas: gana=${b.g} energía ${b.hp}`];
}
""")
prueba("apagón (fase 5): en la zona se corta el programa que arrancó una tecla y sigue el de ▶; el ascensor de ns3 no obedece teclas")(r"""
() => {
  const malo = [];
  cargar('ds3'); const p = players[0]; update();
  const deTecla = {p, st: {id: 'x', blocks: [{type: 'tecla', args: {key: 'KeyQ'}}]}, gen: (function*(){ while (true) yield; })()};
  threads.push(deTecla); p.x = 5 * T + T / 2 - p.w / 2; p.y = 17 * T - p.h; p.vy = 0; update(); update();
  if (!p.apagon) malo.push('en la pared de ds3 no hay apagón');
  if (threads.includes(deTecla)) malo.push('el programa de tecla sigue corriendo');
  if (!threads.some(t => t.st.blocks[0].type === 'inicio')) malo.push('se cortó el programa de ▶');
  playing = false;
  cargar('ns3', 'robo', 'cheat'); const q = players[0]; q.onPlat = {vert: true}; curHatKey = 'KeyI';
  const g = pwAct(q, {type: 'pw_piso', args: {n: 2}}); g.next(); curHatKey = null;
  if (q.onPlat.target != null) malo.push('el ascensor obedeció a una tecla');
  if (!cond(q, {type: 'pw_ascensor'})) malo.push('¿estoy en el ascensor? dice no');
  playing = false;
  return [!malo.length, malo.join(' | ')];
}
""")
prueba("Desafíos viejos: cada uno trae su mecánica programable; el resorte de dpr solo impulsa con «subir» encima")(r"""
() => {
  const malo = [], lvs = GL();
  const mec = {dpr: '=', dcu: '|', dhi: '%', dfa: 'Y'};
  for (const id in mec) { const lv = lvs.find(l => l.id === id);
    if (!lv.mecProg) malo.push(id + ' sin mecProg');
    if (!lv.map.some(f => f.includes(mec[id]))) malo.push(id + ' sin su mecánica ' + mec[id]); }
  // con la solución cargada (↑ = «subir 8» mientras se mantiene): ¿cuánto sube desde un punto?
  const sube = (enResorte) => { cargar('dpr'); const p = players[0];
    let c = 6, r = 13; if (enResorte) for (let rr = 0; rr < GH; rr++) { const k = grid[rr].indexOf('='); if (k >= 0) { c = k; r = rr; break; } }
    p.x = c * T + T / 2 - p.w / 2; p.y = r * T - p.h - 1; p.vy = 0; for (let f = 0; f < 10; f++) update();
    const y0 = p.y; let yMin = y0; pressKey('ArrowUp'); for (let f = 0; f < 70; f++) { update(); yMin = Math.min(yMin, p.y); } releaseKey('ArrowUp');
    playing = false; return (y0 - yMin) / T; };
  const conResorte = sube(true), sinResorte = sube(false);
  if (conResorte < 8) malo.push('sobre el resorte subió solo ' + conResorte.toFixed(1));
  if (sinResorte > 4.2) malo.push('en el suelo subió ' + sinResorte.toFixed(1));
  return [!malo.length, malo.join(' | ') + ` resorte=${conResorte.toFixed(1)} suelo=${sinResorte.toFixed(1)}`];
}
""")
prueba("desierto: el sensor ¿toco pared?, trepar una pared alta, «subir» lejos de la pared no hace nada y la arena movediza hunde")(r"""
() => {
  const malo = [];
  const enCol = (q, c) => { q.x = c * T + T / 2 - q.w / 2; q.vx = 0; q.vy = 0; };
  cargar('dc1'); let [a] = players;
  a.x = T + 1; for (let f = 0; f < 5; f++) update();            // pegado a la torre trepable de la columna 0
  if (!cond(a, {type:'spared'})) malo.push('pegado a la pared el sensor dice no');
  const y0 = a.y; pressKey('ArrowUp'); pressKey('ArrowLeft'); for (let f = 0; f < 90; f++) update(); releaseKey('ArrowUp'); releaseKey('ArrowLeft');
  if (y0 - a.y < 200) malo.push('no trepa más alto que un salto: subió ' + Math.round(y0 - a.y));
  cargar('dc1'); [a] = players; enCol(a, 5); for (let f = 0; f < 5; f++) update();
  if (cond(a, {type:'spared'})) malo.push('lejos de la pared el sensor dice sí');
  a.dy = 0; subirRobot(a, 4); if (a.dy) malo.push('«subir» funciona lejos de la pared');
  cargar('dc2'); [a] = players; const sx = a.sx; enCol(a, 10); a.y = 9 * T + 6; a.inv = 0;
  let murio = false; const kp = killPlayer; killPlayer = (p, c) => { if (c === 'arena') murio = true; kp(p, c); };
  for (let f = 0; f < 150; f++) update(); killPlayer = kp;
  if (!murio) malo.push('la arena movediza no hunde al robot');
  playing = false;
  return [!malo.length, malo.join(' | ')];
}
""")

# Personajes (27-personaje.js): 3 abiertos, los demás se ganan; sin dibujo no se eligen
prueba("personajes: 3 abiertos, los demás se ganan con misiones y sin dibujo no se pueden elegir")(r"""
() => {
  const malo = [];
  store.teacher = false; store.done = {}; store.look = {pj: 'exploradora'};
  if (look().pj !== 'robot' && !ILUS.pj_exploradora_idle) malo.push('eligió un personaje sin dibujo');
  const P = personajes();
  if (P.filter(p => ganado(p)).length !== 3) malo.push('debían ser 3 abiertos: ' + P.filter(p => ganado(p)).map(p => p.id));
  store.look = {};
  return [!malo.length, malo.join(' | ')];
}
""")

# «🎨 Mi robot»: colores y accesorios ganados (27-personaje.js)
prueba("mi robot: colores libres, premios bloqueados, el jugador 2 cambia si el 1 es naranja")(r"""
() => {
  store.done = {}; store.teacher = false; store.look = {color:'oro', acc:{cabeza:'corona'}};
  const L = look(); const malo = [];
  if (L.color !== 'azul') malo.push('oro sin ganar debía volver a azul: ' + L.color);
  if (L.acc.cabeza) malo.push('corona sin ganar debía quitarse');
  if (COLORES_ROBOT.filter(c => ganado(c)).length !== 8) malo.push('debía haber 8 colores libres');
  if (ACCESORIOS.filter(a => ganado(a)).map(a => a.id).join() !== 'gorra,audifonos,gafas_sol') malo.push('al inicio: gorra, audífonos y gafas');
  // con el robot ilustrado (paquete 2) el jugador 2 es el robot verde menta; si el 1 es verde o turquesa, naranja
  store.look.color = 'naranja';
  if (tintJugador(0) !== 'c:naranja' || tintJugador(1) !== 'c:menta') malo.push('naranja: j1 ' + tintJugador(0) + ' j2 ' + tintJugador(1));
  store.look.color = 'verde';
  if (tintJugador(1) !== 'c:naranja') malo.push('verde: el jugador 2 debía ser naranja: ' + tintJugador(1));
  store.look.color = 'rojo';
  if (tintJugador(1) !== 'c:menta' || coloresDeTint('c:menta').c !== COLOR_P2.c || coloresDeTint('p2').c !== '#FF9F0A') malo.push('el jugador 2 debía ser menta');
  // sin el arte nuevo vuelve la regla de antes (naranja, o azul si el 1 es naranja)
  ARTE_ILUS.on = false; store.look.color = 'naranja';
  if (tintJugador(1) !== undefined) malo.push('sin arte nuevo, j2 debía ser azul: ' + tintJugador(1));
  ARTE_ILUS.on = true; store.look.color = 'rojo';
  if (mapRobotSVG(ASSETS.map_robot).includes('#4f8cc9')) malo.push('el robot del mapa no cambió de color');
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")
prueba("mi robot: premios por mundos, jefes y desafíos")(r"""
() => {
  store.teacher = false; store.done = {}; const malo = []; const id = x => ACCESORIOS.find(a => a.id === x);
  for (const lv of LEVELS) if (lv.world === 'pradera' && !lv.desafio) store.done[lv.id] = true;
  if (!ganado(id('mono')) || !ganado(id('corona'))) malo.push('Pradera terminada: moño y corona');
  if (ganado(id('casco_minero')) || ganado(id('mochila_cohete'))) malo.push('casco y mochila aún no');
  store.done.dpr = true; store.done.dcu = true;
  if (!ganado(id('mochila_cohete')) || !ganado(id('sombrero_copa')) || ganado(id('corbatin'))) malo.push('2 desafíos: mochila y sombrero, no corbatín');
  for (const lv of LEVELS) store.done[lv.id] = true;
  if (!ACCESORIOS.every(ganado) || !COLORES_ROBOT.every(ganado)) malo.push('con todo ganado: todo abierto');
  store.look = {color:'oro', acc:{}}; abrirMiRobot();
  const n = document.querySelectorAll('#modalCard .look-color').length, bq = document.querySelectorAll('#modalCard .bloq').length;
  if (n !== COLORES_ROBOT.length) malo.push('colores en pantalla: ' + n);
  document.querySelector('#modalCard [data-c="verde"]').click();
  if (store.look.color !== 'verde') malo.push('tocar verde no lo eligió');
  closeModal();
  return [!malo.length, malo.join(' | ') || 'ok (bloqueados con todo ganado: ' + bq + ')'];
}
""")

# Paquete visual 1 (acuarela): mapa general e islas ilustradas con sus nodos
prueba("mapa ilustrado: 5 islas sobre la imagen y un nodo por misión en cada isla")(r"""
() => {
  const malo = []; store.teacher = true; GAME = 'robo'; show('map');
  MAPA.mundo = null; renderMap();
  if (!document.querySelector('.ow-wrap.islas.ilus')) malo.push('el mapa general no usa la ilustración');
  const islas = document.querySelectorAll('.ow-isla.ilus').length;
  if (islas !== mundosDe().length) malo.push('islas: ' + islas);
  if (/➜/.test($('owFicha').textContent)) malo.push('sigue la flecha ➜');
  for (const m of mundosDe()) {
    MAPA.mundo = m.w; renderMap();
    if (!document.querySelector('.ow-wrap.isla.ilus')) { malo.push(m.w + ': sin ilustración'); continue; }
    const n = document.querySelectorAll('.ow-nodo.ilus').length;
    if (n !== m.lvs.length) malo.push(m.w + ': ' + n + ' nodos de ' + m.lvs.length);
  }
  MAPA.mundo = null; store.teacher = false;
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")

prueba("estilo libro: bordes negros a tinta café; la lava y los pinchos conservan su color")(r"""
() => {
  ESTILO_LIBRO.on = true; const malo = [];
  const svg = '<svg><rect fill="#30D158" stroke="#1C1C1E"/></svg>';
  const tinta = t => { const m = /stroke="#(..)(..)(..)"/i.exec(t); if (!m) return false; const [r, g, b] = [m[1], m[2], m[3]].map(x => parseInt(x, 16)); return r > g && g > b && r < 90; };   // café oscuro
  const o = estiloLibro(svg, 'tile_meadow_top');
  if (!tinta(o)) malo.push('el borde no pasó a tinta: ' + o);
  if (/#30D158/i.test(o)) malo.push('el verde no se suavizó');
  const v = estiloLibro(svg, 'lava_1');
  if (!/#30D158/i.test(v) || !tinta(v)) malo.push('la lava debía conservar su color y cambiar solo el borde: ' + v);
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")

# Encargo 17: los que caminan o vuelan alternan sus dibujos (ya cargados); sin esos dibujos, nada cambia y nunca se ve el dibujo de código.
prueba("pasos y aleteo del encargo 17 (con y sin los dibujos)")(r"""
async () => {
  const malo = [], nombres = (B, mover) => { const vistos = new Set(); bossSprite(B);   // el primer cuadro solo anota dónde está
   for (let f = 0; f < 40; f++) { frame++; if (mover) B.x += 1.2; vistos.add(bossSprite(B)); } return [...vistos].sort().join(','); };
  const nuevos = Object.keys(ILUS).filter(k => /^jefe_.*_(caminar2?|embiste|aleteo|bola|salto|mareado)$|^ene_.*2$|^pro_|^fxi_humo$/.test(k));
  if (nuevos.length < 21) malo.push('faltan dibujos del encargo 17: ' + nuevos.length);
  // sin los dibujos nuevos: igual que antes
  const guardo = {}; for (const k of nuevos) { guardo[k] = ILUS[k]; delete ILUS[k]; delete ARTE_ILUS.cache[k]; }
  let B = {kind:'yeti', state:'walk', x:100, dir:1};
  if (nombres(B, true) !== 'boss_yeti_idle') malo.push('sin dibujos el yeti cambió: ' + nombres(B, true));
  Object.assign(ILUS, guardo);
  // con los dibujos: mientras cargan no cambia (no parpadea); ya cargados, alterna
  B = {kind:'yeti', state:'walk', x:100, dir:1};
  if (nombres(B, true) !== 'boss_yeti_idle') malo.push('cambió antes de cargar el dibujo: ' + nombres(B, true));
  for (const k of nuevos) imgIlus(k);
  await new Promise(r => setTimeout(r, 600));
  const sinCargar = nuevos.filter(k => !imgIlus(k)); if (sinCargar.length) malo.push('no cargaron: ' + sinCargar);
  B = {kind:'yeti', state:'walk', x:100, dir:1};
  if (nombres(B, true) !== 'boss_yeti_walk1,boss_yeti_walk2') malo.push('el yeti no alterna los pasos: ' + nombres(B, true));
  if (nombres(B, false) !== 'boss_yeti_idle') malo.push('el yeti quieto no debe dar pasos: ' + nombres(B, false));
  if (nombreIlus('boss_yeti_walk2') !== 'jefe_yeti_caminar2' || nombreIlus('boss_yeti_run') !== 'jefe_yeti_embiste') malo.push('nombres de los dibujos del yeti');
  B.state = 'charge'; if (bossSprite(B) !== 'boss_yeti_run') malo.push('el yeti no usa el dibujo de embestida');
  B = {kind:'murcielago', state:'fly', x:100}; if (!nombres(B, true).includes('boss_bat_flap')) malo.push('el Murciélago Gigante no aletea');
  B = {kind:'escarabajo', state:'walk', x:100}; const ve = new Set(); pasoJefeExtra(B, 'escarabajo', 'idle'); for (let f = 0; f < 40; f++) { frame++; B.x++; ve.add(pasoJefeExtra(B, 'escarabajo', 'idle')); }
  if ([...ve].sort().join() !== 'caminar,caminar2') malo.push('el escarabajo no alterna: ' + [...ve]);
  // enemigos: se anota qué dibujo pide
  const i0 = imgIlus, pedidos = new Set(); imgIlus = n => { pedidos.add(n); return i0(n); };
  for (let f = 0; f < 40; f++) { frame++; for (const [kind, st] of [['pinguino','camina'], ['pajaro','vuela'], ['escorpion','caza'], ['murcielago','vuela']]) eneIlus({kind, st, alive:true, dir:1, x:0, y:0, w:30, h:26, hx:0}); }
  imgIlus = i0;
  for (const n of ['ene_pinguino_camina', 'ene_pinguino_camina2', 'ene_pajaro_vuela', 'ene_pajaro_vuela2', 'ene_escorpion_camina', 'ene_escorpion_camina2']) if (!pedidos.has(n)) malo.push('no pidió ' + n);
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")

# Encargo 19: acciones de jefes, enemigos y personajes. Sin los dibujos todo sigue igual; con ellos, se usan.
prueba("acciones del encargo 19 (lanzar, bombas, disparar, salto, trepar, cuerda)")(r"""
async () => {
  const malo = [];
  const acciones = () => {
    const r = {};
    let B = {kind:'yeti', state:'throw', t:5, throws:2, x:100, dir:1}; bossSprite(B); r.yetiToma = bossSprite(B);
    B.tiroLt = lt; r.yetiSuelta = bossSprite(B);
    B = {kind:'mecha', state:'bombs', t:5, x:100, tiroLt:lt}; r.mecha = bossSprite(B);
    B = {kind:'bigbot', state:'shoot', t:5, x:100, dir:1}; r.botDispara = bossSprite(B);
    B = {kind:'bigbot', state:'jump', t:5, x:100, dir:1, onGround:false}; r.botSalta = bossSprite(B);
    B = {kind:'murcielago', state:'fall', t:5, x:100}; r.murcielagoCae = bossSpriteBase(B);
    const p = {walkT:0, onGround:false, _poseBase:'jump'}; r.pjLanza = posesIlus('throw', p).slice(0, 2).join('>');
    return r;
  };
  const nuevos = ['jefe_yeti_lanza','jefe_yeti_lanza2','jefe_mecha_bombas','jefe_robot_pruebas_dispara','jefe_robot_pruebas_salto'];
  const guardo = {}; for (const k of nuevos) { guardo[k] = ILUS[k]; delete ILUS[k]; delete ARTE_ILUS.cache[k]; }
  let r = acciones();
  if (r.yetiToma !== 'boss_yeti_idle' || r.yetiSuelta !== 'boss_yeti_idle') malo.push('sin dibujos el yeti cambió: ' + r.yetiToma + ' ' + r.yetiSuelta);
  if (r.mecha !== 'boss_mecha_idle' || r.botDispara !== 'boss_bigbot_attack' || r.botSalta !== 'boss_bigbot_attack') malo.push('sin dibujos cambió: ' + JSON.stringify(r));
  if (r.murcielagoCae !== 'boss_bat_dizzy') malo.push('el murciélago que cae debe verse mareado: ' + r.murcielagoCae);
  if (r.pjLanza !== 'lanzar>saltar') malo.push('pose lanzar: ' + r.pjLanza);
  // con dibujos (de prueba: otros que ya existen)
  const falsos = {jefe_yeti_lanza:'jefe_yeti_ataque', jefe_yeti_lanza2:'jefe_yeti_embiste', jefe_mecha_bombas:'jefe_mecha_ataque', jefe_robot_pruebas_dispara:'jefe_robot_pruebas_ataque', jefe_robot_pruebas_salto:'jefe_robot_pruebas_mareado'};
  for (const [k, v] of Object.entries(falsos)) ILUS[k] = guardo[k] || ILUS[v];
  for (const k of nuevos) imgIlus(k); await new Promise(res => setTimeout(res, 500));
  r = acciones();
  const espera = {yetiToma:'boss_yeti_throw1', yetiSuelta:'boss_yeti_throw2', mecha:'boss_mecha_bombs', botDispara:'boss_bigbot_shoot', botSalta:'boss_bigbot_jumpup'};
  for (const [k, v] of Object.entries(espera)) if (r[k] !== v) malo.push(k + ': ' + r[k]);
  if (nombreIlus('boss_yeti_throw2') !== 'jefe_yeti_lanza2' || nombreIlus('boss_bigbot_jumpup') !== 'jefe_robot_pruebas_salto') malo.push('nombres de los dibujos');
  // personajes: la pose de acción se elige en el juego
  GAME = 'robo'; const L = GL(), i = L.findIndex(l => l.id === 'p1'); openLevel(L[i], i); startGame();
  const P = players[0]; P.shotT = lt; if (robotPose(P) !== 'throw') malo.push('al lanzar la pose es ' + robotPose(P));
  P.shotT = lt - 40; P.onGround = true; if (robotPose(P) === 'throw') malo.push('la pose lanzar no termina');
  if (robotSprite(P) === undefined) malo.push('robotSprite');
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")

# Encargo 22: «prepara» y «golpe» de los 8 jefes. Sin los dibujos nada cambia; con ellos, se usan en su momento.
prueba("jefes: prepara y golpe del encargo 22")(r"""
async () => {
  const malo = [];
  const casos = () => ({
    slime_rey: {kind:'slime', state:'idle', t:50, hp:5},
    yeti: {kind:'yeti', state:'prep', t:5, hp:5},
    escarabajo: {kind:'escarabajo', state:'prep', t:5, hp:5},
    murcielago: {kind:'murcielago', state:'warn', t:5, hp:5},
    mecha: {kind:'mecha', state:'laser', t:5, hp:5, laserWarn:true},
    robot_pruebas: {kind:'bigbot', state:'shoot', t:95, hp:5},
    arcade: {kind:'arcade', state:'walk', t:60, hp:5},
    tormenta: {kind:'tormenta', state:'vuela', t:60, hp:4},
  });
  const ks = Object.keys(casos()), nuevos = [];
  for (const k of ks) for (const e of ['prepara','golpe']) nuevos.push('jefe_'+k+'_'+e);
  const guardo = {}; for (const n of nuevos) { guardo[n] = ILUS[n]; delete ILUS[n]; delete ARTE_ILUS.cache[n]; }
  for (const [k, B] of Object.entries(casos())) { if (poseNuevaJefe(B, k) !== null) malo.push('sin dibujo ' + k + ' cambió'); B.inv = 25; if (poseNuevaJefe(B, k) !== null) malo.push('sin dibujo golpe ' + k); }
  for (const k of ks) { ILUS['jefe_'+k+'_prepara'] = guardo['jefe_'+k+'_prepara'] || ILUS['jefe_'+k+'_mareado'] || ILUS['jefe_slime_rey']; ILUS['jefe_'+k+'_golpe'] = guardo['jefe_'+k+'_golpe'] || ILUS['jefe_'+k+'_mareado'] || ILUS['jefe_slime_rey']; }
  for (const n of nuevos) imgIlus(n); await new Promise(res => setTimeout(res, 600));
  for (const [k, B] of Object.entries(casos())) {
    if (poseNuevaJefe(B, k) !== 'prepara') malo.push(k + ' no prepara');
    B.inv = 25; if (poseNuevaJefe(B, k) !== 'golpe') malo.push(k + ' sin golpe');
    B.inv = 5; B.state = 'dizzy'; B.laserWarn = false; if (poseNuevaJefe(B, k) !== null) malo.push(k + ' prepara cuando no toca');
  }
  if (bossSprite({kind:'yeti', state:'prep', t:5, hp:5, x:100, dir:1}) !== 'boss_yeti_prep') malo.push('yeti prep: ' + bossSprite({kind:'yeti', state:'prep', t:5, hp:5, x:100, dir:1}));
  if (bossSprite({kind:'murcielago', state:'dizzy', t:5, hp:5, x:100, inv:25}) !== 'boss_bat_hurt') malo.push('murciélago golpe: ' + bossSprite({kind:'murcielago', state:'dizzy', t:5, hp:5, x:100, inv:25}));
  if (nombreIlus('boss_bigbot_prep') !== 'jefe_robot_pruebas_prepara' || nombreIlus('boss_bat_hurt') !== 'jefe_murcielago_golpe') malo.push('nombres de los dibujos');
  for (const n of nuevos) { if (guardo[n]) ILUS[n] = guardo[n]; else delete ILUS[n]; delete ARTE_ILUS.cache[n]; }
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")

# Aprende (43-aprende.js): 8 lecciones, una por isla; simuladores, ejercicios con bloques (44-aprende-taller.js),
# test con nota al primer intento (store.apr, viaja con el grupo), panel del profe y fichas para imprimir.
prueba("aprende: 8 lecciones con simulador, ejercicios con bloques, test, nota y fichas")(r"""
() => {
  const malo = [];
  const L = GAMES.robo.levels;
  if (LECCIONES.length !== 8) malo.push('lecciones: ' + LECCIONES.length);
  store.apr = {}; for (const l of APLEVELS) delete store.done[l.id];
  // la clave vieja (antes de las notas) pasa a store.apr como «resuelta»
  try { localStorage.setItem(APR_KEY, JSON.stringify({'cueva:2': 1})); } catch (e) {}
  abrirAprende('pradera');
  if (!$('aprende').classList.contains('active')) malo.push('no abre la pantalla');
  if (!(store.apr.ok && store.apr.ok['cueva:2'])) malo.push('no migró la clave vieja');
  try { if (localStorage.getItem(APR_KEY)) malo.push('la clave vieja quedó'); } catch (e) {}
  const pag = k => APR_PAGS.findIndex(p => p[0] === k);
  for (const lec of LECCIONES) {
    if (!GAMES.robo.worlds[lec.id]) malo.push('isla ' + lec.id);
    for (const id of lec.practica) if (!L.some(l => l.id === id)) malo.push(lec.id + ': nivel ' + id + ' no existe');
    if (apEjerciciosDe(lec.id).length !== 5) malo.push(lec.id + ': ejercicios con bloques ' + apEjerciciosDe(lec.id).length);
    APR.lec = lec;
    for (let p = 0; p < APR_PAGS.length; p++) { APR.pag = p; try { renderAprende(); } catch (e) { malo.push(lec.id + ' pág ' + p + ': ' + e.message); } }
    APR.pag = 0; renderAprende();
    if (!$('aprCuerpo').querySelector('.blk, .apr-tarjeta')) malo.push(lec.id + ': sin explicación');
    APR.pag = 1; renderAprende();
    if (!$('aprCuerpo').querySelector('.apr-sim-c').children.length) malo.push(lec.id + ': simulador vacío');
    APR.pag = pag('ejercicios'); renderAprende();
    if ($('aprCuerpo').querySelectorAll('.apr-tej').length !== 5) malo.push(lec.id + ': la pestaña Ejercicios no trae los 5 de bloques');
    // test: la opción buena a la primera suma a la nota
    APR.pag = pag('test'); renderAprende();
    lec.ejercicios.forEach((ej, i) => { if (ej.t !== 'opc') return;
      const caja = $('aprCuerpo').querySelectorAll('.apr-ej')[i], ops = [...caja.querySelectorAll('.apr-op')];
      const buena = ops.find(b => b.innerHTML === ej.ops[ej.ok]); if (!buena) { malo.push(lec.id + ' ej ' + (i + 1) + ': sin la opción buena'); return; }
      buena.click(); const k = lec.id + ':' + (i + 1); if (store.apr.t[k] !== 1 || !store.apr.ok[k]) malo.push(lec.id + ' ej ' + (i + 1) + ' no se marcó'); });
    for (const ej of lec.ejercicios) if (ej.t === 'tabla' && ej.ok.length !== ej.filas.length) malo.push(lec.id + ': tabla mal armada');
  }
  // la tabla del «y»: si la primera respuesta es mala, ya no suma (aunque después la resuelva)
  APR.lec = LECCIONES.find(l => l.id === 'npc'); APR.pag = pag('test'); renderAprende();
  const t = $('aprCuerpo').querySelector('.apr-ej'); const elige = ok => { ok.forEach((k, r) => t.querySelector(`[data-r="${r}"][data-k="${k}"]`).click()); t.querySelector('.rm-b').click(); };
  delete store.apr.t['npc:1']; delete store.apr.ok['npc:1'];
  t.querySelector('.rm-b').click(); if ('npc:1' in store.apr.t) malo.push('«elige en cada fila» contó como intento');
  elige([0, 1, 1, 0]); if (store.apr.t['npc:1'] !== 0 || store.apr.ok['npc:1']) malo.push('tabla mala dio por buena');
  elige([1, 1, 1, 0]); if (!store.apr.ok['npc:1'] || store.apr.t['npc:1'] !== 0) malo.push('la segunda vez debía quedar resuelta pero sin nota');
  // nota: test al primer intento + ejercicios con bloques ganados, sobre 10
  const npc = LECCIONES.find(l => l.id === 'npc'), n0 = aprNota(npc);
  store.done.ap_ta1 = true; const n1 = aprNota(npc);
  const esperado = Math.round(100 * (n0.bien + 1) / (npc.ejercicios.length + apEjerciciosDe('npc').length)) / 10;
  if (n1.prog !== 1 || n1.nota !== esperado) malo.push('nota: ' + n1.nota + ' (esperaba ' + esperado + ')');
  const r = calcResumen(); if (!r.apr || r.apr.npc !== n1.nota || r.apr.pradera == null) malo.push('el resumen del grupo no trae las notas: ' + JSON.stringify(r.apr));
  // dos PCs del grupo: el primer intento que vale es el más bajo; resueltas, todas
  const m = mezclar({_t: 1, done: {}, apr: {t: {'a:1': 1, 'a:2': 0}, ok: {'a:1': 1}}}, {_t: 2, done: {}, apr: {t: {'a:1': 0, 'a:3': 1}, ok: {'a:3': 1}}});
  if (m.apr.t['a:1'] !== 0 || m.apr.t['a:2'] !== 0 || m.apr.t['a:3'] !== 1 || !m.apr.ok['a:1'] || !m.apr.ok['a:3']) malo.push('mezclar apr: ' + JSON.stringify(m.apr));
  // panel del profe y «Descargar notas»
  const g = {nombre: 'G1', integrantes: [{nombre: 'Ana', usuario: 'ana'}], resumen: r, puntos: 0};
  if ((pAprende(g).match(/<span/g) || []).length !== 8) malo.push('el panel no muestra las 8 notas');
  const csv = notasCSV([g]); if (!/Aprende Taller \(nota \/10\)/.test(csv) || !csv.includes(String(n1.nota).replace('.', ','))) malo.push('el CSV no trae las notas de Aprende');
  // fichas para imprimir: 8, sin botones de respuesta, con el test y los ejercicios con bloques
  const n = aprFichasTodas(); const fichas = $('aprPrint').querySelectorAll('.apr-ficha');
  if (n !== 8 || fichas.length !== 8) malo.push('fichas: ' + fichas.length);
  if ($('aprPrint').querySelector('button')) malo.push('la ficha trae botones');
  if (!$('aprPrint').querySelector('.blk')) malo.push('la ficha no trae bloques');
  if (!$('aprPrint').textContent.includes('Ejercicios con bloques')) malo.push('la ficha no trae los ejercicios con bloques');
  document.body.classList.remove('apr-imprime'); $('aprPrint').innerHTML = ''; aprPara(); show('home');
  store.apr = {}; delete store.done.ap_ta1;
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")

# Taller de Aprende: abrir un ejercicio, ganarlo con su solución y volver a la lección (pestaña Ejercicios).
prueba("aprende: ejercicio con bloques se abre, se gana y vuelve a la lección")(r"""
() => {
  const malo = [];
  apAbrir('ap_hi1');
  if (GAME !== 'apr' || !$('level').classList.contains('active') || level.id !== 'ap_hi1') malo.push('no abrió el ejercicio');
  if ($('lvBack').textContent.indexOf('Lección') < 0) malo.push('el botón de volver no dice Lección');
  if (etiquetaNivel(level) !== '🧩 Ejercicio 1 · 🟢 Fácil') malo.push('etiqueta: ' + etiquetaNivel(level));
  store.code[level.id] = [[], [], []]; level.sol[0].forEach(s => store.code[level.id][0].push({id: uid(), x: 20, y: 20, blocks: s.map(buildSpec)}));
  startGame(); for (let f = 0; f < 1200 && !won; f++) { frame++; apUpdate(); }
  if (!won) malo.push('la solución no ganó');
  // con 9 «dar un paso» también llega, pero el reto es usar 2 bloques
  stopGame(); store.code[level.id] = [[{id: uid(), x: 20, y: 20, blocks: [buildSpec(B('inicio')), ...Array(9).fill(0).map(() => buildSpec(B('ap_paso')))]}], [], []];
  startGame(); for (let f = 0; f < 1200 && !won && !AP.perdio; f++) { frame++; apUpdate(); }
  if (won || !AP.perdio) malo.push('9 pasos sueltos no debían ganar'); closeModal();
  // ganar anota el ejercicio y vuelve a la pestaña Ejercicios de la lección
  stopGame(); delete store.done.ap_hi1; finishLevel('🎉'); if (!store.done.ap_hi1) malo.push('no se anotó');
  const bs = [...document.querySelectorAll('#modalCard button')]; const vol = bs.find(b => /Volver a la lección/.test(b.textContent));
  if (!vol) malo.push('sin «Volver a la lección»'); else vol.click();
  if (GAME !== 'robo' || !$('aprende').classList.contains('active') || APR_PAGS[APR.pag][0] !== 'ejercicios' || APR.lec.id !== 'hielo') malo.push('no volvió a la lección: ' + GAME + ' ' + APR_PAGS[APR.pag][0]);
  if ($('lvBack').textContent.indexOf('Misiones') < 0) malo.push('el botón de volver quedó como Lección');
  delete store.done.ap_hi1; show('home');
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")

# Aventura: cada 5 estrellas +1 vida (hasta 2 más) y una estrella de poder en cada misión que no es jefe.
prueba("aventura: estrellas dan vidas, pausa y estaciones")(r"""
() => {
  const malo = [];
  GAME = 'robo'; const L = GL();
  const i = L.findIndex(l => l.id === 'p1'); avIniciar([{lv:L[i], i}], 'dificil', true);
  const v0 = AV.lives; for (let k = 0; k < 4; k++) avEstrella(); if (AV.lives !== v0) malo.push('dio vida antes de 5 estrellas');
  avEstrella(); if (AV.lives !== v0 + 1) malo.push('5 estrellas no dieron vida');
  for (let k = 0; k < 20; k++) avEstrella(); if (AV.lives !== DIFS.dificil.vidas + 2) malo.push('el máximo de vidas debía ser ' + (DIFS.dificil.vidas + 2) + ': ' + AV.lives);
  // estrella de poder: solo donde la pone el nivel (Neón y Cielo); en los mundos de antes no se agrega
  for (const id of ['p1', 'p2', 'ca']) { const j = L.findIndex(l => l.id === id); avIniciar([{lv:L[j], i:j}], 'facil', true); if (PW.estrellas.length) malo.push('estrella de poder agregada en ' + id); }
  // pausa: el juego no avanza; y una estación de bloque nuevo no traba la aventura (no hay editor ni ▶ Seguir)
  const j = L.findIndex(l => l.id === 'p1'); avIniciar([{lv:L[j], i:j}], 'facil', true);
  avPausa(true); const l0 = lt; update(); update(); if (lt !== l0) malo.push('la pausa no detuvo el juego');
  avPausa(false); update(); if (lt === l0) malo.push('no siguió después de la pausa');
  store.est = {};
  if (level.stations && level.stations.length) { EST.auto = false; const s0 = {k:0, c:Math.floor(players[0].x/T), r:Math.floor(players[0].y/T)}; estLlegar(s0); if (EST.pausa) malo.push('una estación pausó la aventura'); }
  else malo.push('p1 no tiene estaciones para probar');
  avEnd(); stopGame();
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")

# Estrella de poder también en la práctica normal, y ventanas con los botones siempre a la vista en pantallas bajas.
prueba("sin estrella de poder agregada, botones de ventanas a la vista y panel de teclas")(r"""
async () => {
  const malo = [];
  GAME = 'robo'; const L = GL();
  for (const id of ['p1', 'p2', 'ca', 'ps1']) { const i = L.findIndex(l => l.id === id); openLevel(L[i], i); closeModal(); if (PW.estrellas.length) malo.push('estrella de poder agregada al practicar ' + id); }
  // ventana alta en una pantalla baja: «Mi robot» con todos los personajes
  modal('<h3>Prueba</h3>' + '<p>línea larga</p>'.repeat(60), [['Listo', 'big', closeModal]]);
  await new Promise(r => setTimeout(r, 400));
  const b = document.querySelector('#modalCard>.modal-btns').getBoundingClientRect();
  if (b.bottom > innerHeight + 1 || b.top < 0) malo.push('los botones de la ventana quedan fuera de la pantalla: ' + Math.round(b.top) + '-' + Math.round(b.bottom) + ' de ' + innerHeight);
  closeModal();
  // panel de teclas en la aventura: muestra cada tecla programada y lo que hace
  const j = L.findIndex(l => l.id === 'p2'); const R = robotOf(), R0 = R[0]; R[0] = L[j].sol[0].map((b, k) => ({id: uid(), x: 0, y: k * 100, blocks: b.map(buildSpec)})); avIniciar([{lv:L[j], i:j}], 'facil', true);
  const box = $('avTeclas'), kb = box ? box.querySelectorAll('kbd').length : 0, nt = avTeclasDe(0).length;
  if (!box || !nt || kb !== nt) malo.push('panel de teclas: ' + kb + ' teclas en pantalla, ' + nt + ' programadas');
  if (box && getComputedStyle(box).display === 'none') malo.push('el panel de teclas no se ve');
  avEnd(); stopGame(); avTeclas(); R[0] = R0;
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")

# Capa de pisos ya pintada (37-capa-pisos.js): se ve igual que dibujar casilla por casilla y se repinta si cambia un piso.
prueba("capa de pisos: se ve igual, se repinta si cambia un piso, y la aventura crece y se achica")(r"""
async () => {
  const malo = [], espera = ms => new Promise(r => setTimeout(r, ms));
  GAME = 'robo'; const L = GL();
  const cv = $('game'), g = cv.getContext('2d');
  for (const id of ['p1', 'ha', 'da', 'ka', 'ps1']) {
    const i = L.findIndex(l => l.id === id); openLevel(L[i], i); closeModal(); camX = Math.min(GW * T - W, 600);
    for (let k = 0; k < 15; k++) { frame = 500; drawWorld(); await espera(80); }   // que carguen las imágenes
    const foto = on => { CAPA.on = on; frame = 500; drawWorld(); return g.getImageData(0, 0, cv.width, cv.height).data; };
    const a = foto(false), b = foto(true); let n = 0;
    for (let q = 0; q < a.length; q += 4) if (Math.abs(a[q] - b[q]) + Math.abs(a[q+1] - b[q+1]) + Math.abs(a[q+2] - b[q+2]) > 120) n++;
    const pct = n / (a.length / 4) * 100;
    if (pct > 0.3) malo.push(id + ': ' + pct.toFixed(2) + ' % de píxeles distintos con la capa');
  }
  // si un piso cambia (pared rota, bloque puesto), el trozo se vuelve a pintar
  const i = L.findIndex(l => l.id === 'p1'); openLevel(L[i], i); closeModal(); camX = 0; CAPA.on = true; drawWorld();
  let c0 = -1, r0 = -1; for (let r = 0; r < GH && c0 < 0; r++) for (let c = 0; c < 16; c++) if (grid[r][c] === '#') { c0 = c; r0 = r; break; }
  const t = CAPA.trozos.get('0,0'), k0 = t && t.k; grid[r0][c0] = '.'; drawWorld(); const k1 = CAPA.trozos.get('0,0').k; grid[r0][c0] = '#';
  if (!t || k0 === k1) malo.push('el trozo no se repintó al cambiar un piso');
  // la aventura se achica con 2 ventanas lentas y vuelve a crecer
  const e0 = avEsc; avEscala(0.8); if (avEsc !== 0.8 || getComputedStyle(document.documentElement).getPropertyValue('--av-esc').trim() !== '0.8') malo.push('avEscala no aplicó 0.8');
  avEscala(0.5); if (avEsc !== 0.7) malo.push('debía quedarse en 70 %: ' + avEsc);
  avEscala(2); if (avEsc !== 1) malo.push('debía volver a 100 %: ' + avEsc);
  avEscala(e0);
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")

# Paso fijo: el juego da 60 pasos por segundo aunque la pantalla pinte 30, 60 o 144 cuadros (antes, a 30 iba en cámara lenta).
prueba("deshacer y rehacer: botones, Ctrl+Z/Ctrl+Y, un paso por número escrito y la historia se borra al abrir otro nivel")(r"""
() => {
  const malo = [], n = () => curStacks().length;
  GAME = 'robo'; store.teacher = false; const L = GL(); abrirNivel(L[0], 0); closeModal();
  if (!$('btnDeshacer') || !$('btnDeshacer').disabled) malo.push('al abrir, Deshacer debe estar apagado');
  for (const k of ['ArrowRight', 'ArrowLeft']) { curStacks().push({id: uid(), x: 30, y: 60, blocks: [B('tecla', {key: k}), B('mover', {n: 5})].map(buildSpec)}); renderWorkspace(); save(); }
  const inp = wsInner.querySelector('.stack input'); inp.focus(); inp.value = '9'; inp.dispatchEvent(new Event('input', {bubbles: true})); inp.dispatchEvent(new Event('change', {bubbles: true})); inp.blur();
  curStacks().length = 0; renderWorkspace(); save();
  const tecla = (code, shift) => window.dispatchEvent(new KeyboardEvent('keydown', {code, ctrlKey: true, shiftKey: !!shift, bubbles: true}));
  tecla('KeyZ'); if (n() !== 2) malo.push('Ctrl+Z tras Borrar todo: ' + n() + ' pilas');
  deshacer(); if (n() !== 2 || Number(curStacks()[0].blocks[1].args.n) !== 5) malo.push('deshacer el número: ' + JSON.stringify(curStacks().map(s => s.blocks[1].args.n)));
  deshacer(); if (n() !== 1) malo.push('deshacer la 2.ª pila: ' + n());
  deshacer(); if (n() !== 0 || !$('btnDeshacer').disabled) malo.push('deshacer la 1.ª pila: ' + n());
  tecla('KeyY'); tecla('KeyZ', true); if (n() !== 2) malo.push('rehacer dos veces: ' + n());
  const guardado = JSON.parse(localStorage.getItem(SKEY_ACTUAL)); if (JSON.stringify(curStacks()) !== JSON.stringify(zone === 'robot' ? guardado.robot[0] : guardado.code[level.id][0])) malo.push('lo deshecho no quedó guardado');
  startGame(); tecla('KeyZ'); if (n() !== 2) malo.push('jugando, Ctrl+Z no debe tocar el programa'); stopGame();
  abrirNivel(L[1], 1); closeModal(); if (!$('btnDeshacer').disabled) malo.push('al abrir otro nivel la historia debe borrarse');
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")

prueba("paso fijo: misma velocidad del juego a 30, 60 y 144 cuadros por segundo")(r"""
() => {
  const malo = [], raf = requestAnimationFrame; requestAnimationFrame = () => 0;
  GAME = 'robo'; const L = GL(), i = L.findIndex(l => l.id === 'p1'); openLevel(L[i], i); startGame();
  for (const hz of [30, 60, 144, 20]) {
    startGame(); relojAnt = -1; acumulado = 0;
    const lt0 = lt, f0 = frame; let t = 1000; for (let k = 0; k < hz * 2; k++) { t += 1000 / hz; loop(t); }   // 2 segundos
    const pasos = (lt - lt0) / 2, anim = (frame - f0) / 2;
    const espera = hz >= 20 ? 60 : 0;   // hasta 4 pasos por cuadro: a 20 cuadros/s todavía alcanza
    if (Math.abs(pasos - espera) > 2 || Math.abs(anim - espera) > 2) malo.push(hz + ' Hz: ' + pasos + ' pasos/s y ' + anim + ' cuadros de animación/s');
  }
  // compu muy trabada (un cuadro cada medio segundo): no se traba recuperando, da como máximo 4 pasos
  relojAnt = -1; acumulado = 0; loop(5000); const l1 = lt; loop(5500); if (lt - l1 > 4) malo.push('recuperó demasiados pasos de golpe: ' + (lt - l1));
  requestAnimationFrame = raf;
  return [!malo.length, malo.join(' | ') || 'ok'];
}
""")

def main():
    exe = os.environ.get("CHROME_PATH")
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        page = browser.new_page(viewport={"width": 1400, "height": 860})
        errores = []
        page.on("pageerror", lambda e: errores.append(str(e)))
        print("Probando", HTML.relative_to(RAIZ))
        malos = 0
        for nombre, js in PRUEBAS.items():
            page.goto(HTML.as_uri())
            page.evaluate("localStorage.clear()")
            page.goto(HTML.as_uri())
            page.wait_for_timeout(200)
            try:
                ok, det = page.evaluate("() => {" + AYUDA + "return (" + js.strip() + ")(); }")
            except Exception as e:
                ok, det = False, str(e).splitlines()[0]
            print(f"  {'✓' if ok else '✗'} {nombre}" + ("" if ok else f"   ({det})"))
            malos += 0 if ok else 1
        browser.close()
        if errores:
            print("\nErrores de JavaScript:", *errores, sep="\n  ")
        print(f"\nPruebas de progreso que fallan: {malos}")
        sys.exit(1 if (malos or errores) else 0)

if __name__ == "__main__":
    main()
