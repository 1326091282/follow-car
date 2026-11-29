const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};
await eda.pcb_Document.save();
await sleep(2000);
out.sig = String(eda.pcb_Drc.check).slice(0, 300);
try {
  const d = await eda.pcb_Drc.check(true, false, true);
  out.groups = (Array.isArray(d) ? d : (d && d.value) || []).map((g) => ({ name: g.name, count: (g.list || []).length, sample: (g.list || []).slice(0, 3).map((e) => e.explanation && e.explanation.str ? e.explanation.str : (e.name || '')) }));
} catch (e) { out.err = String(e && e.message ? e.message : e); }
return out;
