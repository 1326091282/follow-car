const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('8e8b7627eea1c36c');
await sleep(600);
const out = {};
const pl = await eda.pcb_PrimitivePolyline.getAll();
out.polylines = pl.map((p) => ({ id: p.getState_PrimitiveId(), layer: p.getState_Layer(), net: p.getState_Net && p.getState_Net(), line: p.getState_Line && p.getState_Line(), polyline: p.getState_Polyline && p.getState_Polyline() }));
const lines = await eda.pcb_PrimitiveLine.getAll();
out.lines = lines.map((l) => ({ layer: l.getState_Layer(), net: l.getState_Net && l.getState_Net(), line: l.getState_Line && l.getState_Line() })).slice(0, 10);
const strs = await eda.pcb_PrimitiveString.getAll();
out.strings = strs.map((s) => ({ layer: s.getState_Layer(), text: s.getState_Text && s.getState_Text() })).slice(0, 10);
try { out.drc = await eda.pcb_Drc.check(true, false, true); } catch (e) { out.drc = 'ERR ' + String(e && e.message ? e.message : e); }
return out;
