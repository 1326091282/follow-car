return { comps: (await eda.pcb_PrimitiveComponent.getAll()).length, cur: await (async () => { try { return await eda.dmt_EditorControl.getCurrentDocumentInfo(); } catch (e) { return 'ERR'; } })() };
