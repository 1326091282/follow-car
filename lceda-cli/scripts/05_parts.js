const q = [
  'SS14',
  'XH2.54-2P',
  'HDR-M-2.54_1x4',
  '1x4 2.54',
  '8MHz 5032',
  'X50328MSB4SI',
  '0402 100nF',
  '0805 10uF',
  '0402 10k',
  '0402 1k',
  '0402 100k',
  '0805 22pF',
  '0805 LED red',
  'SS12',
  'TS-1187A',
  '0805 4.7uF',
  '0805 1uF',
  '0805 10uF'
];
const out = [];
for (const kw of q) {
  try {
    const items = await eda.lib_Device.search(kw);
    out.push({
      kw,
      count: items.length,
      top: items.slice(0, 6).map((d) => ({
        name: d.name,
        uuid: d.uuid,
        lcsc: d.supplierId,
        fp: d.footprintName || d.footprint || null,
        desc: (d.description || '').slice(0, 60)
      }))
    });
  } catch (e) {
    out.push({ kw, error: String(e && e.message ? e.message : e) });
  }
}
return out;
