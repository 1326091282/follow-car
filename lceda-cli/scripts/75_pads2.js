const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('8e8b7627eea1c36c');
await sleep(600);
const pads = await eda.pcb_PrimitivePad.getAll();
return pads.map((p) => ({ id: p.getState_PrimitiveId(), n: p.getState_PadNumber(), net: p.getState_Net(), x: p.getState_X(), y: p.getState_Y(), layer: p.getState_Layer(), pad: p.getState_Pad() }));
