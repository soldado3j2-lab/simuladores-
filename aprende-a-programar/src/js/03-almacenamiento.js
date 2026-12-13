"use strict";
/* =========================================================
   ALMACENAMIENTO
   ========================================================= */
const SKEY='robomisiones_v1';
let store={done:{},code:{},robot:[[],[]],robotH:[[],[]],robotB:[[],[]],robotF:[[],[]],robotC:[[],[]],robot2:[[],[]],frival:'basic',rival:'patrol',vars:[],sound:true,teacher:false};
try{const s=JSON.parse(localStorage.getItem(SKEY)||'null'); if(s) store=Object.assign(store,s);}catch(e){}
function save(){try{localStorage.setItem(SKEY,JSON.stringify(store));}catch(e){}}
if(!Array.isArray(store.robot)||store.robot.length<2) store.robot=[[],[]];
if(!Array.isArray(store.robotH)||store.robotH.length<2) store.robotH=[[],[]];
if(!Array.isArray(store.robotB)||store.robotB.length<2) store.robotB=[[],[]];
if(!Array.isArray(store.robotF)||store.robotF.length<2) store.robotF=[[],[]];
if(!Array.isArray(store.robotC)||store.robotC.length<2) store.robotC=[[],[]];
if(!Array.isArray(store.robot2)||store.robot2.length<2) store.robot2=[[],[]];
if(!Array.isArray(store.vars)) store.vars=[];
if(store.v!==3){
  if(!store.robot[0].length&&!store.robot[1].length){
    for(const id of ['m8','m7','m6','m5','m4','m3','m2','m1']){const c=store.code[id]; if(c&&((c[0]||[]).length||(c[1]||[]).length)){store.robot=JSON.parse(JSON.stringify(c)); break;}}
  }
  for(const id of ['m1','m2','m3','m4','m5','m6','m7','m8']) delete store.code[id];
  store.v=3; save();
}

let _uid=Date.now()%100000;
const uid=()=>'b'+(_uid++).toString(36);

