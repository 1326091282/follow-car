const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};
await eda.dmt_EditorControl.openDocument('8e8b7627eea1c36c');
await sleep(1000);
const comps = await eda.pcb_PrimitiveComponent.getAll();
out.comps = [];
for (const c of comps) {
  let d = {};
  try { d = { id: c.getState_PrimitiveId(), des: c.getState_Designator(), name: c.getState_Name ? c.getState_Name() : null, layer: c.getState_Layer(), x: c.getState_X(), y: c.getState_Y(), rot: c.getState_Rotation(), w: c.getState_Width && c.getState_Width(), h: c.getState_Height && c.getState_Height() }; } catch (e) { d = { err: String(e) }; }
  out.comps.push(d);
}
const lines = await eda.pcb_PrimitiveLine.getAll();
out.lineLayers = {};
for (const l of lines) { const ly = l.getState_Layer(); out.lineLayers[ly] = (out.lineLayers[ly] || 0) + 1; }
out.lineSample = lines.slice(0, 4).map((l) => ({ layer: l.getState_Layer(), net: l.getState_Net && l.getState_Net(), line: l.getState_Line && l.getState_Line() }));
const nets = await eda.pcb_Net.getAllNets();
out.nets = nets.map((n) => n.net);
out.pads = await (async () => { const ps = await eda.pcb_PrimitivePad.getAll(); return ps.length; })();
return out;
