"use strict";
/* =========================================================
   ROBO MISIONES · ARTE (encargo 2 del profesor, docs/graficos/prompt-svg-8egb-v2.md)
   - artW(): nombre del arte del mundo (theme.art, o meadow/cave/ice/factory).
   - artVar(): variante de fondo de la misión ('', '_2', '_3'), según su
     posición dentro del mundo (o level.bg), para que no se vean iguales.
   - Adornos deco_<mundo>_N sobre el suelo, sin colisión, distintos en cada misión.
   - Efectos con imagen (fxSpr): polvo, chispa, humo, onda, brillo, confeti,
     salpicadura, corazón y nota. Se dibujan encima de las partículas.
   - Mundos futuros: pon art:'sky'|'desert'|'neon' en WORLDS para usar su arte.
   ========================================================= */
const artW=()=>(theme&&theme.art)||WNAME[theme&&theme.kind]||'meadow';
const ARTVAR={lv:null,v:''};
function artVar(){
  if(!level) return '';
  if(ARTVAR.lv===level) return ARTVAR.v;
  let k=0;
  if(level.bg!=null) k=level.bg;
  else { const L=(GAMES[GAME]&&GAMES[GAME].levels)||[], mis=L.filter(l=>l.world===level.world); k=Math.max(0,mis.indexOf(level)); }
  ARTVAR.lv=level; ARTVAR.v=['','_2','_3'][k%3];
  return ARTVAR.v;
}
const tieneArte=n=>(typeof ASSETS!=='undefined'&&!!ASSETS[n])||(typeof hayIlus==='function'&&hayIlus(n));
// fondo de la variante, o el normal si esa variante no existe
function bgNombre(capa){const w=artW(), v=artVar(); return tieneArte(`bg_${w}_${capa}${v}`)?`bg_${w}_${capa}${v}`:`bg_${w}_${capa}`;}

/* --- adornos --- */
const DECO={key:'',list:[]};
function decoLista(){
  const w=artW(), key=(level&&level.id)+'|'+w+'|'+(level&&level.editor?grid.map(r=>r.join('')).join(''):GW);
  if(DECO.key===key) return DECO.list;
  let n=0; while(tieneArte(`deco_${w}_${n+1}`)) n++;
  const ni=typeof adornosIlus==='function'?adornosIlus(w):0; if(ni) n=Math.min(n,ni)||ni;   // en acuarela: solo los que tienen dibujo
  const list=[], seed=[...String(level&&level.id||'x')].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);
  if(n) for(let c=0;c<GW;c++) for(let r=2;r<GH;r++){
    if(grid[r][c]!=='#'||grid[r-1][c]!=='.'||grid[r-2][c]!=='.') continue;
    const h=Math.abs(hash(c+seed,r*13+seed));
    if(h%100>=24) continue;
    if(list.length&&list[list.length-1].c>=c-1) continue;       // no dos pegados
    list.push({c,r,name:`deco_${w}_${1+(h>>>5)%n}`,s:26+(h>>>9)%9,flip:(h>>>11)%2===1});
  }
  DECO.key=key; DECO.list=list; return list;
}
function drawDecos(){
  if(!level||typeof grid==='undefined'||!grid.length) return;
  const cA=Math.floor(camX/T)-1, cB=Math.floor((camX+W)/T)+1;
  for(const d of decoLista()){
    if(d.c<cA||d.c>cB||grid[d.r][d.c]!=='#') continue;
    drawSpr(d.name,d.c*T+T/2-d.s/2,d.r*T-d.s+3,d.s,d.s,undefined,d.flip);
  }
}

