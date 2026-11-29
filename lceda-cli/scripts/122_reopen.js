const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};
out.tab = await eda.dmt_EditorControl.openDocument('8e8b7627eea1c36c');
await sleep(3000);
try { out.comps = (await eda.pcb_PrimitiveComponent.getAll()).length; } catch (e) { out.err = String(e && e.message ? e.message : e); }
try { out.pads = (await eda.pcb_PrimitivePad.getAll()).length; } catch (e) { out.err2 = String(e && e.message ? e.message : e); }
return out;
