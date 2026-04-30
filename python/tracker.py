import pymem
import pymem.process
import json
import asyncio
import websockets
import time
import sys
import os

def resource_path(relative_path):
    """ Obtiene la ruta absoluta de los recursos, funciona para dev y para PyInstaller """
    try:
        base_path = sys._MEIPASS
    except Exception:
        base_path = os.path.abspath(".")
    return os.path.join(base_path, relative_path)

# --- CONFIGURACIÓN PARA VERSIÓN 1.6.1170 ---
STATIC_OFFSET_X = 0x338C8C0 

async def manual_tracker():
    uri = "ws://localhost:8080"
    print(f"Rastreador persistente iniciado. Esperando servidor en {uri}...")

    while True: # Bucle infinito para permitir cierres y aperturas del juego
        pm = None
        addr_x = 0
        addr_y = 0
        
        # 1. Esperar al Juego
        print("Buscando SkyrimSE.exe...")
        while pm is None:
            try:
                pm = pymem.Pymem("SkyrimSE.exe")
                module = pymem.process.module_from_name(pm.process_handle, "SkyrimSE.exe")
                base_addr = module.lpBaseOfDll
                addr_x = base_addr + STATIC_OFFSET_X
                addr_y = addr_x + 4
                addr_z = addr_x + 8
                addr_h = addr_x + 0x14 # Intentando con 0x14 para 1.6.1170
                print(f"¡Skyrim detectado! Base: {hex(base_addr)}")
            except:
                await asyncio.sleep(3)

        # 2. Intentar conectar al servidor del mapa y leer datos
        try:
            async with websockets.connect(uri) as websocket:
                print("Conectado al servidor del Mapa. Transmitiendo...")
                last_x, last_y, last_h = 0, 0, 0
                last_send_time = 0
                
                while True:
                    try:
                        # Leer datos de memoria (Posición)
                        x = pm.read_float(addr_x)
                        y = pm.read_float(addr_y)
                        z = pm.read_float(addr_z)
                        
                        # Escaneo de Heading (Candidatos comunes + Cheat Engine)
                        h_candidates = [
                            pm.read_float(base_addr + 0x326D840), # El que resaltaste
                            pm.read_float(base_addr + 0x326DD40),
                            pm.read_float(base_addr + 0x319C224),
                            pm.read_float(base_addr + 0x20F6E3C),
                            pm.read_float(addr_x + 0x14), # Backup por si acaso
                        ]
                        
                        # Por ahora usamos el primero de tu lista de CE como principal
                        h = h_candidates[0]
                        
                        now = time.time()
                        # Enviamos si: se mueve X, se mueve Y, cambia el Heading, o ha pasado 1s
                        if (abs(x - last_x) > 0.1 or 
                            abs(y - last_y) > 0.1 or 
                            abs(h - last_h) > 0.001 or # Sensibilidad extrema
                            (now - last_send_time) > 1.0):
                            
                            await websocket.send(json.dumps({
                                "x": x, 
                                "y": y, 
                                "z": z, 
                                "h": h,
                                "debug_h": h_candidates
                            }))
                            last_x, last_y, last_h = x, y, h
                            last_send_time = now
                        
                        await asyncio.sleep(0.01) # Un poco más rápido para fluidez (100Hz)
                    except Exception as e:
                        print(f"Conexión con el juego perdida o error: {e}")
                        break # Rompe al bucle de búsqueda de proceso
        except Exception as e:
            print(f"Error de conexión al servidor: {e}. Reintentando...")
            await asyncio.sleep(3)

if __name__ == "__main__":
    try:
        asyncio.run(manual_tracker())
    except KeyboardInterrupt:
        print("Cerrando tracker...")



