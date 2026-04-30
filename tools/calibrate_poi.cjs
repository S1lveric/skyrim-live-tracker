const data = require('./src/data/mapData.json');
const katla = data.locations.find(l => l.title.includes("Katla's Farm"));
const riften = data.locations.find(l => l.title.includes("Riften Stables"));
console.log('Katla:', JSON.stringify(katla, null, 2));
console.log('Riften:', JSON.stringify(riften, null, 2));
