"use strict";
/* =========================================================
   ÑAWPA · DIBUJO CON TARJETA GRÁFICA (PixiJS, src/vendor/pixi.min.js)
   Capas, de atrás hacia adelante: 3 fondos → neblina → [MUNDO: fachada, piso, personajes] → brillos → polvo.
   El MUNDO pasa por un filtro que lo multiplica por el mapa de luz: de noche es azul oscuro y las antorchas le devuelven el color.
   Los personajes van aparte, con el mismo filtro más suave, para que de noche se distingan del fondo.
   Los personajes se siguen pintando con las funciones de 54-dibujo.js en un lienzo (NGL.ent) que se sube como textura.
   Las luces salen solas: cada nwBrillo() que se pinta es también una luz.
   Sin tarjeta gráfica (o si PixiJS falla) NGL.ok queda en false y se usa el dibujo de 54-dibujo.js. Para probar: ?gl=0 / ?gl=1
   ========================================================= */
const NGL={ok:false,luces:[],trozos:new Map(),fino:true,lento:0,zoom:1};
/* luz de ambiente por nivel (0 a 1 en rojo, verde y azul) y cuánto se tiñe la fachada para que las plataformas resalten */
const NW_AMB={dia:null,cantera:null,noche:[.47,.50,.80],alba:[.93,.76,.70],cerro:[.52,.41,.66],tarde:[1,.92,.82],fiesta:[.66,.52,.76],cupula:[.47,.50,.80],tormenta:[.46,.52,.76],neblina:[.70,.76,.86],manana:[1,.95,.88],mediodia:[1,.99,.95],humo:[.92,.82,.74]};
const NW_FACH={noche:0xb9b4cf}, nwHex=c=>parseInt(c.slice(1),16);

