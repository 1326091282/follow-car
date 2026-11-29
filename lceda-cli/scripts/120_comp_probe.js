const all = await eda.pcb_PrimitiveComponent.getAll();
const c = all[0];
const proto = Object.getOwnPropertyNames(Object.getPrototypeOf(c));
const getters = proto.filter((n) => n.startsWith('getState_') || n.startsWith('get'));
const vals = {};
for (const g of getters) {
  try {
    if (typeof c[g] !== 'function') continue;
    const v = c[g]();
    if (v === null || typeof v !== 'object' || Array.isArray(v)) vals[g] = v;
  } catch (e) { vals[g] = 'ERR'; }
}
return { proto, vals };
