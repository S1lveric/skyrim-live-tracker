import { useState, useEffect } from 'react';

export function useTracker() {
  const [playerPos, setPlayerPos] = useState(null);
  const [trail, setTrail] = useState([]); // [{x, y, z}]
  const [memAddr, setMemAddr] = useState('N/A');
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let ws;
    let reconnectTimeout;

    const connect = () => {
      ws = new WebSocket('ws://localhost:8080');

      ws.onopen = () => {
        console.log('Conectado al tracker de Skyrim');
        setIsConnected(true);
      };

      let lastUpdate = 0;
      ws.onmessage = (event) => {
        const now = Date.now();
        if (now - lastUpdate < 16) return; // 60 FPS
        
        try {
          const data = JSON.parse(event.data);
          if (data.x !== undefined && data.y !== undefined) {
            const newPos = { 
              x: parseFloat(data.x), 
              y: parseFloat(data.y),
              z: parseFloat(data.z || 0),
              h: parseFloat(data.h || 0),
              debug_h: data.debug_h || []
            };
            
            setPlayerPos(newPos);
            
            // Breadcrumbs: Guardar punto si se ha movido significativamente (> 20 unidades)
            setTrail(prev => {
              const lastPoint = prev[prev.length - 1];
              if (!lastPoint || Math.hypot(newPos.x - lastPoint.x, newPos.y - lastPoint.y) > 20) {
                const nextTrail = [...prev, { x: newPos.x, y: newPos.y, z: newPos.z }];
                return nextTrail.slice(-500); // Mantener solo los últimos 500 puntos
              }
              return prev;
            });

            lastUpdate = now;
          }
        } catch (e) {
          console.error("Error procesando coordenadas:", e);
        }
      };

      ws.onclose = () => {
        console.log('Desconectado del tracker. Reintentando en 3s...');
        setIsConnected(false);
        reconnectTimeout = setTimeout(connect, 3000);
      };

      ws.onerror = (err) => {
        console.error('Error en WebSocket:', err);
        ws.close(); // Esto disparará el onclose y la reconexión
      };
    };

    connect();

    return () => {
      if (ws) ws.close();
      clearTimeout(reconnectTimeout);
    };
  }, []);


  return { playerPos, trail, memAddr, isConnected };
}
