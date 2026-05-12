# 🛒 Rasoi Bhandar - Premium Grocery List Manager (v3.1)

A **Progressive Web App (PWA)** designed specifically for Indian households to manage grocery shopping with efficiency and precision. Rebuilt from the ground up with a decoupled event-delegation architecture and a desktop-class responsive UI. Built with pure vanilla JavaScript - no frameworks, no dependencies, zero DOM thrashing.

---

## ✨ Features

### 🎯 Core Architecture & Functionality

* ✅ **Event-Delegated Reactivity**: State and DOM are fully decoupled. Surgical updates prevent layout thrashing and maintain 60fps input focus.
* ✅ **Dual Quantity System**: Weight/Volume (kg/L) + Units (pieces) handled via a localized `Map()` state structure.
* ✅ **100+ Pre-populated Master Items**: Vegetables, Grains, Pulses, Dairy, Spices, Staples, Cleaning, and Puja essentials.
* ✅ **Strict Validation Engine**: Auto-scrolls to and flags selected items missing quantity inputs via spring-physics error animations.
* ✅ **History Management**: Stores and recalls the last 20 shopping lists dynamically.

### 🎨 Premium UI / UX Design

* ✅ **Desktop-Class Responsive Grid**: CSS Grid-powered masonry layout auto-expands from a mobile column to a 1200px 3-column desktop workspace.
* ✅ **Glassmorphism & Depth**: macOS-style floating dock, soft shadows, and ambient focus glows.
* ✅ **Hardware-Accelerated Motion**: Custom `cubic-bezier` spring physics for staggered list rendering and interactive "squircle" checkboxes.
* ✅ **Premium Typography**: Driven by `Plus Jakarta Sans` for high-contrast data readability.
* ✅ **Kirana Color Theme**: Deep Indian Orange (`#E85A24`) primary accent.

### 📱 PWA Capabilities

* ✅ **Offline First**: Service Worker caching (`v3.0.0`) ensures full functionality without internet after the first visit.
* ✅ **Native App Feel**: Over-scroll bounce disabled (`overscroll-behavior-y: none`) for installed environments.
* ✅ **Installable**: Add to home screen on Android, iOS, and Desktop.

### 📤 Export Pipeline

* ✅ **Client-Side PDF Generation**: Print-optimized grocery lists properly grouped by category.
* ✅ **CSV Export**: Clean data structuring for Google Sheets/Excel integrations.
* ✅ **JSON Payload Backup**: Complete `localStorage` backup and import.

---

## 🚀 Quick Start

### Prerequisites

* Modern web browser (Chrome 90+, Firefox 88+, Safari 14+)
* Local HTTP Server

### Installation

```bash
# Clone or download the project
cd rasoi-bhandar

# Start a local server (choose one):
python -m http.server 8000   # Python 3
npx serve                    # Node.js
php -S localhost:8000        # PHP

# Navigate to: http://localhost:8000

```

---

## 📁 Project Structure

```text
rasoi-bhandar/
├── index.html           # Main DOM structure & Glassmorphism wrappers
├── styles.css           # Grid layouts, physics, and responsive media queries
├── app.js               # Event delegation, Map-based state, and logic
├── storage.js           # localStorage manager with versioning & defaults
├── pdf-generator.js     # Standalone PDF/CSV export engine
├── service-worker.js    # Asset caching and offline support
├── manifest.json        # Web app manifest for installation
└── ml/
    └── master_list_import.json  # Base database structure

```

---

## 🎓 Usage Guide

### 1️⃣ Building Your List (Build Tab)

1. **Search & Filter**: Use the sticky header to quickly drill down by category (e.g., "Spices-Whole").
2. **Select Items**: Tap the interactive checkbox to select. The card will elevate and glow.
3. **Input Quantities**: Add specific Kg/Ltr/Pkt or Piece counts.
4. **Finalize**: Click **Review List**. The system will halt and warn you if any checked items have `0` quantity.

### 2️⃣ Managing the Database (Database Tab)

1. **Add Custom Items**: Extend the master list. Defaults are automatically set to `1` upon adding.
2. **Edit/Delete**: Use the inline controls to clean up unused items.
3. **Export/Import Database**: Click the 📤/📥 icons in the header to backup your custom items to a `.json` file before clearing browser caches.

### 3️⃣ Export & Recall (Export Tab)

1. **Review Final Payload**: View your grouped list.
2. **Generate Document**: Export directly to PDF or CSV.
3. **Store List**: Save to history before starting a new month's list.
4. **Recall**: Pull up past months to instantly overwrite and populate the current build state.

---

## 🛠️ Customization

### Theming & Layout (`styles.css`)

```css
:root {
  --primary: #E85A24; /* Deep Orange */
  --bg-main: #F7F8FA; /* App Background */
  --bg-card: #FFFFFF; /* Surface Layer */
  --text-dark: #0F172A; /* Slate 900 */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
}

```

### Modifying the Engine (`app.js`)

State is maintained strictly in memory to prevent DOM thrashing:

```javascript
const AppState = {
    currentTab: 'builder',
    masterList: [],
    selectedItems: new Map(), // O(1) lookup for high-speed quantity edits
    currentFilter: 'all',
    searchTerm: ''
};

```

---

## 🔒 Privacy & Data Storage

* **Local Execution**: All `Map` states and history are written directly to your browser's `localStorage`.
* **Zero Telemetry**: No cloud endpoints, no analytics, no external CDN dependencies.
* **Cache Invalidation**: Controlled purely via `CACHE_VERSION` in `service_worker.js`.

⚠️ **Data Warning:** Clearing browser site data will nuke the database. Always use the JSON Export tool in the Database tab to backup.

---

## 🔄 Updating / Deployment

### Cache Busting

When updating CSS or JS files, you **must** bump the version string in `service_worker.js` to force clients to drop the old architecture:

```javascript
const CACHE_VERSION = 'rasoi-bhandar-v2.0.0'; 

```

### Netlify / Cloudflare Pages Deploy

1. Connect GitHub repository.
2. Set publish directory to the root folder.
3. Subsequent pushes to `main` will auto-deploy. Service worker will fetch the new shell upon next client load.
