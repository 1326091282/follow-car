const d = await eda.pcb_Drc.check(true, false, true);
const arr = Array.isArray(d) ? d : (d && d.value) || [];
const out = arr.map((g) => ({
  name: g.name,
  items: (g.list || []).map((e) => ({
    type: e.errorType, rule: e.ruleName, obj: e.obj1 && e.obj1.suffix, net: e.net,
    str: e.explanation && e.explanation.str,
    pos: e.pos,
  })),
}));
return out;
