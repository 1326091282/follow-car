const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};
await eda.dmt_EditorControl.openDocument('8e8b7627eea1c36c');
await sleep(800);
const names = (o) => { try { return Object.getOwnPropertyNames(o); } catch (e) { return ['ERR ' + e]; } };
out.pcbDocOwn = names(eda.pcb_Document);
out.pcbDocProto = names(Object.getPrototypeOf(eda.pcb_Document));
out.edaOwn = Object.keys(eda).filter((k) => /^(pcb|dmt)_/.test(k));
try { out.dmtPcb = names(eda.dmt_Pcb); } catch (e) { out.dmtPcb = 'ERR'; }
try { out.dmtBoard = names(eda.dmt_Board); } catch (e) { out.dmtBoard = 'ERR'; }
return out;
