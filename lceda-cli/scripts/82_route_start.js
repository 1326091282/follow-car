const out = {};
try { out.start = await eda.pcb_Document.startAutoRouting({ layers: [1, 2] }); } catch (e) { out.start = 'ERR ' + String(e && e.message ? e.message : e); }
return out;
