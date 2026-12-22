"use strict";
/* =========================================================
   ALMACENAMIENTO
   ========================================================= */
const SKEY='robomisiones_v1';   // progreso del invitado (nunca cambia de forma)
let SKEY_ACTUAL=SKEY;            // la clave que usa save(): la del invitado o la de una cuenta (robomisiones_u_<usuario>)
const ROBOTS=['robot','robotH','robotB','robotF','robotC','robot2','robotM','robotK'];
function storeBase(){return {done:{},code:{},robot:[[],[]],robotH:[[],[]],robotB:[[],[]],robotF:[[],[]],robotC:[[],[]],robot2:[[],[]],robotM:[[],[]],robotK:[[],[]],frival:'basic',rival:'patrol',vars:[],sound:true,teacher:false};}
// completa un store guardado (o null) con los campos que falten y aplica la migración a v:3
function normalizar(s){
  const st=Object.assign(storeBase(), s&&typeof s==='object'?s:{});
  if(!s) st.v=3;
  if(!st.done||typeof st.done!=='object') st.done={};
  if(!st.code||typeof st.code!=='object') st.code={};
  for(const k of ROBOTS) if(!Array.isArray(st[k])||st[k].length<2) st[k]=[[],[]];
  if(!Array.isArray(st.vars)) st.vars=[];
  if(!st.prog||typeof st.prog!=='object'||Array.isArray(st.prog)) st.prog={};
  if(!st.caidas||typeof st.caidas!=='object'||Array.isArray(st.caidas)) st.caidas={};
  if(st.v!==3){
    if(!st.robot[0].length&&!st.robot[1].length){
      for(const id of ['m8','m7','m6','m5','m4','m3','m2','m1']){const c=st.code[id]; if(c&&((c[0]||[]).length||(c[1]||[]).length)){st.robot=JSON.parse(JSON.stringify(c)); break;}}
    }
    for(const id of ['m1','m2','m3','m4','m5','m6','m7','m8']) delete st.code[id];
    st.v=3; st._migrado=true;
  }
  // diciembre 2026: la Pradera pasó de 8 misiones cortas a niveles largos (p1, p2, pc)
  const D=st.done;
  if(['m1','m2','m3','m4','m5','m6','m7','m8'].some(k=>D[k])) D.p1=true;
  if(D.m7||D.m8||D.b1){D.p2=true; D.pc=true;}
  // y la Cueva, el Hielo y la Fábrica, a Nivel 1, Nivel 2 y cooperativo
  for(const [viejos,fin,n1,resto] of [[['c1','c2','c4','c5'],'c5','ca',['cb','cc']],[['h1','h2','m10','h4','h3'],'h3','ha',['hb','hc']],[['f1','f2','f4','f5'],'f5','fa',['fb','fc']]]){
    if(viejos.some(k=>D[k])) D[n1]=true;
    if(D[fin]||D[{ca:'b2',ha:'b3',fa:'b4'}[n1]]) for(const k of [n1,...resto]) D[k]=true;
  }
  if(!st.est||typeof st.est!=='object') st.est={};
  st.teacher=typeof PROFE!=='undefined'&&PROFE===true;   // un alumno no puede abrir todo: solo la versión profe (profe.js)
  return st;
}
function leerStore(clave){try{return JSON.parse(localStorage.getItem(clave)||'null');}catch(e){return null;}}
function guardarLocal(){try{localStorage.setItem(SKEY_ACTUAL,JSON.stringify(store));}catch(e){}}
function save(){
  if(SKEY_ACTUAL!==SKEY) store._t=Date.now();   // en una cuenta: hora del último cambio (para mezclar con otra PC)
  guardarLocal();
  if(typeof alGuardar==='function') alGuardar();   // 16-cuentas.js: marca «pendiente de subir»
}
// cambia el progreso en uso (al entrar o salir de una cuenta)
function usarStore(clave){SKEY_ACTUAL=clave; store=normalizar(leerStore(clave)); if(store._migrado){delete store._migrado; save();}}
let store=normalizar(leerStore(SKEY));
if(store._migrado){delete store._migrado; save();}

let _uid=Date.now()%100000;
const uid=()=>'b'+(_uid++).toString(36);

