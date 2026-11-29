// 28_reset3.js - wipe wires/flags (batch with fallback), reposition parts
const MOVES = {
  J1: [140, 150], D1: [280, 150], U3: [520, 150],
  C1: [700, 220], C2: [700, 120], C3: [820, 220], C4: [820, 120],
  R1: [960, 150], LED1: [1100, 150],
  R2: [140, 340], R3: [140, 450], C5: [300, 340],
  C15: [140, 600], C16: [140, 690],
  Y1: [560, 730], C6: [450, 730], C7: [670, 730],
  R4: [620, 620], C8: [620, 540], SW1: [620, 450],
  R5: [940, 640],
  C9: [760, 700], C11: [900, 700], C13: [1040, 700],
  C10: [760, 760], C12: [900, 760], C14: [1040, 760],
  J2: [900, 120], J3: [1060, 120]
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = [];
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(2500);

async function destroy(kind, ids) {
  if (!ids.length) return { kind, n: 0 };
  const api = kind === 'wire' ? eda.sch_PrimitiveWire : eda.sch_PrimitiveComponent;
  try { await api.delete(ids); log.push(kind + ': batch ok'); return { kind, n: ids.length, mode: 'batch' }; }
  catch (e) { log.push(kind + ': batch failed ' + e.message); }
  let n = 0;
  for (const id of ids) { try { await api.delete(id); n++; } catch (e) { log.push('single fail ' + id); } }
  return { kind, n, mode: 'single' };
}

const wireIds = (await eda.sch_PrimitiveWire.getAll()).map((w) => w.getState_PrimitiveId());
const r1 = await destroy('wire', wireIds);
await sleep(600);

const flagIds = [];
for (const c of await eda.sch_PrimitiveComponent.getAll()) {
  const id = c.getState_PrimitiveId();
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  if (pins.length === 1) flagIds.push(id);
}
const r2 = await destroy('comp', flagIds);
await sleep(600);

const moved = [];
for (const c of await eda.sch_PrimitiveComponent.getAll()) {
  const des = c.getState_Designator ? c.getState_Designator() : '';
  const t = MOVES[des];
  if (!t) continue;
  await eda.sch_PrimitiveComponent.modify(c.getState_PrimitiveId(), { x: t[0], y: t[1] });
  moved.push(des);
}
await sleep(1200);

const comps = [];
for (const c of await eda.sch_PrimitiveComponent.getAll()) {
  const des = c.getState_Designator ? c.getState_Designator() : '';
  const id = c.getState_PrimitiveId();
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  comps.push({ des, id, x: c.getState_X(), y: c.getState_Y(),
    pins: pins.map((p) => [String(p.pinNumber), p.x, p.y]) });
}
return { wires: r1, flags: r2, log,
  wiresLeft: (await eda.sch_PrimitiveWire.getAll()).length,
  compsLeft: comps.length,
  movedOk: moved.length, notMoved: Object.keys(MOVES).filter((d) => !moved.includes(d)),
  dump: comps };
