const out = {};
for (const ns of Object.keys(eda)) {
  const v = eda[ns];
  if (!v || typeof v !== 'object') continue;
  const hits = Object.keys(v).filter((m) => /sheet|frame|title/i.test(m));
  if (hits.length) out[ns] = hits;
}
out.docKeys = Object.keys(eda.sch_Document || {});
return out;
