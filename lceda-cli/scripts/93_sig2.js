const out = {};
out.lineCreate = String(eda.pcb_PrimitiveLine.create).slice(0, 700);
out.lineProto = Object.getOwnPropertyNames(Object.getPrototypeOf(eda.pcb_PrimitiveLine));
out.projInfo = await (async () => { try { return await eda.dmt_Project.getCurrentProjectInfo(); } catch (e) { return 'ERR ' + e; } })();
try { out.documents = await eda.dmt_EditorControl.getDocumentList(); } catch (e) { out.documents = 'ERR ' + String(e && e.message ? e.message : e); }
return out;
