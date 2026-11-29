const out = {};
out.edaKeys = Object.keys(eda).filter((k) => /sheet|frame|title/i.test(k));
out.schKeys = Object.keys(eda).filter((k) => /^sch_/.test(k));
const tryIt = {};
for (const k of ['sch_PrimitiveSheet', 'sch_Sheet', 'sch_TitleBlock', 'sch_Frame']) {
  tryIt[k] = typeof eda[k];
}
out.tryIt = tryIt;
return out;
