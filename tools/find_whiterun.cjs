const data = require('./src/data/mapData.json');
const whiterun = data.locations.find(l => l.title === 'Whiterun');
console.log(JSON.stringify(whiterun, null, 2));
