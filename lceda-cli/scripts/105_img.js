const out = {};
try {
  const r = await eda.pcb_RayTracerEngine.exportImage();
  out.type = typeof r; out.ctor = r && r.constructor && r.constructor.name;
  out.keys = r && typeof r === 'object' ? Object.keys(r).slice(0, 10) : null;
  out.str = typeof r === 'string' ? r.slice(0, 120) : String(r).slice(0, 200);
  out.size = r && r.size;
} catch (e) { out.err = String(e && e.message ? e.message : e); }
return out;
