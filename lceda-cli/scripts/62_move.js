// 62_move.js - relocate C5/J2/J3, then rebuild all stubs
const NETS = {"J1.1": "VBAT_IN", "D1.2": "VBAT_IN", "J1.2": "GND", "U3.2": "GND", "C1.1": "GND", "C2.1": "GND", "C3.1": "GND", "C4.1": "GND", "LED1.2": "GND", "R3.2": "GND", "C5.1": "GND", "C15.1": "GND", "C16.1": "GND", "Y1.4": "GND", "Y1.2": "GND", "C6.2": "GND", "C7.2": "GND", "R5.2": "GND", "J2.4": "GND", "J3.4": "GND", "C9.1": "GND", "C10.1": "GND", "C11.1": "GND", "C12.1": "GND", "C13.1": "GND", "C14.1": "GND", "C8.2": "GND", "SW1.3": "GND", "SW1.4": "GND", "U1.8": "GND", "U1.23": "GND", "U1.35": "GND", "U1.47": "GND", "U2.8": "GND", "U2.16": "GND", "U2.24": "GND", "D1.1": "VIN", "U3.1": "VIN", "U3.3": "VIN", "C1.2": "VIN", "C2.2": "VIN", "R2.1": "VIN", "U3.5": "3V3", "C3.2": "3V3", "C4.2": "3V3", "R1.1": "3V3", "C15.2": "3V3", "C16.2": "3V3", "J2.1": "3V3", "J3.1": "3V3", "C9.2": "3V3", "C10.2": "3V3", "C11.2": "3V3", "C12.2": "3V3", "C13.2": "3V3", "C14.2": "3V3", "R4.2": "3V3", "U1.1": "3V3", "U1.9": "3V3", "U1.24": "3V3", "U1.36": "3V3", "U1.48": "3V3", "U2.5": "3V3", "U2.6": "3V3", "U2.7": "3V3", "R1.2": "LED_A", "LED1.1": "LED_A", "R2.2": "BAT_SENSE", "R3.1": "BAT_SENSE", "C5.2": "BAT_SENSE", "U1.11": "BAT_SENSE", "Y1.1": "HSE_IN", "C6.1": "HSE_IN", "U1.5": "HSE_IN", "Y1.3": "HSE_OUT", "C7.1": "HSE_OUT", "U1.6": "HSE_OUT", "R5.1": "BOOT0", "U1.44": "BOOT0", "J2.2": "SWDIO", "U1.34": "SWDIO", "J2.3": "SWCLK", "U1.37": "SWCLK", "J3.2": "UART_TX", "U1.30": "UART_TX", "J3.3": "UART_RX", "U1.31": "UART_RX", "R4.1": "NRST", "C8.1": "NRST", "SW1.2": "NRST", "SW1.1": "NRST", "U1.7": "NRST", "U1.14": "SPI_CSN", "U2.17": "SPI_CSN", "U1.15": "SPI_CLK", "U2.20": "SPI_CLK", "U1.16": "SPI_MISO", "U2.19": "SPI_MISO", "U1.17": "SPI_MOSI", "U2.18": "SPI_MOSI", "U1.18": "UWB_IRQ", "U2.22": "UWB_IRQ", "U1.19": "UWB_RSTN", "U2.3": "UWB_RSTN", "U1.21": "UWB_WAKEUP", "U2.2": "UWB_WAKEUP"};
const MOVES = {"C5": [240, 300]};
const BASE_OVERRIDE = { J1: 30, J2: 30, J3: 30 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(1500);

const readComps = async () => {
  const byDes = {}, flagIds = [];
  for (const c of await eda.sch_PrimitiveComponent.getAll()) {
    const id = c.getState_PrimitiveId();
    const des = c.getState_Designator ? c.getState_Designator() : '';
    const nm = c.getState_Name ? String(c.getState_Name()) : '';
    const pins = (await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id)).map((p) => ({
      n: String(p.pinNumber), x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100
    }));
    if (pins.length === 1 && (nm === '3V3' || nm === 'GND')) { flagIds.push(id); continue; }
    if (/^[A-Z]+[0-9]+$/.test(des)) byDes[des] = { id, x: c.getState_X(), y: c.getState_Y(), pins };
  }
  return { byDes, flagIds };
};

const a = await readComps();
const moved = [];
for (const des of Object.keys(MOVES)) {
  if (!a.byDes[des]) continue;
  await eda.sch_PrimitiveComponent.modify(a.byDes[des].id, { x: MOVES[des][0], y: MOVES[des][1] });
  moved.push(des);
}
await sleep(1200);

const wids = (await eda.sch_PrimitiveWire.getAll()).map((w) => w.getState_PrimitiveId());
if (wids.length) await eda.sch_PrimitiveWire.delete(wids);
if (a.flagIds.length) await eda.sch_PrimitiveComponent.delete(a.flagIds);
await sleep(1200);

const { byDes } = await readComps();
const allPins = [];
for (const des of Object.keys(byDes)) for (const p of byDes[des].pins) allPins.push({ des, x: p.x, y: p.y });

function stubLength(px, py, side, base) {
  let nearest = Infinity;
  for (const p of allPins) {
    if (p.y !== py || p.x === px) continue;
    const d = (p.x - px) * side;
    if (d > 0 && d < nearest) nearest = d;
  }
  const maxL = nearest === Infinity ? 200 : nearest / 2 - 5;
  const L = Math.min(base, maxL);
  return L >= 8 ? Math.round(L * 100) / 100 : 8;
}

const plan = [], issues = [];
for (const key of Object.keys(NETS)) {
  const [des, pinNo] = key.split('.');
  const comp = byDes[des];
  if (!comp) { issues.push(key + ':comp'); continue; }
  const pin = comp.pins.find((p) => p.n === pinNo);
  if (!pin) { issues.push(key + ':pin'); continue; }
  const side = pin.x < comp.x ? -1 : 1;
  const base = BASE_OVERRIDE[des] || (Math.round(pin.y / 10) % 2 === 0 ? 40 : 85);
  plan.push({ key, net: NETS[key], x1: pin.x, y1: pin.y, x2: pin.x + side * stubLength(pin.x, pin.y, side, base) });
}
const bad = [];
for (let i = 0; i < plan.length; i++) {
  for (let j = i + 1; j < plan.length; j++) {
    const p = plan[i], q = plan[j];
    if (p.y1 !== q.y1) continue;
    const p1 = Math.min(p.x1, p.x2), p2 = Math.max(p.x1, p.x2);
    const q1 = Math.min(q.x1, q.x2), q2 = Math.max(q.x1, q.x2);
    if (p1 <= q2 && q1 <= p2) bad.push([p.key, q.key, p.y1]);
  }
}
if (bad.length) return { aborted: true, bad, issues, moved };

let wires = 0, flags = 0, labels = 0;
const errors = [];
for (const s of plan) {
  try {
    await eda.sch_PrimitiveWire.create([s.x1, s.y1, s.x2, s.y1]);
    wires++;
    if (s.net === '3V3' || s.net === 'GND') {
      await eda.sch_PrimitiveComponent.createNetFlag(s.net === 'GND' ? 'Ground' : 'Power', s.net, s.x2, s.y1, 0);
      flags++;
    } else { await eda.sch_PrimitiveAttribute.createNetLabel(s.x2, s.y1, s.net); labels++; }
  } catch (e) { errors.push(s.key + ':' + String(e && e.message ? e.message : e)); }
}
await sleep(1500);
await eda.sch_Document.save();
return { aborted: false, moved, wires, flags, labels, errors, issues };