async function glInicia(){
  const pide=new URLSearchParams(location.search).get('gl'); if(pide==='0'||typeof PIXI==='undefined') return;
  const hay=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:pide!=='1'}); if(!hay) return;
  { const e=hay.getExtension('WEBGL_debug_renderer_info'), n=e?String(hay.getParameter(e.UNMASKED_RENDERER_WEBGL)):''; if(pide!=='1'&&/swiftshader|llvmpipe|software|basic render/i.test(n)) return; }   // la imita el procesador: iría lento
  { const e=hay.getExtension('WEBGL_lose_context'); if(e) e.loseContext(); }
  const R=new PIXI.WebGLRenderer(); await R.init({width:W,height:H,resolution:DPR,antialias:false,backgroundColor:0x1d1733,preserveDrawingBuffer:pide==='1'});
  NGL.R=R; NGL.fija=pide==='1'; R.canvas.id='nwGL'; const C=()=>new PIXI.Container();
  const imgs=await Promise.all(NW_CAPAS.map(k=>new Promise((si,no)=>{ const im=new Image(); im.onload=()=>si(im); im.onerror=no; im.src=ILUS['ley_cantuna_plaza_'+k.n]; })));
  NGL.fondos=imgs.map(im=>{ const s=new PIXI.TilingSprite({texture:PIXI.Texture.from(im),width:W,height:NW_ALTO}); s.tileScale.set(NW_ALTO/im.height); return s; });
  NGL.fondosT=NGL.fondos.map(s=>s.texture);
  NGL.suave=PIXI.Texture.from(glPinta(128,128,g=>{ const d=g.createRadialGradient(64,64,0,64,64,64); d.addColorStop(0,'rgba(255,255,255,1)'); d.addColorStop(.35,'rgba(255,255,255,.55)'); d.addColorStop(.7,'rgba(255,255,255,.14)'); d.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=d; g.fillRect(0,0,128,128); }));
  NGL.nube=PIXI.Texture.from(glPinta(512,160,g=>{ for(let k=0;k<26;k++){ const x=70+nwRnd(k,1,1)*372, y=60+nwRnd(k,2,2)*50, r=26+nwRnd(k,3,3)*38, d=g.createRadialGradient(x,y,0,x,y,r); d.addColorStop(0,'rgba(255,255,255,.2)'); d.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=d; g.fillRect(0,0,512,160); } }));
  NGL.rayo=PIXI.Texture.from(glPinta(64,256,g=>{ const d=g.createLinearGradient(0,0,64,0); d.addColorStop(0,'rgba(255,255,255,0)'); d.addColorStop(.5,'rgba(255,255,255,1)'); d.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=d; g.fillRect(0,0,64,256); g.globalCompositeOperation='destination-in'; const v=g.createLinearGradient(0,0,0,256); v.addColorStop(0,'#000'); v.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=v; g.fillRect(0,0,64,256); }));
  NGL.raiz=C(); NGL.cielo=C(); NGL.niebla=C(); NGL.mundo=C(); NGL.fach=C(); NGL.piso=C(); NGL.brillos=C(); NGL.polvo=C(); NGL.rayos=C();
  /* lienzo de los personajes */
  NGL.ent=document.createElement('canvas'); NGL.ent.width=W*DPR; NGL.ent.height=H*DPR; NGL.ectx=NGL.ent.getContext('2d'); NGL.entT=PIXI.Texture.from(NGL.ent); NGL.entS=new PIXI.Sprite(NGL.entT); NGL.entS.width=W; NGL.entS.height=H;
  /* mapa de luz: a un cuarto de tamaño alcanza, porque la luz es suave */
  NGL.luzT=PIXI.RenderTexture.create({width:W/4,height:H/4}); NGL.luzC=C(); NGL.luzF=new PIXI.Sprite(PIXI.Texture.WHITE); NGL.luzF.width=W/4; NGL.luzF.height=H/4; NGL.luzP=C(); NGL.luzC.addChild(NGL.luzF,NGL.luzP);
  const filtro=claro=>new PIXI.Filter({   // claro: cuánto se libran de la noche (los personajes se tienen que ver siempre)
   glProgram:PIXI.GlProgram.from({
    vertex:`in vec2 aPosition; out vec2 vTextureCoord; out vec2 vLuz; uniform vec4 uInputSize; uniform vec4 uOutputFrame; uniform vec4 uOutputTexture;
      void main(){ vec2 p=aPosition*uOutputFrame.zw+uOutputFrame.xy; p.x=p.x*(2.0/uOutputTexture.x)-1.0; p.y=p.y*(2.0*uOutputTexture.z/uOutputTexture.y)-uOutputTexture.z; gl_Position=vec4(p,0.0,1.0); vTextureCoord=aPosition*(uOutputFrame.zw*uInputSize.zw); vLuz=aPosition; }`,
    fragment:`in vec2 vTextureCoord; in vec2 vLuz; out vec4 finalColor; uniform sampler2D uTexture; uniform sampler2D uLuz;
      void main(){ vec4 c=texture(uTexture,vTextureCoord); vec3 l=mix(texture(uLuz,vLuz).rgb,vec3(1.0),${claro}); finalColor=vec4(c.rgb*l,c.a); }`}),resources:{uLuz:NGL.luzT.source},resolution:'inherit'}); NGL.filtro=filtro('0.0'); NGL.filtroP=filtro('0.6');
  NGL.mundo.filterArea=new PIXI.Rectangle(0,0,W,H); NGL.entS.filterArea=new PIXI.Rectangle(0,0,W*DPR,H*DPR); NGL.mundo.addChild(NGL.fach,NGL.piso);
  NGL.estrellas=C(); for(let s=0;s<70;s++){ const e=new PIXI.Sprite(NGL.suave); e.anchor.set(.5); e.position.set(nwRnd(s,1,1)*W,nwRnd(s,2,2)*300); e.scale.set(.03+nwRnd(s,3,3)*.05); NGL.estrellas.addChild(e); }
  NGL.luna=C(); { const h=new PIXI.Sprite(NGL.suave); h.anchor.set(.5); h.scale.set(3.4); h.alpha=.5; h.tint=0xfff0c8; h.blendMode='add'; const l=new PIXI.Sprite(PIXI.Texture.from(glPinta(140,140,g=>{ g.scale(2,2); g.fillStyle='#fff3d2'; g.beginPath(); g.arc(35,35,33,0,7); g.fill(); g.fillStyle='rgba(214,190,140,.45)'; for(const [x,y,r] of [[25,27,7],[47,45,5],[40,23,3.5],[24,48,4]]){ g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } }))); l.anchor.set(.5); l.scale.set(.5); NGL.luna.addChild(h,l); NGL.luna.position.set(640,96); }
  NGL.sol=new PIXI.Sprite(NGL.suave); NGL.sol.anchor.set(.5); NGL.sol.scale.set(6); NGL.sol.tint=0xffb95a; NGL.sol.blendMode='add'; NGL.sol.position.set(600,330);
  NGL.cielo.addChild(NGL.fondos[0],NGL.estrellas,NGL.luna,NGL.sol,NGL.fondos[1]); 
  for(let k=0;k<6;k++){ const n=new PIXI.Sprite(NGL.nube); n.scale.set(1.5+nwRnd(k,4,4)); n.k=k; NGL.niebla.addChild(n); }
  for(let k=0;k<5;k++){ const r=new PIXI.Sprite(NGL.rayo); r.anchor.set(.5,0); r.rotation=.42; r.scale.set(1.2+nwRnd(k,6,6)*2,2.6); r.x=80+k*190; r.y=-60; r.blendMode='add'; r.tint=0xffe9b8; NGL.rayos.addChild(r); }
  for(let k=0;k<34;k++){ const q=new PIXI.Sprite(NGL.suave); q.anchor.set(.5); q.blendMode='add'; q.k=k; NGL.polvo.addChild(q); }
  NGL.raiz.addChild(NGL.cielo,NGL.fondos[2],NGL.niebla,NGL.rayos,NGL.mundo,NGL.entS,NGL.brillos,NGL.polvo);
  R.canvas.addEventListener('webglcontextlost',()=>glApaga('se perdió el contexto')); canvas.before(R.canvas); $('nwMarco').classList.add('gl'); NGL.ok=true; nwNitidez(true);
}
function glPinta(w,h,f){ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d')); return c; }

/* cada brillo que se pinta queda anotado como luz, en coordenadas de pantalla */
const nwBrillo2=nwBrillo;
nwBrillo=function(x,y,r,c,a){ if(!NGL.pinta) return nwBrillo2(x,y,r,c,a); const m=ctx.getTransform(), q=c.match(/[\d.]+/g).map(Number); NGL.luces.push({x:(m.a*x+m.c*y+m.e)/DPR,y:(m.b*x+m.d*y+m.f)/DPR,r:r*m.a/DPR,c:(q[0]<<16)|(q[1]<<8)|q[2],a:(q[3]??1)*(a??1)}); };
/* saca un sprite de la reserva (no se crean sprites nuevos en cada cuadro) */
function glSuave(cont,i,x,y,r,c,a){ let s=cont.children[i]; if(!s){ s=new PIXI.Sprite(NGL.suave); s.anchor.set(.5); s.blendMode='add'; cont.addChild(s); } s.visible=true; s.position.set(x,y); s.width=s.height=2*r; s.tint=c; s.alpha=a; }
const glSobran=(cont,n)=>{ for(let i=n;i<cont.children.length;i++) cont.children[i].visible=false; };

/* ---------- el piso: trozos de 8 x 8 casillas que solo se repintan si cambian ---------- */
const GL_N=8, GL_M=30, nwCasX=(c,r)=>GW*T<W&&(c<0||c>=GW)?(grid[r][c<0?0:GW-1]==='.'?'.':'#'):(grid[r][c]||'.');   // arena más angosta que la pantalla: a los lados se repite la orilla
function glPiso(){
  if(NGL.pisoDe!==grid){ for(const t of NGL.trozos.values()) t.s.destroy({texture:true,textureSource:true}); NGL.trozos.clear(); NGL.piso.removeChildren(); NGL.pisoDe=grid; }
  for(const t of NGL.trozos.values()) t.s.visible=false;
  const z=NGL.zoom, k0=c=>Math.floor(c/GL_N), an=GW*T<W, a=an?k0(nwColX(camX)):Math.max(0,k0(nwColX(camX))), b=an?k0(nwColX(camX+W/z)):Math.min(k0(GW-1),k0(nwColX(camX+W/z))), e=Math.max(0,k0(nwColX(camY))), f=Math.min(k0(GH-1),k0(nwColX(camY+H/z)));
  for(let j=e;j<=f;j++) for(let i=a;i<=b;i++){
    let cl=''; for(let r=j*GL_N;r<Math.min(GH,(j+1)*GL_N);r++) for(let c=i*GL_N;c<(i+1)*GL_N;c++) cl+=nwCasX(c,r);
    let t=NGL.trozos.get(i+','+j); if(!t){ t={}; NGL.trozos.set(i+','+j,t); } if(t.dpr!==DPR){ t.dpr=DPR; t.cl=null; t.cv=null; }
    if(t.cl!==cl){ const lado=GL_N*T+2*GL_M, vacio=!/[#▒▓]/.test(cl); if(!t.s||!vacio){ const cv=t.cv||(t.cv=glPinta(vacio?1:lado*DPR,vacio?1:lado*DPR,()=>{})); if(!vacio&&cv.width===1){ cv.width=cv.height=lado*DPR; }
        const g=cv.getContext('2d'), o=ctx; ctx=g; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,cv.width,cv.height); g.setTransform(DPR,0,0,DPR,(GL_M-i*GL_N*T)*DPR,(GL_M-j*GL_N*T)*DPR);
        if(!vacio) for(let r=Math.min(GH,(j+1)*GL_N)-1;r>=j*GL_N;r--) for(let c=i*GL_N;c<(i+1)*GL_N;c++){ const ch=nwCasX(c,r); if(ch==='#'||ch==='▒'||ch==='▓') nwCasilla(ch,c*T,r*T,c,r); }
        ctx=o; if(t.s) t.s.destroy({texture:true,textureSource:true}); t.s=new PIXI.Sprite(PIXI.Texture.from(cv,true)); t.s.position.set(i*GL_N*T-GL_M,j*GL_N*T-GL_M); t.s.scale.set(1/DPR); NGL.piso.addChild(t.s); } else t.s.alpha=0;
      t.cl=cl; if(!vacio) t.s.alpha=1; }
    t.s.visible=true;
  }
}

