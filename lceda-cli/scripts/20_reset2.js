// 20_reset2.js - batch wipe wires/flags then re-position every component
const MOVES = {
  J1: [140, 150], D1: [280, 150], U3: [520, 150],
  C1: [700, 220], C2: [700, 120], C3: [820, 220], C4: [820, 120],
  R1: [960, 150], LED1: [1100, 150],
  R2: [140, 330], R3: [140, 440], C5: [300, 330],
  C15: [140, 600], C16: [140, 690],
  Y1: [560, 730], C6: [450, 730], C7: [670, 730],
  R4: [620, 620], C8: [620, 540], SW1: [620, 450],
  R5: [1000, 700],
  C9: [820, 760], C10: [900, 760], C11: [980, 760], C12: [1060, 760],
  C13: [820, 690], C14: [900, 690],
  J2: [900, 120], J3: [1060, 120]
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(1200);

const wireIds = (await eda.sch_PrimitiveWire.getAll()).map((w) => w.getState_PrimitiveId());
if (wireIds.length) await eda.sch_PrimitiveWire.delete(wireIds);

const flagIds = [];
for (const c of await eda.sch_PrimitiveComponent.getAll()) {
  const id = c.getState_PrimitiveId();
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  if (pins.length === 1) flagIds.push(id);
}
if (flagIds.length) await eda.sch_PrimitiveComponent.delete(flagIds);
await sleep(800);

const comps = await eda.sch_PrimitiveComponent.getAll();
const seen = [];
for (const c of comps) {
  const des = c.getState_Designator ? c.getState_Designator() : '';
  if (!MOVES[des]) continue;
  const [x, y] = MOVES[des];
  await eda.sch_PrimitiveComponent.modify(c.getState_PrimitiveId(), { x, y });
  seen.push(des);
}
await sleep(1500);

const out = [];
for (const c of await eda.sch_PrimitiveComponent.getAll()) {
  const des = c.getState_Designator ? c.getState_Designator() : '';
  const id = c.getState_PrimitiveId();
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  out.push({ des, id, x: c.getState_X(), y: c.getState_Y(),
    pins: pins.map((p) => [String(p.pinNumber), p.x, p.y]) });
}
return { wiresDeleted: wireIds.length, flagsDeleted: flagIds.length, moved: seen.length,
  notMoved: Object.keys(MOVES).filter((d) => !seen.includes(d)),
  wiresLeft: (await eda.sch_PrimitiveWire.getAll()).length,
  onePinLeft: out.filter((c) => c.pins.length === 1).length, comps: out };
