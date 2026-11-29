const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(8000);
const f = await eda.sch_ManufactureData.getNetlistFile('UWB标签_netlist_v2', 'Protel2');
const saved = await eda.sys_FileSystem.saveFileToFileSystem(
  'D:/Software/嘉立创EDA/projects/UWB跟随小车/export/UWB标签_netlist_v2.net', f, 'UWB标签_netlist_v2.net', true);
return { name: f.name, size: f.size, saved };
