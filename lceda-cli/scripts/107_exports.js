const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const D = 'D:/Software/嘉立创EDA/projects/UWB跟随小车/export/';
const out = {};
out.open = await eda.dmt_EditorControl.openDocument('8e8b7627eea1c36c');
await sleep(3000);
const save = async (key, name, make) => {
  try {
    const f = await make();
    out[key] = { size: f && f.size, name: f && f.name, type: f && f.type, truthy: !!f };
    if (f) out[key].saved = await eda.sys_FileSystem.saveFileToFileSystem(D + name, f, name, true);
  } catch (e) { out[key] = 'ERR ' + String(e && e.message ? e.message : e); }
};
await save('pdf', 'UWB标签_PCB.pdf', () => eda.pcb_ManufactureData.getPdfFile('UWB标签_PCB'));
await save('pnp', 'UWB标签_坐标.xlsx', () => eda.pcb_ManufactureData.getPickAndPlaceFile('UWB标签_坐标', 'xlsx', 'mm'));
return out;
