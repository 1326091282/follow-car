const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};
try { out.ratlines = (await eda.pcb_Document.getRatlines()).length; } catch (e) { out.ratlines = 'ERR ' + String(e && e.message ? e.message : e); }
out.comps = (await eda.pcb_PrimitiveComponent.getAll()).length;
out.pads = (await eda.pcb_PrimitivePad.getAll()).length;
out.lines = (await eda.pcb_PrimitiveLine.getAll()).length;
out.vias = (await eda.pcb_PrimitiveVia.getAll()).length;
const d = await eda.pcb_Drc.check(true, false, true);
const arr = Array.isArray(d) ? d : (d && d.value) || [];
let total = 0; const gs = [];
for (const g of arr) { let n = 0; for (const sub of (g.list || [])) n += (sub.list || []).length; if (n) gs.push(g.name + ':' + n); total += n; }
out.drcTotal = total; out.drcGroups = gs;
try {
  const f = await eda.pcb_ManufactureData.getNetlistFile('UWB标签_pcb_netlist', 'Protel2');
  out.netSize = f && f.size;
  if (f) out.saved = await eda.sys_FileSystem.saveFileToFileSystem('D:/Software/嘉立创EDA/projects/UWB跟随小车/export/UWB标签_pcb_netlist.net', f, 'UWB标签_pcb_netlist.net', true);
} catch (e) { out.netErr = String(e && e.message ? e.message : e); }
return out;
