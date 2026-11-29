const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(1500);
const comps = await eda.sch_PrimitiveComponent.getAll();
const c = comps[0];
const proto = Object.getOwnPropertyNames(Object.getPrototypeOf(c)).filter((k) => /^getState_|^get[A-Z]/.test(k));
const own = Object.keys(c);
return { count: comps.length, proto, own, sample: { des: c.getState_Designator && c.getState_Designator(), x: c.getState_X && c.getState_X(), y: c.getState_Y && c.getState_Y() } };
