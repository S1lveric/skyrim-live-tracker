import React, { useState } from 'react';
import { Compass, Settings, Map as MapIcon, Castle, Home, Mountain, Search, X } from 'lucide-react';
import { categories, locations } from '../data/locations';

export default function Sidebar({ 
  playerPos, 
  isConnected, 
  activeFilters, 
  toggleFilter, 
  autoCenter, 
  setAutoCenter,
  waypoint,
  setWaypoint,
  onLocationSelect,
  navigationData 
}) {
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredLocations = searchQuery.length > 2 
    ? locations.filter(loc => loc.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 8)
    : [];

  const getIcon = (iconName) => {
    switch(iconName) {
      case 'Castle': return <Castle size={18} />;
      case 'Home': return <Home size={18} />;
      case 'Mountain': return <Mountain size={18} />;
      default: return <MapIcon size={18} />;
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>Skyrim Tracker</h1>
        <div className="player-status">
          <div className="status-indicator">
            <div className={`dot ${isConnected ? 'connected' : ''}`}></div>
            <span>{isConnected ? 'Conectado al Juego' : 'Esperando a Skyrim...'}</span>
          </div>
          {playerPos ? (
            <div className="coords">
              X: {Math.round(playerPos.x)} | Y: {Math.round(playerPos.y)}
            </div>
          ) : (
            <div className="coords">Posición desconocida</div>
          )}
          
          <button 
            className={`filter-button ${autoCenter ? 'active' : ''}`}
            onClick={() => setAutoCenter(!autoCenter)}
            style={{marginTop: '10px', width: '100%', justifyContent: 'center'}}
          >
            <Compass size={18} className={autoCenter ? 'spin-animation' : ''} />
            <span>{autoCenter ? 'Auto-centrado ON' : 'Auto-centrado OFF'}</span>
          </button>
        </div>

        {/* Navigation Section */}
        {waypoint && playerPos && (
          <div className="navigation-panel" style={{
            marginTop: '16px',
            padding: '12px',
            background: navigationData?.arrived ? 'rgba(34, 197, 94, 0.2)' : 'rgba(194, 167, 112, 0.1)',
            border: navigationData?.arrived ? '1px solid #22c55e' : '1px solid var(--border-color)',
            borderRadius: '8px',
            transition: 'all 0.3s ease'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: navigationData?.arrived ? '#22c55e' : 'var(--accent-gold)', marginBottom: '8px' }}>
              <Compass size={18} className={navigationData?.arrived ? "" : "pulse-animation"} />
              <span style={{ fontWeight: 'bold', fontSize: '14px', textTransform: 'uppercase' }}>
                {navigationData?.arrived ? '¡Has llegado!' : 'Destino Marcado'}
              </span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '8px' }}>
              <div>
                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#fff' }}>
                  {Math.round(Math.sqrt(Math.pow(waypoint.x - playerPos.x, 2) + Math.pow(waypoint.y - playerPos.y, 2)) / 70)} m
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Distancia</div>
              </div>
              
              {!navigationData?.arrived && navigationData?.eta && (
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '16px', fontWeight: 'bold', color: 'var(--accent-gold)' }}>
                    {Math.floor(navigationData.eta / 60)}:{String(Math.floor(navigationData.eta % 60)).padStart(2, '0')}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>ETA</div>
                </div>
              )}
            </div>

            {!navigationData?.arrived && (
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Velocidad: <span style={{ color: '#fff' }}>{Math.round(navigationData.speed / 10)} u/s</span>
              </div>
            )}
            
            <button 
              onClick={() => setWaypoint(null)}
              style={{
                width: '100%',
                padding: '8px',
                background: navigationData?.arrived ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                border: navigationData?.arrived ? '1px solid #22c55e' : '1px solid #ef4444',
                color: navigationData?.arrived ? '#22c55e' : '#ef4444',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 'bold'
              }}
            >
              {navigationData?.arrived ? 'Finalizar' : 'Cancelar Viaje'}
            </button>
          </div>
        )}
      </div>
      
      <div className="sidebar-content">
        {/* Search Bar */}
        <div className="search-section" style={{ marginBottom: '24px', position: 'relative' }}>
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Buscar lugar (Whiterun, etc)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 12px 12px 40px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                color: '#fff',
                outline: 'none',
                fontSize: '14px'
              }}
            />
            {searchQuery && (
              <X 
                size={16} 
                onClick={() => setSearchQuery('')}
                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', cursor: 'pointer' }} 
              />
            )}
          </div>

          {/* Search Results Dropdown */}
          {filteredLocations.length > 0 && (
            <div className="search-results" style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              background: '#1a1d23',
              border: '1px solid var(--border-color)',
              borderRadius: '0 0 8px 8px',
              zIndex: 2000,
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
              maxHeight: '300px',
              overflowY: 'auto'
            }}>
              {filteredLocations.map(loc => (
                <div 
                  key={loc.id} 
                  className="search-item"
                  onClick={() => {
                    onLocationSelect(loc);
                    setSearchQuery('');
                  }}
                  style={{
                    padding: '10px 16px',
                    cursor: 'pointer',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    transition: 'background 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(194, 167, 112, 0.1)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ color: '#fff', fontSize: '14px', fontWeight: 'bold' }}>{loc.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{loc.type}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="filter-section">
          <h3>Filtros de Mapa</h3>
          {categories.map(cat => (
            <button 
              key={cat.id}
              className={`filter-button ${activeFilters.includes(cat.id) ? 'active' : ''}`}
              onClick={() => toggleFilter(cat.id)}
            >
              {getIcon(cat.icon)}
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
