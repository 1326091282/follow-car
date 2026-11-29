const ids = { BU03: '37b5e4c38566c307', STM32: 'c29ce450c51547a6' };
const out = {};
for (const [k, id] of Object.entries(ids)) {
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  out[k] = pins.map((p) => ({
    n: p.pinNumber,
    name: p.getState_PinName ? p.getState_PinName() : null,
    x: p.x,
    y: p.y,
    noConnect: p.noConnected
  }));
}
return out;
