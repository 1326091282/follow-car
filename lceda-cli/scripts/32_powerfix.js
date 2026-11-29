// 32_powerfix.js - relocate the power section off the title block and re-stub it
const MOVES = {
  J1: [420, 350], D1: [540, 350], U3: [700, 350], R1: [900, 350], LED1: [1040, 350],
  C1: [420, 270], C2: [520, 270], C3: [700, 270], C4: [800, 270],
  J2: [940, 270], J3: [1080, 270]
};
const NETS = {
  'J1.1': 'VBAT_IN', 'J1.2': 'GND',
  'D1.1': 'VIN', 'D1.2': 'VBAT_IN',
  'U3.1': 'VIN', 'U3.2': 'GND', 'U3.3': 'VIN', 'U3.5': '3V3',
  'R1.1': '3V3', 'R1.2': 'LED_A',
  'LED1.1': 'LED_A', 'LED1.2': 'GND',
  'C1.1': 'GND', 'C1.2': 'VIN', 'C2.1': 'GND', 'C2.2': 'VIN',
  'C3.1': 'GND', 'C3.2': '3V3', 'C4.1': 'GND', 'C4.2': '3V3',
  'J2.1': '3V3', 'J2.2': 'SWDIO', 'J2.3': 'SWCLK', 'J2.4': 'GND',
  'J3.1': '3V3', 'J3.2': 'UART_TX', 'J3.3': 'UART_RX', 'J3.4': 'GND'
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(2000);

async function snapshot() {
  const comps = {}, all = [];
  for (const c of await eda.sch_PrimitiveComponent.getAll()) {
    const des = c.getState_Designator ? c.getState_Designator() : '';
    if (!/^[A-Z]+\d+$/.test(des)) continue;
    const id = c.getState_PrimitiveId();
    const pins = (await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id)).map((p) => ({
      n: String(p.pinNumber), x: p.x, y: p.y
    }));
    comps[des] = { id, x: c.getState_X(), y: c.getState_Y(), pins };
    for (const p of pins) all.push({ des, x: p.x, y: p.y });
  }
  return { comps, all };
}

let { comps } = await snapshot();
// collect old pin coords of the parts being moved
const oldPts = [];
for (const des of Object.keys(MOVES)) {
  for (const p of comps[des].pins) oldPts.push(p.x + ',' + p.y);
}
const oldSet = new Set(oldPts);

// delete wires touching those pins
const wireDel = [];
for (const w of await eda.sch_PrimitiveWire.getAll()) {
  const line = w.getState_Line();
  const pts = [[line[0], line[1]], [line[2], line[3]]];
  if (pts.some((p) => oldSet.has(p[0] + ',' + p[1]))) wireDel.push(w.getState_PrimitiveId());
}
if (wireDel.length) await eda.sch_PrimitiveWire.delete(wireDel);

// delete power/ground flags sitting on those pins
const flagDel = [];
for (const c of await eda.sch_PrimitiveComponent.getAll()) {
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(c.getState_PrimitiveId());
  if (pins.length === 1 && oldSet.has(pins[0].x + ',' + pins[0].y)) flagDel.push(c.getState_PrimitiveId());
}
if (flagDel.length) await eda.sch_PrimitiveComponent.delete(flagDel);
await sleep(600);

for (const c of await eda.sch_PrimitiveComponent.getAll()) {
  const des = c.getState_Designator ? c.getState_Designator() : '';
  if (!MOVES[des]) continue;
  await eda.sch_PrimitiveComponent.modify(c.getState_PrimitiveId(), { x: MOVES[des][0], y: MOVES[des][1] });
}
await sleep(1200);

const snap = await snapshot();
comps = snap.comps;
const allPins = snap.all;

function stubLength(px, py, side, base) {
  let nearest = Infinity;
  for (const p of allPins) {
    if (p.y !== py || p.x === px) continue;
    const d = (p.x - px) * side;
    if (d > 0 && d < nearest) nearest = d;
  }
  const maxL = nearest === Infinity ? 200 : nearest / 2 - 5;
  const L = Math.min(base, maxL);
  return L >= 8 ? L : 8;
}

const plan = [], issues = [];
for (const key of Object.keys(NETS)) {
  const [des, pinNo] = key.split('.');
  const comp = comps[des];
  if (!comp) { issues.push(key + ': comp'); continue; }
  const pin = comp.pins.find((p) => p.n === pinNo);
  if (!pin) { issues.push(key + ': pin'); continue; }
  const side = pin.x < comp.x ? -1 : 1;
  const base = Math.round(pin.y / 10) % 2 === 0 ? 40 : 85;
  const L = stubLength(pin.x, pin.y, side, base);
  plan.push({ key, net: NETS[key], x1: pin.x, y1: pin.y, x2: pin.x + side * L });
}
const bad = [];
for (let i = 0; i < plan.length; i++) for (let j = i + 1; j < plan.length; j++) {
  const a = plan[i], b = plan[j];
  if (a.y1 !== b.y1) continue;
  const a1 = Math.min(a.x1, a.x2), a2 = Math.max(a.x1, a.x2);
  const b1 = Math.min(b.x1, b.x2), b2 = Math.max(b.x1, b.x2);
  if (a1 <= b2 && b1 <= a2) bad.push([a.key, b.key, a.y1]);
}
if (bad.length) return { aborted: true, bad, issues, wireDel: wireDel.length, flagDel: flagDel.length };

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
  } catch (e) { errors.push(s.key + ': ' + e.message); }
}
await sleep(1200);
return { aborted: false, wireDel: wireDel.length, flagDel: flagDel.length, wires, flags, labels, errors, issues,
  totalWires: (await eda.sch_PrimitiveWire.getAll()).length };
