const D = 'D:/Software/嘉立创EDA/projects/UWB跟随小车/export/';
const out = {};
const t0 = Date.now();
const f = await eda.pcb_ManufactureData.getGerberFile('UWB标签_Gerber');
out.ms = Date.now() - t0;
out.size = f && f.size; out.name = f && f.name; out.type = f && f.type;
if (f) out.saved = await eda.sys_FileSystem.saveFileToFileSystem(D + 'UWB标签_Gerber.zip', f, 'UWB标签_Gerber.zip', true);
return out;