/* ---------- la fachada: sillares que llegan volando, cada uno con su diablillo ---------- */
const FA_W=3, FA_H=2;   // tamaño de cada sillar, en casillas
function glFachada(){
  NGL.fach.visible=!!level.iglesia; if(!level.iglesia) return;
  if(!NGL.sill){ NGL.sill=[]; const cv=nwFachada(), F=NW_FA, src=PIXI.Texture.from(cv).source, mw=cv.width/10, mapa=glPinta(mw,cv.height/10,q=>q.drawImage(cv,0,0,mw,cv.height/10)).getContext('2d').getImageData(0,0,mw,cv.height/10).data;   // en chico, para saber qué sillares están vacíos
    NGL.carga=PIXI.Texture.from(glPinta(120,100,q=>{ const o=ctx; ctx=q; q.scale(1.5,1.5); q.translate(25,28); nwDiablillo({x:0,y:0,w:30,h:26,dir:1,facing:1,vx:0},{alas:1,faja:'#e5a93b'}); ctx=o; }));
    for(let y=0;y<F.alto;y+=FA_H) for(let x=0;x<F.x1-F.x0;x+=FA_W){ const fr=new PIXI.Rectangle(x*T,(F.alto-y-FA_H)*T,FA_W*T,FA_H*T); let lleno=false; for(let b=fr.y/10;b<(fr.y+fr.height)/10&&!lleno;b++) for(let a=fr.x/10;a<(fr.x+fr.width)/10;a++) if(mapa[(b*mw+a)*4+3]>20){ lleno=true; break; } if(!lleno) continue;
      const s=new PIXI.Sprite(new PIXI.Texture({source:src,frame:fr})); s.anchor.set(.5); const h={s,x:(F.x0+x+FA_W/2)*T,y,py:-(y+FA_H/2)*T,r:nwRnd(x,y,3),t:null,lado:x+F.x0+FA_W/2<12?-1:1}; h.d=new PIXI.Sprite(NGL.carga); h.d.anchor.set(.5,.9); h.d.visible=false; NGL.sill.push(h); }
    { const c=new PIXI.Sprite(PIXI.Texture.WHITE); c.tint=0x8d8172; c.width=6000; c.height=400; c.x=-2500; NGL.calle=c; NGL.fach.addChild(c); }
    for(const h of NGL.sill) NGL.fach.addChild(h.s); for(const h of NGL.sill) NGL.fach.addChild(h.d); }
  NGL.calle.y=(GH-2)*T;
  const base=(GH-2)*T, tinte=NW_FACH[level.luz]||0xffffff, vis0=camY-200, vis1=camY+H/NGL.zoom+200, salto=NGL.fachDe!==grid; NGL.fachDe=grid;
  for(const h of NGL.sill){
    const listo=NAW.obra>=h.y+h.r*1.6; if(!listo){ h.t=null; h.s.visible=h.d.visible=false; continue; }
    if(h.t==null) h.t=salto?-999:frame; const y=base+h.py; if(y<vis0||y>vis1){ h.s.visible=h.d.visible=false; continue; }
    const k=Math.min(1,(frame-h.t)/58), e=1-Math.pow(1-k,3), q=1-e; h.s.visible=true; h.s.tint=NGL.zoom<1?0xffffff:tinte; h.s.position.set(h.x+h.lado*q*(260+h.r*160),y-Math.sin(k*Math.PI)*70-q*60); h.s.rotation=h.lado*q*(.5-h.r); h.s.alpha=Math.min(1,k*5);
    if(k===1&&!h.fin&&h.t>0){ if(h.x>0&&h.x<GW*T) burst(h.x,y+FA_H*T/2,'#cfc2aa',3,1.6); } h.fin=k===1;
    const v=(frame-h.t-58)/50; h.d.visible=v<1; if(h.d.visible){ const u=Math.max(0,v); h.d.position.set(h.s.x+u*h.lado*180,h.s.y-FA_H*T/2-u*u*220+Math.sin(frame*.5+h.r*9)*3); h.d.scale.set(-h.lado*.66,.66*(1+Math.sin(frame*.6+h.r*20)*.05)); h.d.alpha=1-u; }
  }
  for(const [x,y,r] of NW_VENTANAS){ if(NAW.obra<y+5) continue; const sy=(base-y*T-camY)*NGL.zoom; if(sy<-150||sy>H+150) continue; const p=Math.min(1,(NAW.obra-y-5)/2)*(.85+.15*Math.sin(frame*.09+x*7)); NGL.luces.push({x:(x*T-camX)*NGL.zoom,y:sy,r:r*NGL.zoom*1.5,c:0xffa748,a:.6*p}); }
}

