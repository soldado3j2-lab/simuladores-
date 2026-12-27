// Carga las reglas sin navegador.
const fs=require('fs'),path=require('path'),d=path.join(__dirname,'../src/js/');
module.exports=new Function(['01-niveles.js','05-niveles-auto.js','06-listo.js','02-logica.js','07-dificil-mando.js','08-dificil-auto.js'].map(f=>fs.readFileSync(d+f,'utf8').replace('"use strict";','')).join('\n')+
 '\nreturn{NIVELES,MUNDOS,nuevo,simular,iniciarTecla,pasoTecla,contar,DT,celda,turnoAuto,iniciarAuto,av,en,es,G,V,K,mv,sa,re,HQ,TODO,MUEVE,SINSALTO,ab,ce,jb,gm,pa,Re,sl,pi,Si,SN,At,Y,O,SiC,SNC,EH,so,listoDe,traer,OTRAS,PROVS,RUTA,DIFIC,resume}')();
