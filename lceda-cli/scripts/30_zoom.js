await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await new Promise((r) => setTimeout(r, 1500));
await eda.dmt_EditorControl.zoomToAllPrimitives();
return 'zoomed';
