const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const { startServer, stopServer } = require('./wsRelay.cjs');

let mainWindow;
let pythonProcess;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        title: "Skyrim Live Tracker",
        icon: path.join(__dirname, '../public/favicon.svg'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            webSecurity: false // Vital para cargar imágenes 16k locales en el instalador
        }
    });

    // En desarrollo usamos el servidor de Vite, en producción el archivo index.html
    const isDev = !app.isPackaged;
    if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

function startPythonTracker() {
    const isDev = !app.isPackaged;
    let pythonPath;
    let args = [];

    if (isDev) {
        // En desarrollo lanzamos el script de Python (necesita Python instalado)
        pythonPath = 'python'; 
        args = [path.join(__dirname, '../python/tracker.py')];
    } else {
        // En producción lanzamos el .exe que estará en la carpeta de recursos
        pythonPath = path.join(process.resourcesPath, 'bin/tracker.exe');
    }

    console.log(`[Main] Lanzando tracker: ${pythonPath} ${args.join(' ')}`);
    pythonProcess = spawn(pythonPath, args);

    pythonProcess.stdout.on('data', (data) => console.log(`[Python] ${data}`));
    pythonProcess.stderr.on('data', (data) => console.error(`[Python Error] ${data}`));
}

app.whenReady().then(() => {
    // 1. Iniciar Relay WebSocket
    startServer(8080);
    
    // 2. Iniciar Tracker de Memoria
    startPythonTracker();
    
    // 3. Crear ventana
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    // Detener servicios al cerrar
    stopServer();
    if (pythonProcess) pythonProcess.kill();
    if (process.platform !== 'darwin') app.quit();
});
