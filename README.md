# CleanHref — Automatic URL Tracker Stripper & Canonicalizer

> Strips tracking parameters (`utm_*`, `fbclid`, `gclid`, `si`, etc.) while preserving functional params (`size`, `signature`, `tags`, `refresh`, `email`, `site`) and Amazon product variants.

**Manifest V3 (`v1.1.0`)** · Local-First · Zero Login · Zero Tracking

![CleanHref Preview](docs/preview.png)

## What It Can Do (Screenshots)

| 1. Active Tab Sanitizer | 2. Canonical Amazon & Custom URL Clean |
| :---: | :---: |
| ![1. Active Tab Sanitizer](docs/01-overview.png)<br>_Auto-strips utm_*, fbclid, and gclid trackers from the current URL._ | ![2. Canonical Amazon & Custom URL Clean](docs/02-action.png)<br>_Shortens referral clutter while preserving functional params like ?size=M._ |

| 3. Clean Markdown & All-Tab Copy | 4. Stats Reset & Guardrails |
| :---: | :---: |
| ![3. Clean Markdown & All-Tab Copy](docs/03-controls.png)<br>_Copy sanitized plain URLs or formatted [title](url) Markdown links._ | ![4. Stats Reset & Guardrails](docs/04-result.png)<br>_Tracks trackers stripped locally with a 1-click Reset Stats control._ |

## Overview
Strip tracking parameters (utm_*, fbclid, gclid, si) and copy spotless URLs, Markdown, or batch-cleaned links in one click. Built using `Toolbar Action Popup, Background Service Worker` with `chrome.storage.local` persistence and zero external dependencies.

## Features
- Anchored parameter matching protects legitimate query parameters (`size`, `signature`, `tags`, `refresh`, `email`, `site`)
- Optional Amazon variant param stripping (`th=1`, `psc=1`) + product path preservation
- Custom Strip Params list & Batch Multi-URL Cleaner
- Visual Before/After removed-tracker pills + character savings badge
- Copy Clean URL, escaped Markdown `[Title](URL)`, or Batch Copy All Open Tabs
- Instant right-click **"Copy Clean Link (CleanHref)"** context menu with `CLEAN` badge & desktop notification
- Use Active Tab reset & Reset Counter controls

## Reset & Data Controls
Dedicated recovery and reset actions are built into the UI so you can clear state cleanly at any point:

- `Reset`

## Permissions & Privacy
**Permissions declared in `manifest.json`:** `activeTab, tabs, storage, contextMenus, clipboardWrite, scripting, notifications`

- **`activeTab`**: Grants temporary access to the currently active tab solely upon explicit toolbar or shortcut invocation.
- **`tabs`**: Reads/manages open browser tabs, URLs, or titles only when performing user-initiated tab actions.
- **`storage`**: Persists user preferences, rules, and local data inside `chrome.storage` without external servers.
- **`contextMenus`**: Adds right-click browser context menu actions for quick workflows.
- **`clipboardWrite`**: Copies formatted text, citations, markdown, or images cleanly to the system clipboard.
- **`scripting`**: Injects local styles or reader/helper scripts into pages when requested.
- **`notifications`**: Displays local desktop reminder notifications with interactive action buttons.

All data stays inside your browser profile. See [PRIVACY.md](PRIVACY.md).

## Install Locally (Developer Mode)
1. Clone or download this repository:
   ```bash
   git clone https://github.com/parthwagh9999/cleanhref.git
   ```
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the cloned `cleanhref` folder.

## Project Structure
```text
cleanhref/
.gitignore
LICENSE.md
PRIVACY.md
README.md
background.js
manifest.json
docs/
  preview.png
  01-overview.png
  02-action.png
  03-controls.png
  04-result.png
icons/
  icon128.png
  icon16.png
  icon48.png
popup/
  popup.css
  popup.html
  popup.js
```

## License
Source-Available for **Personal, Non-Commercial Use Only**. See [LICENSE.md](LICENSE.md).
