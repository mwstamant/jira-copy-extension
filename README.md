# Jira Copy Helper
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-yellow?style=for-the-badge&logo=javascript&logoColor=black)
![Platform](https://img.shields.io/badge/Platform-Chrome%20Extension-blue?style=for-the-badge&logo=googlechrome&logoColor=white)

A lightweight Chrome extension that copies Jira issue details from Jira Cloud pages via context menu actions and keyboard shortcuts.

## :bookmark: Overview

Jira Copy Helper is designed for fast issue sharing from `*.atlassian.net` pages. Key features:

- **Copy issue key** — copies values like `PROJ-123`
- **Copy issue summary** — copies the issue title/summary text
- **Copy full format** — copies `[KEY](link) [summary]` for tools like Notion/Markdown workflows
- **Context menu support** — right-click actions on Jira pages
- **Keyboard shortcuts** — command-based quick copy actions
- **URL safety gating** — shortcuts only execute on likely Jira issue URLs (`/browse/KEY-123`, `/issues/KEY-123`, `selectedIssue`, `issueKey`)
- **Clipboard fallback** — uses Clipboard API with `execCommand('copy')` fallback for restricted contexts
- **Visual feedback** — in-page toast notifications for copy success/failure

## :wrench: Configuration

This extension does not require user-facing setup files. Behavior is configured through the manifest and Chrome shortcut settings.

### Settings

| Setting | Description | Default |
| ------- | ----------- | ------- |
| `copyJiraKey` shortcut | Copy Jira issue key command | `Ctrl+Shift+K` (`Command+Shift+K` on macOS) |
| `copyJiraSummary` shortcut | Copy Jira issue summary command | `Ctrl+Shift+S` (`Command+Shift+S` on macOS) |
| `copyJiraFull` shortcut | Copy key + link + summary command | `Ctrl+Shift+L` (`Command+Shift+L` on macOS) |

### :dvd: Configuration Details

- Manifest version: `3`
- Required permissions: `contextMenus`, `activeTab`, `scripting`
- Host permissions: `*://*.atlassian.net/*`
- Background service worker: `background.js`
- Content script: `content.js`
- Commands: `copyJiraKey`, `copyJiraSummary`, `copyJiraFull`
- Icons: `icon16.png`, `icon48.png`, `icon128.png`

## :rocket: Usage

### Prerequisites

- Google Chrome (current stable version recommended)
- Jira Cloud pages under `*.atlassian.net`
- Local checkout of this repository

### Installation

```bash
cd jira-copy-extension
```

If needed:

```bash
git clone <repo-url>
cd jira-copy-extension
```

Then in Chrome:
1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select your local `jira-copy-extension` folder

Optional shortcut customization:
1. Open `chrome://extensions/shortcuts`
2. Find **Jira Copy Helper**
3. Set/adjust command shortcuts as needed

### Running the Extension

On a Jira issue page:
1. Use right-click menu and choose one of:
   - **Copy Issue Key**
   - **Copy Issue Summary**
   - **Copy Issue Key Link + Summary**
2. Or trigger keyboard shortcuts for the same actions.

## :outbox_tray: Output

1. **Clipboard text** — copied key, summary, or formatted full string
2. **Toast notification** — temporary on-page success/error message
3. **Issue extraction sources** — URL, title, and Jira DOM selectors as fallbacks

## :sos: Troubleshooting

- **Shortcut does nothing on non-Jira pages**: Expected. Commands are gated to Jira issue-like URLs on `*.atlassian.net`.
- **Context menu item missing**: Confirm you are on a Jira Cloud page and extension is enabled.
- **Copy fails**: Reload the page and extension; some pages block Clipboard API and fallback may still fail in restricted frames.
- **Wrong/empty summary**: Jira UI variants may change selectors; try issue page refresh or use key-only action.
- **Shortcut conflict**: Reassign in `chrome://extensions/shortcuts` if Chrome/macOS/global shortcuts overlap.

## :scroll: Notes

- URL parsing supports multiple Jira URL styles (`/browse/`, `/issues/`, query params).
- Full output format is `[KEY](https://<site>.atlassian.net/browse/KEY) [summary]`.
- Context menu items are restricted by `documentUrlPatterns` to Jira Cloud hosts.
- `content.js` tracks SPA navigation and refreshes extracted issue metadata when URL changes.
