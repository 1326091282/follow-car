// 52_rebuild.js - full rebuild: 31 parts + stubs from netlist map
const LIB = '0819f05c4eef4c71ace90d822a990e87';
const U = {
 "STM32": "accfc2f6010745268febab2459577079",
 "BU03": "b4c5f724982b45239f9f66e1b355b7d4",
 "ME6211": "8cc8873679704d30867fa271a1ce3933",
 "SS14": "aec4ac79b04d4e29a06e43e39bfe1172",
 "XTAL": "619fe290c37c4d1a976801aedd13bff7",
 "SW": "34d064e47b164304a82d056d012916de",
 "LED": "044668f4d8a64015bfbf32f95a0f5c4c",
 "J_XH": "1dfd3d18fae949d884f3df4a782343d1",
 "J_GH": "22c3d0060c984f5f8b79583672f43a2a",
 "R1K": "18db11499a04403ba8c98e2f7a687fbc",
 "R10K": "b948db94476e4027ac8953235755ec96",
 "R100K": "40ff282b3d594c33b798d1707d8406cb",
 "C100N": "ac7072e4a0764739a31216c96ed3c9cc",
 "C10U": "100e6b2c593341ec83b27186e327c41a",
 "C4U7": "9d6a8d9b94504b8e8615128aa8b87628",
 "C1U": "fb9e75d463b048c4a7f74481ec77b652",
 "C22P": "ad1b2fdc99ef4ce998dd40fce460c2d4"
};
const LAYOUT = [["U1", "STM32", 900, 500], ["U2", "BU03", 300, 500], ["Y1", "XTAL", 560, 730], ["C6", "C22P", 450, 730], ["C7", "C22P", 670, 730], ["C9", "C100N", 760, 700], ["C10", "C100N", 760, 760], ["C11", "C100N", 900, 700], ["C12", "C4U7", 900, 760], ["C13", "C100N", 1040, 700], ["C14", "C1U", 1040, 760], ["R4", "R10K", 620, 620], ["C8", "C100N", 620, 540], ["SW1", "SW", 620, 450], ["R5", "R10K", 940, 640], ["R1", "R1K", 900, 350], ["LED1", "LED", 1040, 350], ["D1", "SS14", 540, 350], ["U3", "ME6211", 700, 350], ["J1", "J_XH", 420, 350], ["C1", "C10U", 420, 270], ["C2", "C100N", 520, 270], ["C3", "C10U", 700, 270], ["C4", "C100N", 800, 270], ["R2", "R100K", 140, 340], ["R3", "R100K", 140, 450], ["C5", "C100N", 300, 340], ["C15", "C100N", 140, 600], ["C16", "C10U", 140, 690], ["J2", "J_GH", 200, 250], ["J3", "J_GH", 360, 250]];
const NETS = {"J1.1": "VBAT_IN", "D1.2": "VBAT_IN", "J1.2": "GND", "U3.2": "GND", "C1.1": "GND", "C2.1": "GND", "C3.1": "GND", "C4.1": "GND", "LED1.2": "GND", "R3.2": "GND", "C5.1": "GND", "C15.1": "GND", "C16.1": "GND", "Y1.4": "GND", "Y1.2": "GND", "C6.2": "GND", "C7.2": "GND", "R5.2": "GND", "J2.4": "GND", "J3.4": "GND", "C9.1": "GND", "C10.1": "GND", "C11.1": "GND", "C12.1": "GND", "C13.1": "GND", "C14.1": "GND", "C8.2": "GND", "SW1.3": "GND", "SW1.4": "GND", "U1.8": "GND", "U1.23": "GND", "U1.35": "GND", "U1.47": "GND", "U2.8": "GND", "U2.16": "GND", "U2.24": "GND", "D1.1": "VIN", "U3.1": "VIN", "U3.3": "VIN", "C1.2": "VIN", "C2.2": "VIN", "R2.1": "VIN", "U3.5": "3V3", "C3.2": "3V3", "C4.2": "3V3", "R1.1": "3V3", "C15.2": "3V3", "C16.2": "3V3", "J2.1": "3V3", "J3.1": "3V3", "C9.2": "3V3", "C10.2": "3V3", "C11.2": "3V3", "C12.2": "3V3", "C13.2": "3V3", "C14.2": "3V3", "R4.2": "3V3", "U1.1": "3V3", "U1.9": "3V3", "U1.24": "3V3", "U1.36": "3V3", "U1.48": "3V3", "U2.5": "3V3", "U2.6": "3V3", "U2.7": "3V3", "R1.2": "LED_A", "LED1.1": "LED_A", "R2.2": "BAT_SENSE", "R3.1": "BAT_SENSE", "C5.2": "BAT_SENSE", "U1.11": "BAT_SENSE", "Y1.1": "HSE_IN", "C6.1": "HSE_IN", "U1.5": "HSE_IN", "Y1.3": "HSE_OUT", "C7.1": "HSE_OUT", "U1.6": "HSE_OUT", "R5.1": "BOOT0", "U1.44": "BOOT0", "J2.2": "SWDIO", "U1.34": "SWDIO", "J2.3": "SWCLK", "U1.37": "SWCLK", "J3.2": "UART_TX", "U1.30": "UART_TX", "J3.3": "UART_RX", "U1.31": "UART_RX", "R4.1": "NRST", "C8.1": "NRST", "SW1.2": "NRST", "SW1.1": "NRST", "U1.7": "NRST", "U1.14": "SPI_CSN", "U2.17": "SPI_CSN", "U1.15": "SPI_CLK", "U2.20": "SPI_CLK", "U1.16": "SPI_MISO", "U2.19": "SPI_MISO", "U1.17": "SPI_MOSI", "U2.18": "SPI_MOSI", "U1.18": "UWB_IRQ", "U2.22": "UWB_IRQ", "U1.19": "UWB_RSTN", "U2.3": "UWB_RSTN", "U1.21": "UWB_WAKEUP", "U2.2": "UWB_WAKEUP"};
const BASE_OVERRIDE = { J1: 30, J2: 30, J3: 30 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await sleep(1500);
const out = { steps: [] };

// wipe
const wids = (await eda.sch_PrimitiveWire.getAll()).map((w) => w.getState_PrimitiveId());
if (wids.length) await eda.sch_PrimitiveWire.delete(wids);
const allIds = (await eda.sch_PrimitiveComponent.getAll()).map((c) => c.getState_PrimitiveId());
if (allIds.length) await eda.sch_PrimitiveComponent.delete(allIds);
out.steps.push({ wipedWires: wids.length, wipedComps: allIds.length });
await sleep(1200);

// place
const failed = [];
for (const [des, key, x, y] of LAYOUT) {
  try {
    const lib = { libraryType: '3', libraryUuid: LIB, uuid: U[key] };
    const c = await eda.sch_PrimitiveComponent.create(lib, x, y, undefined, 0, false, true, true);
    if (!c) { failed.push(des + ':null'); continue; }
    await eda.sch_PrimitiveComponent.modify(c.getState_PrimitiveId(), { designator: des });
  } catch (e) { failed.push(des + ':' + String(e && e.message ? e.message : e)); }
}
out.steps.push({ placed: LAYOUT.length - failed.length, failed });
await sleep(2000);

// read pins
const byDes = {};
const allPins = [];
for (const c of await eda.sch_PrimitiveComponent.getAll()) {
  const des = c.getState_Designator ? c.getState_Designator() : '';
  if (!/^[A-Z]+[0-9]+$/.test(des)) continue;
  const id = c.getState_PrimitiveId();
  const pins = (await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id)).map((p) => ({
    n: String(p.pinNumber), x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100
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
  const L = stubLength(pin.x, pin.y, side, base);
  plan.push({ key, net: NETS[key], x1: pin.x, y1: pin.y, x2: pin.x + side * L, L });
}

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
if (bad.length) return { aborted: true, bad, issues, placed: out.steps };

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
  } catch (e) { errors.push(s.key + ':' + String(e && e.message ? e.message : e)); }
}
await sleep(1500);
await eda.sch_Document.save();
return { aborted: false, wires, flags, labels, errors, issues, placed: out.steps,
  lens: plan.reduce((m, s) => (m[s.L] = (m[s.L] || 0) + 1, m), {}) };
