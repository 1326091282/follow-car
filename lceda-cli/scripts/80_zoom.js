const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('8e8b7627eea1c36c');
await sleep(1200);
try { await eda.pcb_Document.zoomToBoardOutline(); } catch (e) {}
await sleep(800);
return { ok: true };
