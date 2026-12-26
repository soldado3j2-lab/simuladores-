// Juega un nivel con mando siguiendo un guion: una acción a la vez.
// [i,'ir',x,z] camina · [i,'salta',x,z] · [i,'m','teclas',eje,hasta] mantiene teclas · [i,'t',tecla,cuadros] un toque; sin cuadros, espera a que todo se quede quieto · ['f',S=>…] espera
module.exports=T=>(L,progs,seg=30,vi=0)=>{const S=T.nuevo(L,vi);T.iniciarTecla(S,progs);let gano=false;const p=()=>{if(T.pasoTecla(S))gano=true;return gano};
 const tm=(i,t,d)=>{const h=progs[i].find(h=>h.t==='K'&&h.b[0]&&h.b[0].t===t&&(!d||h.b[0].d===d)&&h.b.filter(n=>n.t==='mv').length<2);return h?h.k:'-'};
 for(const[n,g]of L.guion.entries()){let f=0;S.teclas.clear();const lim=seg*60;
  if(g[0]==='f'){while(!g[1](S)&&f++<lim)if(p())break;if(f>=lim)return{r:'no',n,S};continue}
  const[i,k,a,c,v]=g,b=S.bots[i];
  if(k==='t'){S.teclas.add(a);for(let j=0;j<4;j++)p();S.teclas.clear();if(c)for(let j=0;j<c;j++)p();else{let q=0;while(q<20&&f++<lim&&!gano){p();q=S.hilos.flat().length||S.msgs.length?0:q+1}}continue}
  if(k==='x'){for(let j=0;j<30;j++)p();continue}
  if(k==='m'){const s=Math.sign(v-b[c])||1;while((v-b[c])*s>.05&&f++<900){S.teclas.clear();for(const q of a.split(' '))S.teclas.add(q);if(p())break}S.teclas.clear();for(let j=0;j<25&&!gano;j++)p();if(f>=900)return{r:'no',n,S};continue}
  let sube=0;for(;f<900;f++){S.teclas.clear();const dx=a-b.x,dz=c-b.z,lx=Math.abs(dx)<.07,lz=Math.abs(dz)<.07;if(k==='salta'&&!sube){S.teclas.add(tm(i,'sa'));if(!b.suelo)sube=1}if(lx&&lz&&b.suelo&&(k==='ir'||sube))break;if(!lx)S.teclas.add(tm(i,'mv',dx>0?'der':'izq'));if(!lz)S.teclas.add(tm(i,'mv',dz<0?'fon':'fre'));if(p())break}
  S.teclas.clear();for(let j=0;j<6&&!gano;j++)p();if(f>=900)return{r:'no',n,S}}
 for(let j=0;j<120&&!gano;j++)p();return{r:gano?'win':'no',S,n:'fin',t:S.t}};
