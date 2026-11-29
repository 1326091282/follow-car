const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('8e8b7627eea1c36c');
await sleep(600);
const out = {};
try { out.start = await eda.pcb_Document.startAutoLayout(); } catch (e) { out.start = 'ERR ' + String(e && e.message ? e.message : e); }
await sleep(4000);
try { out.status = out.start && out.start.jobId ? await eda.pcb_Document.getAutoJobStatus(out.start.jobId) : null; } catch (e) { out.status = 'ERR ' + String(e && e.message ? e.message : e); }
return out;
