/* Carga la simulación (sin pantalla) en Node, con los mismos archivos que van en el HTML */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "..");
exports.cargar = () => {
  const m = path.join(R, "motor"); if (!fs.existsSync(path.join(m, "codigo.js"))) { console.error("Falta motor/: corre primero  python -I tools/sacar_motor.py <solo-arduino.html>"); process.exit(1); }
  const js = ["motor/motor.js", "motor/codigo.js", "motor/componentes.js", "src/js/10-piezas.js", "src/js/20-programas.js", "src/js/22-bloques.js", "src/js/25-circuito.js", "src/js/26-compartir.js", "src/js/30-pistas.js", "src/js/40-fisica.js", "src/js/42-sumo.js", "src/js/45-corte.js", "src/js/50-robot3d.js", "src/js/55-misiones.js"].map((f) => fs.readFileSync(path.join(R, f), "utf8")).join("\n");
  /* Una función y no un contexto de vm: ahí dentro las variables globales son mucho más lentas */
  return new Function("module", "require", js.replace(/^"use strict";/gm, "") + "\n;return {PIEZAS,GIROS,PROGRAMAS,PISTAS,PRESUPUESTO,COLORES,RANGOS,limpiarRobot,costo,fichaDe,sensoresDe,programaDe,codigoIno,pistaLista,Corredor,correrSolo,ESTILO,robot3d,cortar,CORTES,area2,icono,colocar3d,MISIONES,Combate,Luchador,pelear,RIVALES_S,SUMO_R,empacar,desempacar,porQueNo,mideDistancia,deSumo,medidas,pasosDe,etDrv,faltaEnMision,ARENAS,limpiarProg,limpiarCables,cablesBase,circuitoDe,revisar,esPropio,ejemploProg,programaDe,PIEZAS_C,existePunto,cuentaBloques,igualProg,Codigo,Arduino};")();
};
