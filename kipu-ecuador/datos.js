// Lo usa build.py: escribe los niveles como datos ya calculados, sin soluciones ni recorridos de prueba, para el archivo de los estudiantes.
const T=require('./tests/cargar.js'),FUERA=['sol','bot','guion'];
const limpio=l=>{l.v.forEach((v,i)=>T.nuevo(l,i));/* deja puesto el límite de turnos */const o={res:T.resume(l)};for(const k in l)if(!FUERA.includes(k))o[k]=l[k];
 (function ver(q,r){if(typeof q==='function'||q===undefined||q!==q)throw Error('dato que no se puede guardar en '+l.id+': '+r);if(q&&typeof q==='object')for(const k in q)if(q[k]!==undefined)ver(q[k],r+'.'+k)})(o,'');return o};
const D={DIFIC:T.DIFIC,MUNDOS:T.MUNDOS,PROVS:T.PROVS,RUTA:T.RUTA,NIVELES:T.NIVELES.map(limpio),OTRAS:Object.fromEntries(Object.entries(T.OTRAS).map(([k,v])=>[k,v.map(limpio)]))};
process.stdout.write(Object.entries(D).map(([k,v])=>`const ${k}=${JSON.stringify(v)};`).join('\n')+'\n');
