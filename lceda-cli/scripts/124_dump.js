const comps = await eda.pcb_PrimitiveComponent.getAll();
const pads = await eda.pcb_PrimitivePad.getAll();
const c = comps.map((x) => ({ id: x.getState_PrimitiveId(), des: x.getState_Designator(), fp: x.getState_Footprint(), layer: x.getState_Layer(), x: x.getState_X(), y: x.getState_Y(), rot: x.getState_Rotation() }));
const p = pads.map((x) => ({ id: x.getState_PrimitiveId(), num: x.getState_PadNumber(), net: x.getState_Net(), layer: x.getState_Layer(), x: x.getState_X(), y: x.getState_Y(), pad: x.getState_Pad() }));
return { comps: c, pads: p };
