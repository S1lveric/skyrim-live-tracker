import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import SkyrimMap from './components/SkyrimMap';
import { useTracker } from './hooks/useTracker';
import { categories } from './data/locations';

function App() {
  const { playerPos, trail, isConnected } = useTracker();
  const [activeFilters, setActiveFilters] = useState(['Locations', 'Quest', 'Other']);
  const [autoCenter, setAutoCenter] = useState(true);
  const [waypoint, setWaypoint] = useState(() => {
    const saved = localStorage.getItem('skyrim_waypoint');
    return saved ? JSON.parse(saved) : null;
  });
  const [focusedLocation, setFocusedLocation] = useState(null);

  // Save waypoint to localStorage
  useEffect(() => {
    if (waypoint) {
      localStorage.setItem('skyrim_waypoint', JSON.stringify(waypoint));
    } else {
      localStorage.removeItem('skyrim_waypoint');
    }
  }, [waypoint]);
  const [navigationData, setNavigationData] = useState({ speed: 0, eta: null, arrived: false });
  const lastPosRef = useRef(null);
  const lastTimeRef = useRef(Date.now());

  // Navigation Logic (Speed, ETA, Arrival)
  useEffect(() => {
    if (!playerPos || !waypoint) {
      setNavigationData({ speed: 0, eta: null, arrived: false });
      return;
    }

    const now = Date.now();
    const dt = (now - lastTimeRef.current) / 1000; // seconds
    
    if (dt > 0.5) { // Update speed every 0.5s to avoid jitter
      if (lastPosRef.current) {
        const dx = playerPos.x - lastPosRef.current.x;
        const dy = playerPos.y - lastPosRef.current.y;
        const distMoved = Math.sqrt(dx*dx + dy*dy);
        const speed = distMoved / dt; // units per second
        
        const distToTarget = Math.sqrt(Math.pow(waypoint.x - playerPos.x, 2) + Math.pow(waypoint.y - playerPos.y, 2));
        
        // Arrival detection (less than 300 units ~ 4 meters)
        const arrived = distToTarget < 300;
        
        // Only calculate ETA if moving significantly
        const eta = speed > 100 ? distToTarget / speed : null;

        setNavigationData({ speed, eta, arrived });
      }
      lastPosRef.current = playerPos;
      lastTimeRef.current = now;
    }
  }, [playerPos, waypoint]);

  const toggleFilter = (categoryId) => {
    setActiveFilters(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleLocationSelect = (loc) => {
    if (!activeFilters.includes(loc.type)) {
      setActiveFilters(prev => [...prev, loc.type]);
    }
    setAutoCenter(false);
    setFocusedLocation({ lat: loc.y, lng: loc.x, id: loc.id, timestamp: Date.now() });
  };

  return (
    <div className="app-container">
      <Sidebar 
        playerPos={playerPos} 
        isConnected={isConnected} 
        activeFilters={activeFilters}
        toggleFilter={toggleFilter}
        autoCenter={autoCenter}
        setAutoCenter={setAutoCenter}
        waypoint={waypoint}
        setWaypoint={setWaypoint}
        onLocationSelect={handleLocationSelect}
        navigationData={navigationData}
      />
      <SkyrimMap 
        activeFilters={activeFilters} 
        playerPos={playerPos} 
        autoCenter={autoCenter}
        waypoint={waypoint}
        setWaypoint={setWaypoint}
        focusedLocation={focusedLocation}
        trail={trail}
        navigationData={navigationData}
      />
    </div>
  );
}

export default App;
