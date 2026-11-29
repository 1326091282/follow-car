const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('8e8b7627eea1c36c');
await sleep(600);
const pl = await eda.pcb_PrimitivePolyline.getAll();
const p = pl[0];
const o = { proto: Object.getOwnPropertyNames(Object.getPrototypeOf(p)) };
for (const k of o.proto) { if (/^getState_/.test(k)) { try { o[k] = p[k](); } catch (e) { o[k] = 'ERR'; } } }
return o;
