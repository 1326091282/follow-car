const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};
try { out.open = await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7'); } catch (e) { out.open = 'ERR ' + String(e && e.message ? e.message : e); }
await sleep(2500);
const f = await eda.sch_ManufactureData.getNetlistFile('UWB标签_sch_netlist', 'Protel2');
out.size = f && f.size;
out.saved = await eda.sys_FileSystem.saveFileToFileSystem('D:/Software/嘉立创EDA/projects/UWB跟随小车/export/UWB标签_sch_netlist.net', f, 'UWB标签_sch_netlist.net', true);
return out;
