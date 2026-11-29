const comps = await eda.pcb_PrimitiveComponent.getAll();
const pads = await eda.pcb_PrimitivePad.getAll();
return {
  compProto: Object.getOwnPropertyNames(Object.getPrototypeOf(comps[0])),
  padProto: Object.getOwnPropertyNames(Object.getPrototypeOf(pads[0])),
};
