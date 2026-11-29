const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const D = 'D:/Software/嘉立创EDA/projects/UWB跟随小车/export/';
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(9000);
const drc = await eda.sch_Drc.check(true, false, true);
const f = await eda.sch_ManufactureData.getNetlistFile('UWB标签_netlist_final', 'Protel2');
const nSaved = await eda.sys_FileSystem.saveFileToFileSystem(D + 'UWB标签_netlist_final.net', f, 'UWB标签_netlist_final.net', true);
const png = await eda.sch_ManufactureData.getPngFile('UWB标签_原理图', { width: 2400 });
const pSaved = await eda.sys_FileSystem.saveFileToFileSystem(D + 'UWB标签_原理图.png', png, 'UWB标签_原理图.png', true);
const csv = await eda.sch_ManufactureData.getBomFile('UWB标签_BOM', 'csv');
const cSaved = await eda.sys_FileSystem.saveFileToFileSystem(D + 'UWB标签_BOM.csv', csv, 'UWB标签_BOM.csv', true);
const xls = await eda.sch_ManufactureData.getBomFile('UWB标签_BOM', 'xlsx');
const xSaved = await eda.sys_FileSystem.saveFileToFileSystem(D + 'UWB标签_BOM.xlsx', xls, 'UWB标签_BOM.xlsx', true);
const saved = await eda.sch_Document.save();
return {
  drcCount: drc.length, drcTypes: drc.map((d) => d.type + ':' + d.rule),
  netlist: { size: f.size, nSaved }, png: { size: png.size, pSaved },
  bom: { csv: csv.size, cSaved, xlsx: xls.size, xSaved }, saved
};
