// 21_build2.js - conflict-free stubs + net flags / labels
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

const byDes = {};
const allPins = [];
for (const c of await eda.sch_PrimitiveComponent.getAll()) {
  const des = c.getState_Designator ? c.getState_Designator() : '';
  if (!/^[A-Z]+\d+$/.test(des)) continue;
  const id = c.getState_PrimitiveId();
  const pins = (await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id)).map((p) => ({
    n: String(p.pinNumber), x: p.x, y: p.y
  }));
  byDes[des] = { id, x: c.getState_X(), y: c.getState_Y(), pins };
  for (const p of pins) allPins.push({ des, x: p.x, y: p.y });
}

function stubLength(px, py, side, base) {
  let nearest = Infinity;
  for (const p of allPins) {
    if (p.y !== py || p.x === px) continue;
    const d = (p.x - px) * side;
    if (d > 0 && d < nearest) nearest = d;
  }
  let maxL = nearest === Infinity ? 200 : nearest / 2 - 5;
  const L = Math.min(base, maxL);
  return L >= 8 ? L : 8;
}

const plan = [];
const issues = [];
for (const key of Object.keys(NETS)) {
  const [des, pinNo] = key.split('.');
  const comp = byDes[des];
  if (!comp) { issues.push({ key, why: 'component missing' }); continue; }
  const pin = comp.pins.find((p) => p.n === pinNo);
  if (!pin) { issues.push({ key, why: 'pin missing' }); continue; }
  const side = pin.x < comp.x ? -1 : 1;
  const base = Math.round(pin.y / 10) % 2 === 0 ? 40 : 85;
  const L = stubLength(pin.x, pin.y, side, base);
  plan.push({ key, net: NETS[key], x1: pin.x, y1: pin.y, x2: pin.x + side * L, L });
}

// pairwise sanity: no two stubs may share a collinear span on the same y
const bad = [];
for (let i = 0; i < plan.length; i++) {
  for (let j = i + 1; j < plan.length; j++) {
    const a = plan[i], b = plan[j];
    if (a.y1 !== b.y1) continue;
    const a1 = Math.min(a.x1, a.x2), a2 = Math.max(a.x1, a.x2);
    const b1 = Math.min(b.x1, b.x2), b2 = Math.max(b.x1, b.x2);
    if (a1 <= b2 && b1 <= a2) bad.push([a.key, b.key, a.y1, a1, a2, b1, b2]);
  }
}
if (bad.length) return { aborted: true, bad, issues };

let wires = 0, flags = 0, labels = 0;
const errors = [];
for (const s of plan) {
  try {
    await eda.sch_PrimitiveWire.create([s.x1, s.y1, s.x2, s.y1]);
    wires++;
    if (s.net === '3V3' || s.net === 'GND') {
      await eda.sch_PrimitiveComponent.createNetFlag(s.net === 'GND' ? 'Ground' : 'Power', s.net, s.x2, s.y1, 0);
      flags++;
    } else {
      await eda.sch_PrimitiveAttribute.createNetLabel(s.x2, s.y1, s.net);
      labels++;
    }
  } catch (e) {
    errors.push({ key: s.key, err: String(e && e.message ? e.message : e) });
  }
}
await sleep(1500);
return { aborted: false, wires, flags, labels, errors, issues,
  lens: plan.reduce((m, s) => (m[s.L] = (m[s.L] || 0) + 1, m), {}) };
