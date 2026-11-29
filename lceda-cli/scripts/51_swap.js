// 51_swap.js - replace 0603 passives + new connectors, wipe wires/flags
const LIB = '0819f05c4eef4c71ace90d822a990e87';
const NEW = {"C1": "100e6b2c593341ec83b27186e327c41a", "C3": "100e6b2c593341ec83b27186e327c41a", "C16": "100e6b2c593341ec83b27186e327c41a", "C12": "9d6a8d9b94504b8e8615128aa8b87628", "C14": "fb9e75d463b048c4a7f74481ec77b652", "C6": "ad1b2fdc99ef4ce998dd40fce460c2d4", "C7": "ad1b2fdc99ef4ce998dd40fce460c2d4", "C2": "ac7072e4a0764739a31216c96ed3c9cc", "C4": "ac7072e4a0764739a31216c96ed3c9cc", "C5": "ac7072e4a0764739a31216c96ed3c9cc", "C8": "ac7072e4a0764739a31216c96ed3c9cc", "C9": "ac7072e4a0764739a31216c96ed3c9cc", "C10": "ac7072e4a0764739a31216c96ed3c9cc", "C11": "ac7072e4a0764739a31216c96ed3c9cc", "C13": "ac7072e4a0764739a31216c96ed3c9cc", "C15": "ac7072e4a0764739a31216c96ed3c9cc", "R1": "18db11499a04403ba8c98e2f7a687fbc", "R2": "40ff282b3d594c33b798d1707d8406cb", "R3": "40ff282b3d594c33b798d1707d8406cb", "R4": "b948db94476e4027ac8953235755ec96", "R5": "b948db94476e4027ac8953235755ec96", "J1": "1dfd3d18fae949d884f3df4a782343d1", "J2": "22c3d0060c984f5f8b79583672f43a2a", "J3": "22c3d0060c984f5f8b79583672f43a2a"};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(1500);
const out = { steps: [] };

// 1. wires
const wids = (await eda.sch_PrimitiveWire.getAll()).map((w) => w.getState_PrimitiveId());
if (wids.length) await eda.sch_PrimitiveWire.delete(wids);
out.steps.push({ wiresDeleted: wids.length });
await sleep(800);

// 2. flags + catalog
const byDes = {};
const flagIds = [];
for (const c of await eda.sch_PrimitiveComponent.getAll()) {
  const id = c.getState_PrimitiveId();
  const des = c.getState_Designator ? c.getState_Designator() : '';
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  if (pins.length === 1) { flagIds.push(id); continue; }
  if (/^[A-Z]+[0-9]+$/.test(des)) byDes[des] = { id, x: c.getState_X(), y: c.getState_Y() };
}
if (flagIds.length) await eda.sch_PrimitiveComponent.delete(flagIds);
out.steps.push({ flagsDeleted: flagIds.length, catalog: Object.keys(byDes).length });
await sleep(800);

// 3. delete parts to swap
const targets = Object.keys(NEW).filter((k) => byDes[k]);
const pos = {};
targets.forEach((k) => { pos[k] = { x: byDes[k].x, y: byDes[k].y }; });
await eda.sch_PrimitiveComponent.delete(targets.map((k) => byDes[k].id));
out.steps.push({ deleted: targets.length });
await sleep(1500);

// 4. create new parts
const created = [], failed = [];
for (const k of targets) {
  try {
    const lib = { libraryType: '3', libraryUuid: LIB, uuid: NEW[k] };
    const c = await eda.sch_PrimitiveComponent.create(lib, pos[k].x, pos[k].y, undefined, 0, false, true, true);
    if (!c) { failed.push(k + ':null'); continue; }
    await eda.sch_PrimitiveComponent.modify(c.getState_PrimitiveId(), { designator: k });
    created.push(k);
  } catch (e) { failed.push(k + ':' + String(e && e.message ? e.message : e)); }
}
await sleep(2000);
out.steps.push({ created: created.length, failed });

// 5. dump
const dump = [];
for (const c of await eda.sch_PrimitiveComponent.getAll()) {
  const id = c.getState_PrimitiveId();
  const des = c.getState_Designator ? c.getState_Designator() : '';
  if (!/^[A-Z]+[0-9]+$/.test(des)) continue;
  const pins = (await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id))
    .map((p) => String(p.pinNumber) + '@' + p.x + ',' + p.y);
  dump.push(des + '|' + c.getState_X() + ',' + c.getState_Y() + '|' + pins.join(' '));
}
out.dump = dump;
return out;
