const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};
try { await eda.sch_Document.save(); out.save = 'ok'; } catch (e) { out.save = 'ERR ' + e.message; }
await sleep(2000);
try { out.drc = await eda.sch_Drc.check(true, false, true); } catch (e) { out.drc = 'ERR ' + (e && e.message ? e.message : e); }
return out;
