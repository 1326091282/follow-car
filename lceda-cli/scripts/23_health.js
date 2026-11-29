const r = { info: null, docs: null, wires: null, comps: null, createTest: null };
try { r.info = await eda.dmt_Project.getCurrentProjectInfo(); } catch (e) { r.info = 'ERR ' + e.message; }
try { r.wires = (await eda.sch_PrimitiveWire.getAll()).length; } catch (e) { r.wires = 'ERR ' + e.message; }
try { r.comps = (await eda.sch_PrimitiveComponent.getAll()).length; } catch (e) { r.comps = 'ERR ' + e.message; }
try { const w = await eda.sch_PrimitiveWire.create([60, 60, 120, 60]); r.createTest = w ? w.getState_PrimitiveId() : 'null'; } catch (e) { r.createTest = 'ERR ' + e.message; }
return r;