/* --- efectos con imagen --- */
let fxs=[];
const FXASP={};
function fxAspecto(n){ if(FXASP[n]==null){const m=/viewBox="\s*[\d.]+\s+[\d.]+\s+([\d.]+)\s+([\d.]+)/.exec(ASSETS[n]||''); FXASP[n]=m?(+m[2]/+m[1]):1;} return FXASP[n]; }
function fxSpr(name,x,y,o){
  if(!tieneArte(name)) return;
  o=o||{}; fxs.push({name,x,y,t:0,life:o.life||22,s0:o.s0||20,s1:o.s1||44,vx:o.vx||0,vy:o.vy||0,rot:o.rot||0,fade:o.fade!==false});
  if(fxs.length>90) fxs.shift();
}
function drawFxs(){
  for(const f of fxs){
    f.t++; f.x+=f.vx; f.y+=f.vy;
    const k=f.t/f.life, s=f.s0+(f.s1-f.s0)*Math.min(1,k*1.4), im=spr(f.name);
    if(!sprReady(im)) continue;
    const h=im._ilus?s*im.naturalHeight/im.naturalWidth:s*fxAspecto(f.name);
    ctx.globalAlpha=(f.fade?Math.max(0,1-k*k):1)*(im._ilus==='fxi_polvo'?.6:1);   // el polvo en acuarela es más opaco
    ctx.save(); ctx.translate(f.x,f.y); if(f.rot) ctx.rotate(f.rot*k); ctx.drawImage(im,-s/2,-h/2,s,h); ctx.restore();
  }
  ctx.globalAlpha=1; fxs=fxs.filter(f=>f.t<f.life);
}
// atajos que usa el motor
const fxPolvo=p=>fxSpr('fx_dust',p.x+p.w/2,p.y+p.h-6,{s0:18,s1:46,life:18});
const fxChispa=(x,y)=>fxSpr('fx_spark',x,y,{s0:16,s1:50,life:14,rot:0.8});
const fxHumo=(x,y)=>fxSpr('fx_puff',x,y,{s0:20,s1:58,life:28,vy:-0.6});
const fxOnda=(x,y,g)=>fxSpr('fx_ring',x,y,{s0:20,s1:g||120,life:22});
const fxBrillo=(x,y)=>fxSpr('fx_sparkle',x,y,{s0:14,s1:52,life:22,rot:2});
function fxConfeti(){for(let i=0;i<7;i++) fxSpr('fx_confetti',camX+60+Math.random()*(W-120),camY+60+Math.random()*220,{s0:30,s1:90,life:50+Math.random()*20,vy:0.6});}
function fxFlotan(name,x,y,n){for(let i=0;i<(n||4);i++) fxSpr(name,x+(Math.random()-.5)*30,y,{s0:12,s1:22,life:40+i*6,vy:-1-Math.random(),vx:(Math.random()-.5)*1.2});}

/* --- NPC con imagen --- */
function npcPose(n){
  if(n.off>0) return 'off';
  if(!n.onGround) return 'jump';
  if(n.shotT!=null&&lt-n.shotT<14) return 'shoot';
  if(n.moving) return 'walk_'+(1+Math.floor((n.walkT||0)/6)%2);
  return 'idle';
}
function drawNpcSpr(n){
  const im=spr('npc_'+npcPose(n)); if(!sprReady(im)) return false;
  if(n.inv>0&&Math.floor(n.inv/5)%2===0) ctx.globalAlpha=.45;
  if(n.off>0) ctx.globalAlpha=.9;
  const x=n.x+n.w/2, y=n.y+n.h, S=46;
  ctx.fillStyle='rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x,y,13,3,0,0,Math.PI*2); ctx.fill();
  drawSpr('npc_'+npcPose(n),x-S/2,y-S+1,S,S,undefined,n.facing<0);
  ctx.globalAlpha=1;
  return true;
}
function drawOrbSpr(s){ const r=s.r+6; return drawSpr('orb_npc_'+(1+Math.floor(frame/6)%2),s.x-r,s.y-r,2*r,2*r); }

/* --- luciérnagas para la pradera de noche --- */
function drawLuciernagas(){
  for(let i=0;i<18;i++){
    const x=((i*137+Math.sin(frame*0.01+i)*40-camX*0.35)%W+W)%W, y=260+((i*61)%160)+Math.sin(frame*0.03+i*2)*10;
    ctx.globalAlpha=0.35+0.45*Math.abs(Math.sin(frame*0.05+i));
    ctx.fillStyle='#fff7a8'; circ(x,y,2.2); ctx.fill();
  }
  ctx.globalAlpha=1;
}