/* ---------- un cuadro ---------- */
const nwPinta2D=drawWorld;
drawWorld=function(){
  if(!NGL.ok||!level) return nwPinta2D();
  try{ glCuadro(); }catch(e){ glApaga(e); nwPinta2D(); }
};
function glApaga(e){ if(!NGL.ok) return; console.warn('Sigue sin tarjeta gráfica:',e); NGL.ok=NGL.pinta=false; NGL.zoom=1; ctx=gctx; ctx.setTransform(DPR,0,0,DPR,0,0); $('nwMarco').classList.remove('gl'); NGL.R.canvas.remove(); nwNitidez(false); }
function glCuadro(){
  const L=nwLuz(), amb=NAW.amanece&&['cerro','cupula','humo'].includes(level.luz)?NW_AMB.alba:nwMu()&&NW_AMBMU[level.id]||NW_AMB[level.luz], cont=[NGL.fach,NGL.piso]; NGL.luces.length=0; glFinal(); const z=NGL.zoom;
  let sx=0, sy=0; if(shakeAmt>.3){ sx=(Math.random()-.5)*shakeAmt; sy=(Math.random()-.5)*shakeAmt; shakeAmt*=.88; } else shakeAmt=0;
  /* fondos */
  const sube=Math.max(0,WH-H/z-camY), px=v=>Math.round(v*DPR)/DPR, bajo=level.vertical?330:170;
  NW_CAPAS.forEach((k,i)=>{ const s=NGL.fondos[i], m=nwMu()?nwFondo(i):null; s.texture=m?(m.tx||(m.tx=PIXI.Texture.from(m))):NGL.fondosT[i]; s.tint=L.capa&&!m?nwHex(L.capa):0xffffff; s.tilePosition.x=px(-camX*k.v); s.y=px(i?H-NW_ALTO+Math.min(sube*k.vy,bajo*(i>1?1:.55))+(i>1?(L.dy||0):(L.dy||0)*.35):H-NW_ALTO+Math.min(sube*k.vy,60)); });
  NGL.estrellas.visible=NGL.luna.visible=!!L.luna; NGL.sol.visible=!!L.sol; if(L.luna) NGL.estrellas.children.forEach((e,s)=>{ e.alpha=.35+.55*Math.abs(Math.sin(frame*.02+s)); });
  /* neblina, rayos y polvo: la vida del aire */
  NGL.niebla.visible=NGL.polvo.visible=NGL.fino; NGL.rayos.visible=NGL.fino&&(!L.luna);
  if(NGL.fino){ const nc=L.luna?0x8f97d8:L.sol?0xffc9a8:0xfff4dc; NGL.niebla.children.forEach(n=>{ const w=n.width; n.tint=nc; n.alpha=L.luna?.5:.34; n.x=((n.k*311+frame*(.14+n.k*.035)-camX*(.5+n.k*.05))%(W+w)+W+w)%(W+w)-w; n.y=250+n.k%3*62+Math.min(sube*.28,200); });
    NGL.rayos.children.forEach((r,k)=>{ r.alpha=(L.sol?.17:.1)*(.6+.4*Math.sin(frame*.008+k*2)); });
    NGL.polvo.children.forEach(q=>{ const k=q.k, br=L.brasas||NAW.jefe, v=br?-(.5+k%5*.16):-.08-k%4*.04, h=H+60; q.x=((k*137+frame*(.12+k%3*.08)-camX*.9)%(W+40)+W+40)%(W+40)-20+Math.sin(frame*.02+k)*12; q.y=((k*71+frame*v-camY*.9)%h+h)%h-20; q.scale.set((br?.07:.05)+k%4*.018); q.tint=br?0xff8a3a:L.luna?0xaeb6ff:0xfff0c0; q.alpha=(br?.9:.5)*(.5+.5*Math.sin(frame*.05+k*1.7)); }); }
  /* mundo */
  for(const c of cont){ c.scale.set(z); c.position.set((-px(camX)+sx)*z,(-px(camY)+sy)*z); }
  glFachada(); glPiso();
  const o=ctx; ctx=NGL.ectx; ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,NGL.ent.width,NGL.ent.height); ctx.setTransform(DPR*z,0,0,DPR*z,0,0); NGL.pinta=true; ctx.save(); ctx.translate(-px(camX)+sx,-px(camY)+sy); nwCosas(L); ctx.restore(); NGL.pinta=false; ctx=o; NGL.entT.source.update();
  /* luz */
  if(amb){ const p=nwYo(); NGL.luces.push({x:(nwCx(p)-camX)*z,y:(nwCy(p)-camY)*z,r:190*z,c:0xffe2b0,a:.34,solo:true});
    NGL.luzF.tint=(Math.round(amb[0]*255)<<16)|(Math.round(amb[1]*255)<<8)|Math.round(amb[2]*255); NGL.luces.forEach((l,i)=>glSuave(NGL.luzP,i,l.x/4,l.y/4,l.r*1.5/4,l.c,Math.min(1,l.a*1.35))); glSobran(NGL.luzP,NGL.luces.length); NGL.R.render({container:NGL.luzC,target:NGL.luzT,clear:true}); }
  const f=!!amb; if(NGL.conF!==f){ NGL.conF=f; NGL.mundo.filters=f?[NGL.filtro]:null; NGL.entS.filters=f?[NGL.filtroP]:null; }
  let n=0; for(const l of NGL.luces) if(!l.solo) glSuave(NGL.brillos,n++,l.x,l.y,l.r,l.c,l.a*(amb?.5:.4)); glSobran(NGL.brillos,n);
  NGL.R.render(NGL.raiz);
  /* encima, en el lienzo de siempre: regla, números y marcador */
  ctx.clearRect(0,0,W,H); if(NAW.modo!=='juego'&&NAW.modo!=='final'){ ctx.save(); ctx.translate(-Math.round(camX),-Math.round(camY)); nwRegla(); ctx.restore(); nwNumeros(); } if(z===1) nwHud();
  /* si la computadora no alcanza, apaga adornos antes de que se note */
  const t=performance.now(), d=t-(NGL.t0||t); NGL.t0=t; if(d<200) NGL.lento=NGL.lento*.98+d*.02; if(NGL.fino&&NGL.lento>27&&frame-(NGL.f0??=frame)>240){ NGL.fino=false; NGL.f0=frame; NGL.lento=0; nwNitidez(false); }
  else if(!NGL.fino&&NGL.lento>30&&frame-NGL.f0>300&&NAW.modo!=='final'&&!NGL.fija) glApaga('va lento');
}

