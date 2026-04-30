# Skyrim Live Tracker

A real-time external live map companion for **Skyrim Special Edition / Anniversary Edition**.

Skyrim Live Tracker lets you track your character on a second monitor in real time, navigate to searchable world locations, estimate travel distance and ETA, and follow your own breadcrumb trail — all without constantly reopening Skyrim's in-game map.

---

![Main Preview](screenshots/main_map.png)

---

## Features

### Real-Time External Tracking

* Direct RAM reading through `pymem`
* 100Hz coordinate updates
* Smooth interpolated player movement
* Automatic Skyrim process detection

### Smart Navigation

* Searchable Skyrim world POIs
* Click-to-select destination markers
* Automatic camera fly-to on selected destination
* Live distance, player speed and ETA
* Real heading/orientation support
* Automatic arrival detection

### Route Awareness

* Persistent breadcrumb trail
* Last destination memory
* Favorite locations system

### Standalone Desktop Experience

* One-click executable installer
* No browser tabs
* No terminal windows
* Internal Electron websocket relay
* Automatic process cleanup on close

### Resilient Architecture

* Triple reconnection system
* Tracker auto-recovers if Skyrim closes
* Frontend reconnects automatically if websocket resets

---

## How It Works

Skyrim Live Tracker is built on a hybrid desktop architecture:

* **Python + pymem** → reads live player coordinates directly from Skyrim memory
* **Electron + Node.js** → runs the desktop shell and internal communication relay
* **React + Leaflet** → renders the interactive 16K Skyrim world map

All components are bundled into a standalone Windows installer.

No Python, Node.js, terminals or browser setup required.

---

## Preview Gallery

![Search Destination](screenshots/search_destination.png)

![Breadcrumb Navigation](screenshots/breadcrumb.png)

---

## Installation

1. Download the latest installer from the **Releases** section.
2. Install Skyrim Live Tracker.
3. Launch Skyrim Special Edition / Anniversary Edition.
4. Open Skyrim Live Tracker.
5. The app will automatically detect the game and begin tracking.

---

## Supported Game Version

* Skyrim SE / AE **1.6.1170**

---

## Technical Notes

* Uses direct memory access for ultra-low-latency tracking.
* Some antivirus software may flag the tracker executable as a false positive due to memory reading behavior.
* Administrator privileges may be required on some Windows systems.

---

## Planned Future Improvements

* Solstheim support
* Additional city worldspaces
* Interior map support
* Quest objective integration
* Multi-version offset compatibility

---

## Release Download

Download the latest standalone installer from the **Releases** page.

---

## Author

Created by **S1lveric** because getting lost in Skyrim and reopening the in-game map constantly was annoying.
