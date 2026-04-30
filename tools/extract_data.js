const fs = require('fs');

const filePath = 'C:\\Users\\juanc\\OneDrive\\Escritorio\\Skyrim';
const content = fs.readFileSync(filePath, 'utf8');

// The line is: window.mapData = {...};
// We can use a regex or just split
const match = content.match(/window\.mapData\s*=\s*(\{.*?\});/);
if (match && match[1]) {
    try {
        const data = JSON.parse(match[1]);
        fs.writeFileSync('./src/data/mapData.json', JSON.stringify(data, null, 2));
        console.log('Successfully extracted mapData to src/data/mapData.json');
        console.log('Categories:', data.groups.length);
        console.log('Locations count:', data.locations.length);
    } catch (e) {
        console.error('Error parsing JSON:', e.message);
    }
} else {
    console.error('Could not find window.mapData in the file.');
}
