const q = ['BU03', 'STM32F103C8T6', 'AMS1117-3.3', 'ME6211C33', 'UWB'];
const out = [];
for (const kw of q) {
  try {
    const items = await eda.lib_Device.search(kw);
    out.push({
      kw,
      count: items.length,
      top: items.slice(0, 8).map((d) => ({
        name: d.name,
        uuid: d.uuid,
        lcsc: d.supplierId,
        lib: d.libraryUuid,
        fp: d.footprintName || d.footprint || null,
        desc: (d.description || '').slice(0, 80)
      }))
    });
  } catch (e) {
    out.push({ kw, error: String(e && e.message ? e.message : e) });
  }
}
return out;
