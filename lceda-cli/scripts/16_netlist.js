await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await new Promise((r) => setTimeout(r, 1500));
let out = {};
try {
  const f = await eda.sch_ManufactureData.getNetlistFile('UWB标签_netlist', 'Protel2');
  out.name = f && f.name; out.size = f && f.size;
  const txt = f && f.text ? await f.text() : null;
  out.head = txt ? txt.slice(0, 4000) : null;
  out.ok_uri = await eda.sys_FileSystem.saveFileToFileSystem(
    'D:/Software/嘉立创EDA/projects/UWB跟随小车/export/UWB标签_netlist.net', f, 'UWB标签_netlist.net', true);
} catch (e) {
  out.error = String(e && e.message ? e.message : e);
}
return out;
