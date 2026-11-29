const all = await eda.pcb_PrimitiveComponent.getAll();
const c = all[0];
const proto = Object.getOwnPropertyNames(Object.getPrototypeOf(c));
return { n: all.length, proto };
