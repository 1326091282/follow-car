const out = {};
out.client = eda.sys_Environment.isClient();
out.halfOffline = eda.sys_Environment.isHalfOfflineMode();
out.version = eda.sys_Environment.getEditorCurrentVersion();
try {
  const p = await eda.dmt_Project.getCurrentProjectInfo();
  out.project = { uuid: p.uuid, friendlyName: p.friendlyName, name: p.name, description: p.description };
  out.data = (p.data || []).map((b) => ({
    name: b.name,
    pcb: b.pcb && b.pcb.uuid,
    schematics: (b.schematic ? [b.schematic] : []).map((s) => ({
      name: s.name,
      pages: (s.page || []).map((pg) => ({ name: pg.name, uuid: pg.uuid }))
    }))
  }));
} catch (e) {
  out.projectError = String(e && e.message ? e.message : e);
}
try {
  out.projectsPaths = await eda.sys_FileSystem.getProjectsPaths();
  out.edaPath = await eda.sys_FileSystem.getEdaPath();
} catch (e) {
  out.fsError = String(e && e.message ? e.message : e);
}
return out;
