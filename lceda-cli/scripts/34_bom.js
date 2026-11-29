const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { files: {} };
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(1500);
for (const fmt of ['csv', 'xlsx']) {
  try {
    const f = await eda.sch_ManufactureData.getBomFile('UWB标签_BOM', fmt);
    const ext = fmt === 'xlsx' ? 'xlsx' : 'csv';
    const path = 'D:/Software/嘉立创EDA/projects/UWB跟随小车/export/UWB标签_BOM.' + ext;
    const saved = await eda.sys_FileSystem.saveFileToFileSystem(path, f, 'UWB标签_BOM.' + ext, true);
    let head = null;
    if (fmt === 'csv' && f && f.text) head = (await f.text()).slice(0, 1200);
    out.files[fmt] = { name: f && f.name, size: f && f.size, saved, head };
  } catch (e) { out.files[fmt] = { error: String(e && e.message ? e.message : e) }; }
}
return out;
