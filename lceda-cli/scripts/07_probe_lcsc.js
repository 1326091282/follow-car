const r1 = await eda.lib_Device.getByLcscIds(['C8734']);
const r2 = await eda.lib_Device.searchByProperties({ supplierId: 'C8734' });
return { r1type: typeof r1, r1: r1, r2type: typeof r2, r2: r2 };
