const out = {};
out.pourProto = Object.getOwnPropertyNames(Object.getPrototypeOf(eda.pcb_PrimitivePour));
out.pouredProto = Object.getOwnPropertyNames(Object.getPrototypeOf(eda.pcb_PrimitivePoured));
out.createSig = String(eda.pcb_PrimitivePour.create).slice(0, 900);
return out;
