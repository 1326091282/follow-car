const out = {};
out.lines = (await eda.pcb_PrimitiveLine.getAll()).length;
out.vias = (await eda.pcb_PrimitiveVia.getAll()).length;
out.pads = (await eda.pcb_PrimitivePad.getAll()).length;
out.comps = (await eda.pcb_PrimitiveComponent.getAll()).length;
out.pours = await (async () => { try { return (await eda.pcb_PrimitivePour.getAll()).length; } catch (e) { return 'ERR ' + (e && e.message); } })();
const ls = await eda.pcb_PrimitiveLine.getAll();
out.lineProto = ls.length ? Object.getOwnPropertyNames(Object.getPrototypeOf(ls[0])) : null;
return out;
