const LIB = '0819f05c4eef4c71ace90d822a990e87';
const P = {
  ME6211: '8cc8873679704d30867fa271a1ce3933',
  SS14: 'aec4ac79b04d4e29a06e43e39bfe1172',
  XTAL: '619fe290c37c4d1a976801aedd13bff7',
  SW: '34d064e47b164304a82d056d012916de',
  LED: '044668f4d8a64015bfbf32f95a0f5c4c',
  XH2: 'd8a5708bdb1349a8b570ed21b4ccedb6',
  HDR4: 'a8ab073886ea4fd18b9f67493056e243',
  R1K: '65abbad5fa864933b552e0f016ece0db',
  R10K: 'c3b9baa5ef2e4070a4c0f9e9cd04fe6e',
  R100K: 'acc294b6661948399f609b41c77ed19f',
  C100N: '87bb635d0b2f489a9f60e7cd225beb3c',
  C10U: '8c1f4a9e9d204b148b36ce719c891bd1',
  C4U7: '2f9bf6a0a7d34c2f9c7da89f9a445ccb',
  C1U: '992c7b7e1330424dbc2a0bbf52aedab3',
  C22P: '9c09c88e969f4f2b8aebe35c2860f168'
};

const list = [
  ['J1', 'XH2', 140, 140, 0],
  ['D1', 'SS14', 280, 140, 0],
  ['U3', 'ME6211', 420, 140, 0],
  ['C1', 'C10U', 330, 250, 0],
  ['C2', 'C100N', 410, 250, 0],
  ['C3', 'C10U', 540, 250, 0],
  ['C4', 'C100N', 620, 250, 0],
  ['R1', 'R1K', 700, 140, 0],
  ['LED1', 'LED', 800, 140, 0],
  ['R2', 'R100K', 150, 330, 0],
  ['R3', 'R100K', 280, 330, 0],
  ['C5', 'C100N', 400, 330, 0]
];

await eda.dmt_EditorControl.openDocument('104cd0a593dba7b7');
await new Promise((r) => setTimeout(r, 1500));

const out = [];
for (const [des, key, x, y, rot] of list) {
  const lib = { libraryType: '3', libraryUuid: LIB, uuid: P[key] };
  const c = await eda.sch_PrimitiveComponent.create(lib, x, y, undefined, rot, false, true, true);
  const id = c.getState_PrimitiveId();
  await eda.sch_PrimitiveComponent.modify(id, { designator: des });
  const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(id);
  out.push({ des, id, x, y, npins: pins.length });
}
return out;
