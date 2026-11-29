const d = await eda.pcb_Drc.check(true, false, true);
const arr = Array.isArray(d) ? d : (d && d.value) || [];
const out = {};
out.n = arr.length;
out.g0keys = Object.keys(arr[0] || {});
out.g0first = JSON.stringify(arr[0]).slice(0, 1800);
out.g1first = JSON.stringify(arr[1]).slice(0, 1800);
return out;
