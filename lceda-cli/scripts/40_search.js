const Q = ['0603WAF1001T5E', '0603WAF1002T5E', '0603WAF1003T5E',
  'CL10B104KB8NNNC', 'CL10A106MQ8NNNC', 'CL10A475KO8NNNC', 'CL10B105KO8NNNC', 'CL10C220JB8NNNC',
  'GH1.25-4P', 'XH2.54-2P 卧式'];
const out = {};
for (const q of Q) {
  try {
    const r = await eda.lib_Device.search(q);
    out[q] = (r || []).slice(0, 6).map((d) => ({
      n: d.name,
      fp: d.footprint && d.footprint.name,
      lc: d.otherProperty && (d.otherProperty['Supplier Part'] || d.otherProperty.supplierPart),
      u: d.uuid
    }));
  } catch (e) { out[q] = 'ERR ' + e.message; }
}
return out;
