const out = {};
out.manuf = Object.getOwnPropertyNames(Object.getPrototypeOf(eda.pcb_ManufactureData)).filter((k) => k !== 'constructor');
out.ray = Object.getOwnPropertyNames(Object.getPrototypeOf(eda.pcb_RayTracerEngine)).filter((k) => k !== 'constructor');
out.drc = Object.getOwnPropertyNames(Object.getPrototypeOf(eda.pcb_Drc)).filter((k) => k !== 'constructor');
return out;
