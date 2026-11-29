const out = {};
const info = await eda.dmt_Project.getCurrentProjectInfo();
out.info = JSON.parse(JSON.stringify(info));
out.methods = Object.getOwnPropertyNames(Object.getPrototypeOf(eda.dmt_Project)).filter((k) => typeof eda.dmt_Project[k] === 'function');
return out;
