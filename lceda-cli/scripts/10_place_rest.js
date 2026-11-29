const LIB = '0819f05c4eef4c71ace90d822a990e87';
const P = {
  XTAL: '619fe290c37c4d1a976801aedd13bff7',
  SW: '34d064e47b164304a82d056d012916de',
  HDR4: 'a8ab073886ea4fd18b9f67493056e243',
  R10K: 'c3b9baa5ef2e4070a4c0f9e9cd04fe6e',
  C100N: '87bb635d0b2f489a9f60e7cd225beb3c',
  C10U: '8c1f4a9e9d204b148b36ce719c891bd1',
  C4U7: '2f9bf6a0a7d34c2f9c7da89f9a445ccb',
  C1U: '992c7b7e1330424dbc2a0bbf52aedab3',
  C22P: '9c09c88e969f4f2b8aebe35c2860f168'
};

const list = [
  ['C15', 'C100N', 110, 430, 0],
  ['C16', 'C10U', 210, 430, 0],
  ['Y1', 'XTAL', 560, 730, 0],
  ['C6', 'C22P', 460, 730, 0],
  ['C7', 'C22P', 660, 730, 0],
  ['R4', 'R10K', 700, 620, 0],
  ['C8', 'C100N', 700, 540, 0],
  ['SW1', 'SW', 700, 450, 0],
  ['R5', 'R10K', 1000, 710, 0],
  ['C9', 'C100N', 1090, 680, 0],
  ['C10', 'C100N', 1090, 620, 0],
  ['C11', 'C100N', 1090, 560, 0],
  ['C12', 'C4U7', 1090, 500, 0],
  ['C13', 'C100N', 1090, 440, 0],
  ['C14', 'C1U', 1090, 380, 0],
  ['J2', 'HDR4', 900, 120, 0],
  ['J3', 'HDR4', 1050, 120, 0]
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
