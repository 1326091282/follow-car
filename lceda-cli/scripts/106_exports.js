const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const D = 'D:/Software/嘉立创EDA/projects/UWB跟随小车/export/';
const out = {};
const save = async (key, name, make) => {
  try {
    const f = await make();
    out[key] = { size: f && f.size, name: f && f.name, type: f && f.type };
    if (f) out[key].saved = await eda.sys_FileSystem.saveFileToFileSystem(D + name, f, name, true);
  } catch (e) { out[key] = 'ERR ' + String(e && e.message ? e.message : e); }
};
await save('gerber', 'UWB标签_Gerber.zip', () => eda.pcb_ManufactureData.getGerberFile('UWB标签_Gerber'));
await save('pnp', 'UWB标签_坐标.xlsx', () => eda.pcb_ManufactureData.getPickAndPlaceFile('UWB标签_坐标', 'xlsx', 'mm'));
await save('pdf', 'UWB标签_PCB.pdf', () => eda.pcb_ManufactureData.getPdfFile('UWB标签_PCB'));
return out;
