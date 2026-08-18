# FocusGuard

A Chrome Extension that helps users understand and improve their browsing productivity by tracking website usage time, categorizing websites, and providing insightful analytics.

---

## Project Overview

FocusGuard monitors which websites you visit and for how long, categorizes them as Productive, Distracting, or Neutral, and calculates a productivity score. All data is stored locally in your browser using Chrome Storage API — nothing leaves your machine.

---

## Features

- **Real-time website tracking** using timestamp-based measurement
- **Daily usage tracking** with per-date data storage
- **Website categorization** — Productive, Distracting, and Neutral
- **Productivity score** — transparent scoring based on productive vs. distracting time
- **Popup quick view** — current website, category, and today's stats
- **Full dashboard** — summary cards, score visualization, breakdown chart, website table, and insights
- **Settings page** — add/edit/remove custom website categories, toggle tracking, manage data
- **Data management** — reset today's data or clear all data
- **Privacy-first** — all data stays local; no external servers, no analytics
- **Session persistence** — data survives browser restarts via Chrome Storage API

---

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript (ES Modules)
- Chrome Extensions APIs (Manifest V3)
- Chrome Storage API
- Chrome Tabs API
- Chrome Windows API
- Chrome Idle API

---

## Architecture

The project follows a modular architecture with clear separation of concerns:

- **Background Service Worker** — the single source of truth for all tracking
- **Storage Layer** — centralized Chrome Storage operations
- **Tracker Engine** — timestamp-based website time recording
- **Utility Modules** — shared constants, helpers, categories, and scoring logic
- **UI Pages** — independent popup, dashboard, and settings pages that communicate with the background via Chrome messaging

---

## Folder Structure

```
project1/
├── manifest.json                 # Chrome Extension Manifest V3 config
├── .gitignore                    # Git ignore rules
├── README.md                     # This file
├── background/
│   ├── service-worker.js         # Main service worker — event listeners & message routing
│   ├── tracker.js                # Website tracking engine — timestamp-based time recording
│   └── storage.js                # Centralized Chrome Storage operations
├── popup/
│   ├── popup.html                # Quick-view popup markup
│   ├── popup.css                 # Popup styles
│   └── popup.js                  # Popup logic — communicates with background
├── dashboard/
│   ├── dashboard.html            # Full dashboard markup
│   ├── dashboard.css             # Dashboard styles
│   └── dashboard.js              # Dashboard logic — charts, table, insights
├── settings/
│   ├── settings.html             # Settings page markup
│   ├── settings.css              # Settings styles
│   └── settings.js               # Settings logic — category management, data controls
├── utils/
│   ├── constants.js              # Default categories, storage keys, config values
│   ├── helpers.js                # Utility functions — formatting, validation, dates
│   ├── categories.js             # Category resolution and management
│   └── scoring.js                # Productivity score calculation and insights
└── assets/
    └── icons/                    # Extension icons (PNG — add 16/48/128px)
```

---

## How to Run

Since this is a Chrome Extension (not a standalone app), you load it into Chrome. Below are multiple methods:

### Method 1 — Command Line (Quickest)

Open **Command Prompt** or **PowerShell** and run:

```cmd
start chrome chrome://extensions
```

This launches Chrome and opens the Extensions page directly. Then follow steps 3-5 below.

### Method 2 — Full Command (Launch Chrome + Load Extension)

```cmd
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" chrome://extensions
```

> If Chrome is installed elsewhere, use this instead:
> ```cmd
> start "" "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" chrome://extensions
> ```

### Method 3 — Manual (No Command)

1. Open **Google Chrome**
2. Type `chrome://extensions` in the address bar and press Enter

### After Chrome Opens (All Methods)

3. Turn **ON** the **Developer Mode** toggle (top-right corner)
4. Click the **Load unpacked** button (top-left)
5. Select the **project1** folder:
   ```
   C:\Users\WIN11\Desktop\html\js\FocusGuard\project1
   ```
6. Click **Select Folder**
7. The FocusGuard extension is now loaded — its icon appears in the Chrome toolbar

### To Launch Chrome Directly to Extensions from Terminal

```cmd
:: Open Chrome to extensions page
start chrome chrome://extensions

:: Verify the project path exists
dir "C:\Users\WIN11\Desktop\html\js\FocusGuard\project1"

:: Check all project files are present
dir /s /b "C:\Users\WIN11\Desktop\html\js\FocusGuard\project1\*.js"
dir /s /b "C:\Users\WIN11\Desktop\html\js\FocusGuard\project1\*.html"
dir /s /b "C:\Users\WIN11\Desktop\html\js\FocusGuard\project1\*.css"
```

