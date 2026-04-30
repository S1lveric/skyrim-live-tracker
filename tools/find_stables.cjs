const data = require('./src/data/mapData.json');
const whiterunStables = data.locations.find(l => l.title.includes('Whiterun Stables'));
console.log(JSON.stringify(whiterunStables, null, 2));
