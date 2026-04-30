# Skyrim Live Tracker

A real-time external live map companion for **Skyrim Special Edition / Anniversary Edition**.

Track your character live on a second monitor with smooth movement, searchable POIs, destination guidance, distance calculation, ETA, breadcrumb trails and persistent favorites — all outside the game.

---

## Preview

*(Add screenshots/GIFs here once captured)*

---

## Features

* **Real-Time Player Tracking** via direct memory reading
* **Smooth Interpolated Movement** (100Hz updates)
* **Standalone Desktop Application** (no browser, no terminal windows)
* **Searchable Skyrim POIs**
* **Click-to-Navigate Destination System**
* **Distance + Speed + ETA Calculation**
* **Automatic Arrival Detection**
* **Breadcrumb Trail Navigation**
* **Persistent Favorites / Last Destination**
* **Automatic Skyrim Process Detection**
* **Crash-Resilient Triple Reconnection System**

---

## How It Works

Skyrim Live Tracker uses a hybrid desktop architecture:

* **Python + pymem** → reads Skyrim player coordinates directly from RAM
* **Electron + Node.js** → runs an internal websocket relay and desktop shell
* **React + Leaflet** → renders the live interactive 16K Skyrim world map

Everything is packaged into a standalone Windows installer.

No Python, Node.js or browser setup required for end users.

---

## Installation

1. Download the latest installer from the **Releases** section.
2. Install Skyrim Live Tracker.
3. Launch Skyrim.
4. Open Skyrim Live Tracker.
5. Enjoy real-time external navigation on your second monitor.

---

## Current Supported Version

* Skyrim SE / AE **1.6.1170**

---

## Planned Improvements

* Additional worldspaces (Solstheim / city maps)
* Quest target integration
* Interior support
* Multi-version offset detection
* Enhanced minimap mode

---

## Technical Notes

* Uses direct memory reading (`pymem`) for ultra-low latency updates.
* Some antivirus software may flag the tracker executable as a false positive due to memory access behavior.
* Administrator privileges may be required on some systems.

---

## Screenshots

*(Insert screenshots here)*

---

## License

MIT License

---

## Author

Created by **S1lveric** because opening the in-game map every five minutes was annoying.
