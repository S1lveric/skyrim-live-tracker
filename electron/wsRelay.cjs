const WebSocket = require('ws');
const chokidar = require('chokidar');
const fs = require('fs');
const path = require('path');
const os = require('os');

let wss;
let clients = [];
let watcher;

function startServer(port = 8080) {
    wss = new WebSocket.Server({ port });
    console.log(`[WS Relay] Servidor iniciado en ws://localhost:${port}`);

    wss.on('connection', (ws) => {
        console.log('[WS Relay] Nuevo cliente conectado');
        clients.push(ws);

        ws.on('message', (message) => {
            const payload = message.toString();
            // Retransmitir a otros clientes
            clients.forEach(client => {
                if (client !== ws && client.readyState === WebSocket.OPEN) {
                    client.send(payload);
                }
            });
        });

        ws.on('close', () => {
            clients = clients.filter(c => c !== ws);
            console.log('[WS Relay] Cliente desconectado');
        });
    });

    setupLogWatcher();
}

function setupLogWatcher() {
    const username = os.userInfo().username;
    const logPath = path.join('C:', 'Users', username, 'Documents', 'My Games', 'Skyrim Special Edition', 'Logs', 'Script', 'User', 'PlayerTracker.0.log');

    if (!fs.existsSync(path.dirname(logPath))) {
        fs.mkdirSync(path.dirname(logPath), { recursive: true });
    }

    watcher = chokidar.watch(logPath, {
        persistent: true,
        usePolling: true,
        interval: 100
    }).on('all', (event, filePath) => {
        if (event === 'change' || event === 'add') {
            fs.readFile(filePath, 'utf8', (err, data) => {
                if (err) return;
                const lines = data.trim().split('\n');
                const lastLine = lines[lines.length - 1];
                
                if (lastLine && lastLine.includes('TrackerData:')) {
                    const parts = lastLine.split('TrackerData:');
                    if (parts.length > 1) {
                        const coords = parts[1].split(',');
                        if (coords.length >= 2) {
                            const x = parseFloat(coords[0].trim());
                            const y = parseFloat(coords[1].trim());
                            broadcast({ x, y });
                        }
                    }
                }
            });
        }
    });
}

function broadcast(data) {
    const payload = JSON.stringify(data);
    clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(payload);
        }
    });
}

function stopServer() {
    if (watcher) watcher.close();
    if (wss) wss.close();
    console.log('[WS Relay] Servidor detenido');
}

module.exports = { startServer, stopServer };
