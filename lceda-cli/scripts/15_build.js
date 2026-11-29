// 15_build.js - place stubs + power flags / net labels for the whole design
const NETS = {
  'U1.1': '3V3', 'U1.5': 'HSE_IN', 'U1.6': 'HSE_OUT', 'U1.7': 'NRST', 'U1.8': 'GND',
  'U1.9': '3V3', 'U1.11': 'BAT_SENSE', 'U1.14': 'SPI_CSN', 'U1.15': 'SPI_CLK',
  'U1.16': 'SPI_MISO', 'U1.17': 'SPI_MOSI', 'U1.18': 'UWB_IRQ', 'U1.19': 'UWB_RSTN',
  'U1.21': 'UWB_WAKEUP', 'U1.23': 'GND', 'U1.24': '3V3', 'U1.30': 'UART_TX',
  'U1.31': 'UART_RX', 'U1.34': 'SWDIO', 'U1.35': 'GND', 'U1.36': '3V3',
  'U1.37': 'SWCLK', 'U1.44': 'BOOT0', 'U1.47': 'GND', 'U1.48': '3V3',
  'U2.2': 'UWB_WAKEUP', 'U2.3': 'UWB_RSTN', 'U2.5': '3V3', 'U2.6': '3V3', 'U2.7': '3V3',
  'U2.8': 'GND', 'U2.16': 'GND', 'U2.17': 'SPI_CSN', 'U2.18': 'SPI_MOSI',
  'U2.19': 'SPI_MISO', 'U2.20': 'SPI_CLK', 'U2.22': 'UWB_IRQ', 'U2.24': 'GND',
  'J1.1': 'VBAT_IN', 'J1.2': 'GND',
  'D1.1': 'VIN', 'D1.2': 'VBAT_IN',
  'U3.1': 'VIN', 'U3.2': 'GND', 'U3.3': 'VIN', 'U3.5': '3V3',
  'R1.1': '3V3', 'R1.2': 'LED_A',
  'LED1.1': 'LED_A', 'LED1.2': 'GND',
  'R2.1': 'VIN', 'R2.2': 'BAT_SENSE',
  'R3.1': 'BAT_SENSE', 'R3.2': 'GND',
  'R4.1': 'NRST', 'R4.2': '3V3',
  'R5.1': 'BOOT0', 'R5.2': 'GND',
  'C1.1': 'GND', 'C1.2': 'VIN', 'C2.1': 'GND', 'C2.2': 'VIN',
  'C3.1': 'GND', 'C3.2': '3V3', 'C4.1': 'GND', 'C4.2': '3V3',
  'C5.1': 'GND', 'C5.2': 'BAT_SENSE',
  'C6.1': 'HSE_IN', 'C6.2': 'GND', 'C7.1': 'HSE_OUT', 'C7.2': 'GND',
  'C8.1': 'NRST', 'C8.2': 'GND',
  'C9.1': 'GND', 'C9.2': '3V3', 'C10.1': 'GND', 'C10.2': '3V3',
  'C11.1': 'GND', 'C11.2': '3V3', 'C12.1': 'GND', 'C12.2': '3V3',
  'C13.1': 'GND', 'C13.2': '3V3', 'C14.1': 'GND', 'C14.2': '3V3',
  'C15.1': 'GND', 'C15.2': '3V3', 'C16.1': 'GND', 'C16.2': '3V3',
  'Y1.1': 'HSE_IN', 'Y1.2': 'GND', 'Y1.3': 'HSE_OUT', 'Y1.4': 'GND',
  'SW1.1': 'NRST', 'SW1.2': 'NRST', 'SW1.3': 'GND', 'SW1.4': 'GND',
  'J2.1': '3V3', 'J2.2': 'SWDIO', 'J2.3': 'SWCLK', 'J2.4': 'GND',
  'J3.1': '3V3', 'J3.2': 'UART_TX', 'J3.3': 'UART_RX', 'J3.4': 'GND'
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(1500);

// 1. designators for the two probe components
await eda.sch_PrimitiveComponent.modify('c29ce450c51547a6', { designator: 'U1' });
await eda.sch_PrimitiveComponent.modify('37b5e4c38566c307', { designator: 'U2' });

// 2. index components and pins
const comps = await eda.sch_PrimitiveComponent.getAll();
const byDes = {};
for (const c of comps) {
  const des = c.getState_Designator ? c.getState_Designator() : '';
  if (!des || !/^[A-Z]+\d+$/.test(des)) continue;
  const id = c.getState_PrimitiveId();
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  byDes[des] = {
    id,
    x: c.getState_X(),
    y: c.getState_Y(),
    pins: pins.map((p) => ({ n: String(p.pinNumber), x: p.x, y: p.y }))
  };
}

// 3. all pin coordinates for collision detection
const allPins = [];
for (const des of Object.keys(byDes)) {
  for (const p of byDes[des].pins) allPins.push({ des, n: p.n, x: p.x, y: p.y });
}

const LENGTHS = [45, 105, 165];
function pickStub(px, py, side) {
  for (const L of LENGTHS) {
    const x2 = px + side * L;
    let bad = allPins.some((p) => p.x !== px && p.y === py && (x2 - p.x) * side >= 0 && (p.x - px) * side > 0);
    // endpoint must not sit on another pin
    bad = bad || allPins.some((p) => p.x === x2 && p.y === py && !(p.x === px && p.y === py));
    if (!bad) return { x2, L };
  }
  return { x2: px + side * 225, L: 225 };
}

const collisions = [];
const created = { wires: 0, flags: 0, labels: 0 };
const failed = [];
const expect = [];

for (const key of Object.keys(NETS)) {
  const [des, pinNo] = key.split('.');
  const comp = byDes[des];
  if (!comp) { failed.push({ key, why: 'no component' }); continue; }
  const pin = comp.pins.find((p) => p.n === pinNo);
  if (!pin) { failed.push({ key, why: 'no pin' }); continue; }
  const net = NETS[key];
  const side = pin.x < comp.x ? -1 : 1;
  const stub = pickStub(pin.x, pin.y, side);
  try {
    const w = await eda.sch_PrimitiveWire.create([[pin.x, pin.y, stub.x2, pin.y]]);
    created.wires++;
    const wid = w.getState_PrimitiveId ? w.getState_PrimitiveId() : null;
    if (net === '3V3' || net === 'GND') {
      const flag = await eda.sch_PrimitiveComponent.createNetFlag(
        net === 'GND' ? 'Ground' : 'Power', net, stub.x2, pin.y, 0
      );
      created.flags++;
      if (flag && flag.getState_Net && flag.getState_Net() !== net) {
        collisions.push({ key, note: 'flag net mismatch', got: flag.getState_Net() });
      }
    } else {
      await eda.sch_PrimitiveAttribute.createNetLabel(stub.x2, pin.y, net);
      created.labels++;
    }
    expect.push({ key, wid, net });
  } catch (e) {
    failed.push({ key, why: String(e && e.message ? e.message : e) });
  }
}

await sleep(1500);
// 4. read back net names of the created wires
const check = [];
for (const e of expect) {
  try {
    const w = await eda.sch_PrimitiveWire.get(e.wid);
    const got = w && w.getState_Net ? w.getState_Net() : null;
    if (got !== e.net) check.push({ key: e.key, want: e.net, got });
  } catch (err) {
    check.push({ key: e.key, want: e.net, got: 'ERR ' + String(err) });
  }
}

return { created, failed, mismatched: check, compCount: Object.keys(byDes).length, pinTotal: allPins.length };
