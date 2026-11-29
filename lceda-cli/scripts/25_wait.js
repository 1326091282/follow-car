const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hist = [];
let comps = 0;
for (let i = 0; i < 30; i++) {
  const w = (await eda.sch_PrimitiveWire.getAll()).length;
  comps = (await eda.sch_PrimitiveComponent.getAll()).length;
  hist.push([i * 5, w, comps]);
  if (i > 2 && w === 0 && hist[i - 1][1] === 0) break;
  await sleep(5000);
}
let createTest = null;
try { const w = await eda.sch_PrimitiveWire.create([60, 60, 120, 60]); createTest = w ? w.getState_PrimitiveId() : 'null'; } catch (e) { createTest = 'ERR ' + e.message; }
return { hist, createTest, wiresFinal: (await eda.sch_PrimitiveWire.getAll()).length };
