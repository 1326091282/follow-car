const LIB = '0819f05c4eef4c71ace90d822a990e87';
const BU03 = { libraryType: '3', libraryUuid: LIB, uuid: 'b4c5f724982b45239f9f66e1b355b7d4' };
const STM = { libraryType: '3', libraryUuid: LIB, uuid: 'accfc2f6010745268febab2459577079' };

await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await new Promise((r) => setTimeout(r, 2000));

async function place(lib, x, y, rot) {
  const c = await eda.sch_PrimitiveComponent.create(lib, x, y, undefined, rot, false, true, true);
  const id = c.getState_PrimitiveId();
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  return {
    id,
    x,
    y,
    rot,
    pins: pins.map((p) => ({ n: p.pinNumber, name: p.name, x: p.x, y: p.y }))
  };
}

const a = await place(BU03, 300, 500, 0);
const b = await place(STM, 900, 500, 0);
return { bu03: a, stm32: b };
