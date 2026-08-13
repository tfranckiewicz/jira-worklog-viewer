# Jira Worklog Viewer (Chrome / Firefox extension)

A React + TypeScript browser extension for viewing and managing Jira Cloud worklogs as a timesheet (table view) or calendar — with no separate server, deployed as a Chrome/Firefox popup.

## Sign-in modes

- **Browser session** (preferred inside the extension): reuses cookies from an already signed-in `*.atlassian.net` tab, no API token needed.
- **API token** (fallback, and the only option when running via `npm run dev`): domain + email + token, kept in `sessionStorage` for 8 hours.

## Features

- Table and calendar views, CSV export.
- Quick date-range presets (Today, Yesterday, This week, Last week, This month, Last month, Last 7/30 days) plus a custom range.
- Filters (date range, projects, grouping, time format) and the active view are remembered in `localStorage` between sessions.
- English (default) and Polish, detected automatically from the browser's language.
- Works identically as a popup and as a full tab ("Open in tab").

## Development

```sh
npm install
npm run dev
```

The dev server includes a local proxy at `/jira-proxy/...` to work around Jira Cloud's CORS restrictions when testing outside the extension context.

## Build

```sh
npm run build
```

`dist/manifest.json` is copied from `public/manifest.json` (Chrome). For Firefox, swap in `public/manifest.firefox.json` as `manifest.json` before packaging — it additionally declares `browser_specific_settings.gecko` (including `data_collection_permissions`, required by Mozilla).

### Load unpacked in Chrome

1. `chrome://extensions`
2. Enable Developer mode
3. **Load unpacked** → select `dist/`

### Load temporarily in Firefox

1. Build with the Firefox manifest swapped in (see above)
2. `about:debugging` → **This Firefox** → **Load Temporary Add-on** → select any file inside `dist/`

## Permissions

Only `host_permissions: ["https://*.atlassian.net/*"]` — no `activeTab`, no `tabs`. Detecting an open Jira tab (`src/hooks/useJiraAuth.ts`) works by querying `chrome.tabs.query({ url: "https://*.atlassian.net/*" })`, which Chrome and Firefox both allow without either permission, as long as the extension already has host permissions for that URL pattern.

## Forge backup

State of the Forge app from before restoring the Chrome Extension lives at:

`/Users/tfranckiewicz/Desktop/jira-forge-backup`
