const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(9000);
const r = await eda.sch_Drc.check(true, false, true);
return { keys: Object.keys(r || {}), r };