/* ---------- el final del nivel 4: la cámara se aleja y se ve la iglesia entera ---------- */
const NW_FINAL=430;
function glFinal(){
  if(NAW.modo!=='final'){ NGL.zoom=1; return; }
  const k=Math.min(1,(frame-NAW.finT)/300), e=k*k*(3-2*k), alto=(NW_FA.alto+3)*T, z1=H/alto; NGL.zoom=Math.exp(Math.log(z1)*e); NAW.obra=Math.min(99,NAW.obra+.2);
  const cx=NAW.fin0[0]+(12*T-NAW.fin0[0])*e, y1=(GH-2)*T-NW_FA.alto*T-T, cy=NAW.fin0[1]+(y1+alto/2-NAW.fin0[1])*e; camX=cx-W/2/NGL.zoom; camY=cy-H/2/NGL.zoom;
}
const nwGana=finishLevel;
finishLevel=function(...a){
  if(!NGL.ok||!level.iglesia||NAW.modo==='final') return nwGana(...a);
  const lv=level; NAW.modo='final'; NAW.finT=frame; NAW.fin0=[camX+W/2,camY+H/2]; $('nwMarco').classList.add('final'); sfx('win');
  setTimeout(()=>{ $('nwMarco').classList.remove('final'); if(level===lv&&NAW.modo==='final') nwGana(...a); },NW_FINAL*1000/60);
};
