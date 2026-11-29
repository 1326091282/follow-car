const lines = await eda.pcb_PrimitiveLine.getAll();
const vias = await eda.pcb_PrimitiveVia.getAll();
const L = lines.map((l) => {
  const s = l.getState ? null : null;
  return { id: l.getState_PrimitiveId(), net: l.getState_Net(), layer: l.getState_Layer(), width: l.getState_LineWidth ? l.getState_LineWidth() : null, line: l.getState_Line ? l.getState_Line() : null };
});
const V = vias.map((v) => ({ id: v.getState_PrimitiveId(), net: v.getState_Net(), x: v.getState_X(), y: v.getState_Y(), hole: v.getState_Hole ? v.getState_Hole() : null, pad: v.getState_Pad ? v.getState_Pad() : null }));
return { L, V };