---

## How to Verify the Extension is Working

1. After loading, click the **FocusGuard icon** (FG badge) in the Chrome toolbar
2. The popup opens showing:
   - Current website name and category (green = productive, red = distracting, blue = neutral)
   - Today's total time, productive time, distracting time, neutral time
   - Productivity score bar
3. Browse to different websites and wait 30+ seconds on each
4. Click the icon again to see updated times
5. Click **Open Dashboard** for the full analytics view
6. Click **Settings** to manage categories

---

## How Website Tracking Works

1. **Detection** — The service worker listens to `chrome.tabs.onActivated`, `chrome.tabs.onUpdated`, `chrome.windows.onFocusChanged`, and `chrome.idle.onStateChanged` events.
2. **Start** — When a trackable website becomes active, the tracker records the current timestamp.
3. **Stop** — When the user switches to another website, loses window focus, or goes idle, the tracker calculates elapsed time (`currentTimestamp - startTime`).
4. **Save** — The elapsed time is added to today's usage data in Chrome Storage, organized by domain.
5. **Persistence** — The current tracking state (domain + start time) is also saved to storage so it survives service worker restarts.

Restricted URLs (`chrome://`, `about:`, `file://`, etc.) are safely ignored.

---

## Productivity Score Calculation

```
Productivity Score = (Productive Time / (Productive Time + Distracting Time)) x 100
```

- Only productive and distracting time affect the score
- Neutral time does not negatively impact the score
- If there is no productive or distracting data, the score displays as "—"
- Score thresholds:
  - >= 60% — Green (high productivity)
  - >= 35% — Yellow (moderate productivity)
  - < 35% — Red (low productivity)

---

## Chrome APIs Used

| API | Permission | Purpose |
|-----|-----------|---------|
| `chrome.tabs` | `tabs` | Detect active tab and URL changes |
| `chrome.storage.local` | `storage` | Persist usage data, settings, and tracking state |
| `chrome.windows` | `windows` | Detect window focus changes |
| `chrome.idle` | `idle` | Detect browser idle/locked state |
| `chrome.runtime` | — | Message passing between UI and background |

---

## Usage

1. **Click the FocusGuard icon** in the toolbar to open the popup
2. View your current website, its category, and today's stats
3. Toggle tracking on/off using the switch in the popup header
4. Click **Open Dashboard** for a full analytics view
5. Click **Settings** to manage website categories and data
6. Navigate between dates on the dashboard using the arrow buttons

### Managing Categories

- Go to Settings and use the form to add a website domain
- Select Productive, Distracting, or Neutral
- Click Add
- Edit existing categories by clicking the Edit button (cycles through categories)
- Remove custom categories with the Remove button

---

## Testing

### Tracking Tests

1. Install the extension and browse to different websites
2. Click the FocusGuard icon — verify the current website and category are shown
3. Switch between tabs — verify time tracking updates
4. Switch browser windows — verify tracking continues correctly
5. Minimize the browser — verify tracking pauses
6. Restore the browser — verify tracking resumes

### Storage Tests

1. Browse several websites for a few minutes each
2. Open the dashboard — verify all websites appear with correct times
3. Close and reopen Chrome — verify data persists
4. Use the Settings page to clear today's data — verify it's gone
5. Use Clear All — verify everything resets

### Category Tests

1. Add a custom category in Settings
2. Verify it appears in the category table
3. Edit the category and verify the change
4. Remove the category and verify it reverts to default
5. Try adding an invalid domain — verify validation

### Edge Cases

- Open `chrome://settings` — verify no tracking occurs
- Open a new tab — verify no crash
- With no browsing data, verify the dashboard shows empty states gracefully
- Verify the productivity score shows "—" when there's no productive/distracting data

---

## Privacy

FocusGuard is designed with privacy as a priority:

- All browsing data is stored **locally** in Chrome Storage
- **No data** is sent to any external server
- **No analytics** or tracking services are used
- **No full URLs** are stored — only domain hostnames
- **No page content** is accessed or read
- **No scripts** are injected into websites
- You can clear all data at any time from the Settings page

---

## Future Enhancements

- Weekly and monthly analytics reports
- Website blocking during focus sessions
- Focus mode with timer
- Productivity goals and targets
- Desktop notifications for excessive distracting usage
- Export reports as CSV or PDF
- Advanced analytics with trend charts
- Pomodoro timer integration
- Customizable default categories

---

## License

This project is for academic and portfolio use.
