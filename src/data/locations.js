import mapData from './mapData.json';

export const mapConfig = {
  // We use the 16384x16384 grid.
  bounds: [[0, 0], [16384, 16384]],
  
  // To calibrate MapGenie coordinates to our 8192x8192 image
  mapGenieBounds: {
    minLat: 0.7751,
    maxLat: 1.4761,
    minLng: -1.4439,
    maxLng: -0.7417
  },

  // Map image URL (local file stitched from DDS)
  imageUrl: new URL('../../skyrim_map.jpg', import.meta.url).href
};

// MapGenie uses "groups" -> "categories". We flatten this for our Sidebar.
export const categories = mapData.groups.map(group => ({
  id: group.title,
  name: group.title,
  icon: 'MapPin', 
  subCategories: group.categories.map(c => c.id) 
}));

// We map all locations
export const locations = mapData.locations.map(loc => {
  let type = 'Other';
  for (const group of mapData.groups) {
    if (group.categories.some(c => c.id === loc.category_id)) {
      type = group.title;
      break;
    }
  }

  const { minLat, maxLat, minLng, maxLng } = mapConfig.mapGenieBounds;
  const lat = parseFloat(loc.latitude);
  const lng = parseFloat(loc.longitude);
  
  const x = ((lng - minLng) / (maxLng - minLng)) * 16384;
  const y = ((lat - minLat) / (maxLat - minLat)) * 16384;

  return {
    id: loc.id.toString(),
    name: loc.title,
    type: type, 
    categoryId: loc.category_id,
    x: x,
    y: y,
    description: loc.description || ''
  };
});

// Helper to convert GAME coordinates to MAP coordinates [lat, lng]
export const gameToMapCoords = (x, y) => {
  if (isNaN(x) || isNaN(y)) return [8192, 8192];
  
  // Calibración final basada en Katla's Farm y Riften Stables (Escalada a 16k)
  const scaleX = 0.03128;
  const scaleY = 0.03128;
  const offsetX = 8188;
  const offsetY = 8202;

  let mapX = offsetX + (x * scaleX);
  let mapY = offsetY + (y * scaleY);
  
  // Seguridad: No permitir valores que rompan Leaflet
  if (!isFinite(mapX)) mapX = 8192;
  if (!isFinite(mapY)) mapY = 8192;
  
  return [mapY, mapX];
};

// Helper to convert MAP coordinates [lat, lng] to GAME coordinates {x, y}
export const mapToGameCoords = (lat, lng) => {
  const scaleX = 0.03128;
  const scaleY = 0.03128;
  const offsetX = 8188;
  const offsetY = 8202;

  const gameX = (lng - offsetX) / scaleX;
  const gameY = (lat - offsetY) / scaleY;

  return { x: gameX, y: gameY };
};
