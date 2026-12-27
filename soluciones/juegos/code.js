/* Code Island del alumno: todo abierto y cada misión con su solución en el editor. SOLS lo pone build.mjs */
isUnlocked = () => true;
{
  const abre = openLevel;
  openLevel = function (lv, i) {
    abre(lv, i); const sol = lv && SOLS[GAME + "/" + lv.id]; if (!sol) return;
    const R = robotOf(); R[0] = []; R[1] = []; R[2] = []; store.code[lv.id] = [[], [], []];
    const donde = usesRobot(lv) && lv.zone !== "nivel" ? R : store.code[lv.id];
    sol.forEach((pl, p) => pl.forEach((s, k) => donde[p].push({ id: uid(), x: 20, y: 20 + k * 120, blocks: s.map(buildSpec) })));
    save(); renderWorkspace();
  };
}
renderCourses();
