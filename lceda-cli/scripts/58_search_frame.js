const out = {};
for (const q of ['图框', 'A4图框', 'FRAME', '标题栏']) {
  try {
    const r = await eda.lib_Device.search(q);
    out[q] = (r || []).slice(0, 5).map((d) => ({ n: d.name, fp: d.footprint && d.footprint.name, lib: d.libraryUuid || (d.library && d.library.uuid), u: d.uuid }));
  } catch (e) { out[q] = 'ERR ' + e.message; }
}
return out;
