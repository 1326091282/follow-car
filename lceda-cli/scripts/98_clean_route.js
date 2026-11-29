const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { sig: String(eda.pcb_Document.clearRouting).slice(0, 200) };
out.clr = await eda.pcb_Document.clearRouting();
await sleep(1500);
out.lines = (await eda.pcb_PrimitiveLine.getAll()).length;
out.vias = (await eda.pcb_PrimitiveVia.getAll()).length;
out.start = await eda.pcb_Document.startAutoRouting({ layers: [1, 2] });
return out;
