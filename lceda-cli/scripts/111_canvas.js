const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};
const tab = await eda.dmt_EditorControl.openDocument('8e8b7627eea1c36c');
out.tab = tab;
await sleep(2500);
try { out.zoom = await eda.dmt_EditorControl.zoomToAllPrimitives(); } catch (e) { out.zoom = 'ERR ' + String(e && e.message ? e.message : e); }
await sleep(1500);
try {
  const f = await eda.dmt_EditorControl.getCurrentRenderedAreaImage(tab);
  out.type = typeof f; out.size = f && f.size; out.name = f && f.name;
  if (f) out.saved = await eda.sys_FileSystem.saveFileToFileSystem('D:/Software/嘉立创EDA/projects/UWB跟随小车/export/UWB标签_PCB.png', f, 'UWB标签_PCB.png', true);
} catch (e) { out.err = String(e && e.message ? e.message : e); }
return out;
