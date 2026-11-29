const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(9000);
const drc = await eda.sch_Drc.check(true, false, true);
const f = await eda.sch_ManufactureData.getNetlistFile('UWB标签_netlist_v3', 'Protel2');
const saved = await eda.sys_FileSystem.saveFileToFileSystem('D:/Software/嘉立创EDA/projects/UWB跟随小车/export/UWB标签_netlist_v3.net', f, 'UWB标签_netlist_v3.net', true);
const png = await eda.sch_ManufactureData.getPngFile('UWB标签_原理图', { width: 2400 });
const wpng = await eda.sys_FileSystem.saveFileToFileSystem('D:/Software/嘉立创EDA/projects/UWB跟随小车/export/UWB标签_原理图.png', png, 'UWB标签_原理图.png', true);
return { drcCount: drc.length, drcTypes: drc.map((d) => d.type + ':' + d.rule), netlist: { size: f.size, saved }, png: { size: png.size, wpng } };
