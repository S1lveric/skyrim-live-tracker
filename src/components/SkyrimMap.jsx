import React, { useEffect, useRef, useState, useMemo } from 'react';
import { MapContainer, ImageOverlay, Marker, Popup, useMapEvents, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { mapConfig, locations, gameToMapCoords, mapToGameCoords } from '../data/locations';
import { markerSprites } from '../data/markerSprites';
import markersImg from '../assets/markers.png';

// Fix for default Leaflet icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Player heading icon (DivIcon to rotate with CSS)
const createPlayerIcon = (rotation) => {
  // Convert radians to degrees
  // Skyrim: 0 is North, clockwise to PI (South) and -PI (South)
  const degrees = (rotation * 180) / Math.PI;
  
  return L.divIcon({
    className: 'player-heading-icon',
    html: `
      <div class="player-arrow-container" style="transform: rotate(${degrees}deg); display: flex; align-items: center; justify-content: center;">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 0 2px rgba(0,0,0,0.8));">
          <path d="M12 2L4.5 20.29L5.21 21L12 18L18.79 21L19.5 20.29L12 2Z" fill="#3b82f6" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>
        </svg>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });
};

const waypointIcon = L.divIcon({
  className: 'waypoint-marker-icon',
  html: `<div class="waypoint-glow"></div><div class="waypoint-pin"></div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15]
});

const createMapGenieIcon = (categoryId) => {
  const sprite = markerSprites[categoryId];
  if (!sprite) return L.icon({ iconUrl: icon, iconSize: [20, 32] });

  const width = 33;
  const height = 44;
  const spriteX = sprite.x / 2;
  const spriteY = sprite.y / 2;
  const totalWidth = 330;
  const totalHeight = 352;

  return L.divIcon({
    className: 'mg-marker-icon',
    html: `<div style="width: ${width}px; height: ${height}px; background-image: url('${markersImg}'); background-position: -${spriteX}px -${spriteY}px; background-size: ${totalWidth}px ${totalHeight}px; background-repeat: no-repeat;"></div>`,
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
    popupAnchor: [0, -height]
  });
};

// COMPONENTE: Capa de Marcadores Nativa (Memoizada para evitar re-renders)
const NativeMarkersLayer = React.memo(({ activeFilters, focusedLocation }) => {
  const map = useMap();
  const layerGroupRef = useRef(L.layerGroup());

  useEffect(() => {
    layerGroupRef.current.addTo(map);
    return () => { layerGroupRef.current.remove(); };
  }, [map]);

  useEffect(() => {
    layerGroupRef.current.clearLayers();
    
    locations.forEach(loc => {
      // Filtrar por categoría activa
      if (!activeFilters.includes(loc.type) && (!focusedLocation || focusedLocation.id !== loc.id)) return;
      
      const icon = createMapGenieIcon(loc.categoryId);
      const marker = L.marker([loc.y, loc.x], { 
        icon,
        zIndexOffset: loc.type === 'Locations' ? 600 : 500 
      });
      
      marker.bindPopup(`<strong>${loc.name}</strong><br/>${loc.type}`);
      layerGroupRef.current.addLayer(marker);
    });
  }, [activeFilters, focusedLocation]);

  return null;
});

// COMPONENTE: Manejador de Eventos
function MapEvents({ onMapClick }) {
  useMapEvents({
    click(e) { onMapClick(e.latlng); }
  });
  return null;
}

export default function SkyrimMap({ activeFilters, playerPos, autoCenter, waypoint, setWaypoint, focusedLocation, trail }) {
  const mapRef = useRef(null);
  const playerMarkerRef = useRef(null);
  const targetPosRef = useRef(null);
  const currentPosRef = useRef([8192, 8192]);
  const currentHeadingRef = useRef(0);
  const targetHeadingRef = useRef(0);
  const [hOffsetIndex, setHOffsetIndex] = useState(null);

  // Convert trail to map points [y, x]
  const trailPoints = useMemo(() => {
    return (trail || []).map(p => gameToMapCoords(p.x, p.y));
  }, [trail]);

  const handleMapClick = (latlng) => {
    const gameCoords = mapToGameCoords(latlng.lat, latlng.lng);
    setWaypoint({ lat: latlng.lat, lng: latlng.lng, x: gameCoords.x, y: gameCoords.y });
  };

  // Actualizar objetivos (sin disparar re-render de React si es posible)
  useEffect(() => {
    if (playerPos) {
      targetPosRef.current = gameToMapCoords(playerPos.x, playerPos.y);
      
      // Lógica de Anclaje de Offset:
      if (hOffsetIndex !== null && playerPos.debug_h?.[hOffsetIndex] !== undefined) {
        const val = playerPos.debug_h[hOffsetIndex];
        if (Math.abs(val) > 0.000001) {
          targetHeadingRef.current = val;
        }
      } else {
        const index = playerPos.debug_h?.findIndex(val => 
          val !== 0 && 
          ((val >= -3.2 && val <= 3.2) || (val >= -0.1 && val <= 6.4)) &&
          Math.abs(val) > 0.001
        );
        
        if (index !== -1 && index !== undefined) {
          setHOffsetIndex(index);
          targetHeadingRef.current = playerPos.debug_h[index];
        }
      }
    }
  }, [playerPos, hOffsetIndex]);

  // BUCLE DE ANIMACIÓN: Ultra-eficiente (Directo al DOM/GPU)
  useEffect(() => {
    let frame;
    const animate = () => {
      if (targetPosRef.current && playerMarkerRef.current) {
        // 1. Interpolación Posición
        const factor = 0.3;
        currentPosRef.current[0] += (targetPosRef.current[0] - currentPosRef.current[0]) * factor;
        currentPosRef.current[1] += (targetPosRef.current[1] - currentPosRef.current[1]) * factor;
        playerMarkerRef.current.setLatLng(currentPosRef.current);
        
        // 2. Interpolación Rotación (Shortest path)
        let diff = targetHeadingRef.current - currentHeadingRef.current;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        currentHeadingRef.current += diff * factor;
        
        // 3. ACTUALIZACIÓN DIRECTA AL DOM (Seda-Smooth)
        const el = playerMarkerRef.current.getElement();
        if (el) {
          const arrow = el.querySelector('.player-arrow-container');
          if (arrow) {
            const degrees = (currentHeadingRef.current * 180) / Math.PI;
            arrow.style.transform = `rotate(${degrees}deg)`;
          }
        }
        
        if (autoCenter && mapRef.current) {
          mapRef.current.setView(currentPosRef.current, mapRef.current.getZoom(), { animate: false });
        }
      }
      frame = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(frame);
  }, [autoCenter]);

  useEffect(() => {
    if (focusedLocation && mapRef.current) {
      mapRef.current.flyTo([focusedLocation.lat, focusedLocation.lng], 4, { 
        duration: 3.0,
        easeLinearity: 0.1 // Suaviza la aceleración inicial
      });
    }
  }, [focusedLocation]);

  return (
    <div className="map-container">
      <MapContainer 
        center={[8192, 8192]} 
        zoom={1} 
        minZoom={0}
        maxZoom={5}
        crs={L.CRS.Simple}
        preferCanvas={true}
        style={{ height: '100%', width: '100%', background: '#0a0b0d' }}
        whenReady={(e) => { mapRef.current = e.target; }}
      >
        <ImageOverlay url={mapConfig.imageUrl} bounds={mapConfig.bounds} />
        
        <MapEvents onMapClick={handleMapClick} />

        <Polyline 
          positions={trailPoints} 
          pathOptions={{ color: '#3b82f6', weight: 3, opacity: 0.6, dashArray: '5, 10' }} 
        />

        {/* Línea de Rumbo al Objetivo (Dorado Real) */}
        {waypoint && (
          <Polyline 
            positions={[
              [currentPosRef.current[0], currentPosRef.current[1]], 
              [waypoint.lat, waypoint.lng]
            ]} 
            pathOptions={{ 
              color: '#ffd700', 
              weight: 3, 
              opacity: 0.9, 
              dashArray: '10, 15',
              lineCap: 'round'
            }}
          />
        )}

        <NativeMarkersLayer 
          activeFilters={activeFilters}
          focusedLocation={focusedLocation}
        />

        {waypoint && (
          <Marker position={[waypoint.lat, waypoint.lng]} icon={waypointIcon}>
            <Popup><div style={{textAlign:'center'}}><strong>Destino</strong><br/><button onClick={()=>setWaypoint(null)} style={{marginTop:'8px',background:'#ef4444',color:'#fff',border:'none',borderRadius:'4px',padding:'4px 8px',cursor:'pointer'}}>Eliminar</button></div></Popup>
          </Marker>
        )}

        <Marker 
          position={[8192, 8192]} 
          ref={playerMarkerRef} 
          zIndexOffset={1000} 
          icon={createPlayerIcon(currentHeadingRef.current)}
        >
          <Popup>¡Tú!</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
