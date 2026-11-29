const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(2000);
const saved = await eda.sch_Document.save();
const png = await eda.sch_ManufactureData.getPngFile('UWB标签_原理图', { width: 2400 });
const w = await eda.sys_FileSystem.saveFileToFileSystem('D:/Software/嘉立创EDA/projects/UWB跟随小车/export/UWB标签_原理图.png', png, 'UWB标签_原理图.png', true);
return { saved, size: png.size, wrote: w };
