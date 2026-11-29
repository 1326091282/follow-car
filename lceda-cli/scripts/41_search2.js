const Q = ['XH2.54-2P', 'XH2.54 2P 弯', '18650 电池座', '电池座 2P', 'PH2.0-2P 卧式', 'GH1.25-2P'];
const out = {};
for (const q of Q) {
  try {
    const r = await eda.lib_Device.search(q);
    out[q] = (r || []).slice(0, 8).map((d) => ({
      n: d.name, fp: d.footprint && d.footprint.name,
      lc: d.otherProperty && (d.otherProperty['Supplier Part'] || d.otherProperty.supplierPart), u: d.uuid
    }));
  } catch (e) { out[q] = 'ERR ' + e.message; }
}
return out;
