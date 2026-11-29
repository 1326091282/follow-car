const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(1500);
try {
  const f = await eda.sch_ManufactureData.getPngFile('UWB标签_原理图', { width: 2400 });
  out.name = f && f.name; out.size = f && f.size; out.type = f && f.type;
  if (f) {
    out.saved = await eda.sys_FileSystem.saveFileToFileSystem(
      'D:/Software/嘉立创EDA/projects/UWB跟随小车/export/UWB标签_原理图.png', f, 'UWB标签_原理图.png', true);
  }
} catch (e) { out.error = String(e && e.message ? e.message : e); }
return out;
