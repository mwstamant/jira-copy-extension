// Function to execute the copy action
function executeCopyAction(tabId, menuItemId) {
  chrome.scripting.executeScript({
    target: { tabId: tabId },
    args: [menuItemId],
    func: (menuItemId) => {
      // This function runs in the page context
      const showNotification = (text, bgColor = '#0052cc') => {
        const notification = document.createElement('div');
        notification.textContent = text;
        notification.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: ${bgColor};
          color: white;
          padding: 12px 20px;
          border-radius: 4px;
          z-index: 10000;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          font-size: 14px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
          max-width: min(70vw, 600px);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        `;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 2000);
      };

      const copyToClipboard = async (text) => {
        try {
          await navigator.clipboard.writeText(text);
          showNotification(`Copied: ${text}`);
          return;
        } catch (_err) {
          // Fallback for contexts where Clipboard API is blocked
          try {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.setAttribute('readonly', '');
            textarea.style.cssText = 'position:fixed;top:-9999px;left:-9999px;';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            textarea.remove();
            showNotification(`Copied: ${text}`);
            return;
          } catch (_fallbackErr) {
            showNotification('Copy failed. Check extension permissions.', '#cc0000');
            alert('Failed to copy text to clipboard.');
          }
        }
      };

      const extractIssueKeyFromUrl = () => {
        const url = window.location.href;
        const browseMatch = url.match(/\/browse\/([A-Z][A-Z0-9_]+-\d+)/i);
        if (browseMatch) return browseMatch[1].toUpperCase();

        // New Jira URL formats often contain /issues/KEY
        const issuesMatch = url.match(/\/issues\/([A-Z][A-Z0-9_]+-\d+)/i);
        if (issuesMatch) return issuesMatch[1].toUpperCase();

        // Query parameter fallback
        const selectedIssueMatch = url.match(/[?&](?:selectedIssue|issueKey)=([A-Z][A-Z0-9_]+-\d+)/i);
        if (selectedIssueMatch) return selectedIssueMatch[1].toUpperCase();

        return null;
      };

      if (menuItemId === 'copyJiraKey') {
        // Try to find the issue key from the page
        let issueKey = null;

        // Method 1: From the URL
        issueKey = extractIssueKeyFromUrl();

        // Method 2: From the page title
        if (!issueKey) {
          const titleMatch = document.title.match(/\[([A-Z]+-\d+)\]/);
          if (titleMatch) {
            issueKey = titleMatch[1];
          }
        }

        // Method 3: From data attributes or issue key element
        if (!issueKey) {
          const keyElement = document.querySelector('[data-test-id="issue.views.issue-base.foundation.breadcrumbs.breadcrumb-current-issue-container"]');
          if (keyElement) {
            issueKey = keyElement.textContent.trim();
          }
        }

        // Method 4: Look for issue key pattern in the page
        if (!issueKey) {
          const issueKeyElement = document.querySelector('#key-val, [data-testid="issue.views.field.rich-text.issue-key"]');
          if (issueKeyElement) {
            issueKey = issueKeyElement.textContent.trim();
          }
        }

        if (issueKey) {
          copyToClipboard(issueKey);
        } else {
          alert('Could not find Jira issue key on this page');
        }
      } else if (menuItemId === 'copyJiraSummary') {
        // Try to find the issue summary
        let summary = null;

        // Method 1: From the page title (remove issue key part)
        const titleText = document.title;
        const summaryMatch = titleText.match(/\[.+?\]\s+(.+?)(?:\s+-\s+Jira|\s*$)/);
        if (summaryMatch) {
          summary = summaryMatch[1].trim();
        }

        // Method 2: From summary field
        if (!summary) {
          const summaryElement = document.querySelector('#summary-val, [data-testid="issue.views.field.rich-text.summary"]');
          if (summaryElement) {
            summary = summaryElement.textContent.trim();
          }
        }

        // Method 3: From h1 heading
        if (!summary) {
          const h1Element = document.querySelector('h1[data-test-id="issue.views.issue-base.foundation.summary.heading"]');
          if (h1Element) {
            summary = h1Element.textContent.trim();
          }
        }

        if (summary) {
          copyToClipboard(summary);
        } else {
          alert('Could not find Jira issue summary on this page');
        }
      } else if (menuItemId === 'copyJiraFull') {
        // Extract issue key, link, and summary
        let issueKey = null;
        let summary = null;
        let link = null;

        // Get issue key from URL
        issueKey = extractIssueKeyFromUrl();
        if (issueKey) {
          link = window.location.origin + '/browse/' + issueKey;
        }

        // Fallback: try to get issue key from page title
        if (!issueKey) {
          const titleMatch = document.title.match(/\[([A-Z]+-\d+)\]/);
          if (titleMatch) {
            issueKey = titleMatch[1];
          }
        }

        // Fallback: try other methods for issue key
        if (!issueKey) {
          const keyElement = document.querySelector('[data-test-id="issue.views.issue-base.foundation.breadcrumbs.breadcrumb-current-issue-container"]');
          if (keyElement) {
            issueKey = keyElement.textContent.trim();
          }
        }

        if (!issueKey) {
          const issueKeyElement = document.querySelector('#key-val, [data-testid="issue.views.field.rich-text.issue-key"]');
          if (issueKeyElement) {
            issueKey = issueKeyElement.textContent.trim();
          }
        }

        // If we still don't have a link, construct it
        if (issueKey && !link) {
          link = window.location.origin + '/browse/' + issueKey;
        }

        // Get summary from page title
        const titleText = document.title;
        const summaryMatch = titleText.match(/\[.+?\]\s+(.+?)(?:\s+-\s+Jira|\s*$)/);
        if (summaryMatch) {
          summary = summaryMatch[1].trim();
        }

        // Fallback: try to get summary from DOM
        if (!summary) {
          const summaryElement = document.querySelector('#summary-val, [data-testid="issue.views.field.rich-text.summary"]');
          if (summaryElement) {
            summary = summaryElement.textContent.trim();
          }
        }

        if (!summary) {
          const h1Element = document.querySelector('h1[data-test-id="issue.views.issue-base.foundation.summary.heading"]');
          if (h1Element) {
            summary = h1Element.textContent.trim();
          }
        }

        // Format: [KEY](link) [summary] - renders as clickable link in Notion
        if (issueKey && link && summary) {
          const formatted = `[${issueKey}](${link}) [${summary}]`;
          copyToClipboard(formatted);
        } else if (issueKey && link) {
          const formatted = `[${issueKey}](${link})`;
          copyToClipboard(formatted);
        } else {
          alert('Could not find complete Jira issue information on this page');
        }
      }
    }
  });
}

const ATLASSIAN_URL_PATTERNS = ['*://*.atlassian.net/*'];

// Create context menu items when extension is installed
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'copyJiraKey',
    title: 'Copy Issue Key',
    contexts: ['page', 'selection'],
    documentUrlPatterns: ATLASSIAN_URL_PATTERNS
  });

  chrome.contextMenus.create({
    id: 'copyJiraSummary',
    title: 'Copy Issue Summary',
    contexts: ['page', 'selection'],
    documentUrlPatterns: ATLASSIAN_URL_PATTERNS
  });

  chrome.contextMenus.create({
    id: 'copyJiraFull',
    title: 'Copy Issue Key Link + Summary',
    contexts: ['page', 'selection'],
    documentUrlPatterns: ATLASSIAN_URL_PATTERNS
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'copyJiraKey' || info.menuItemId === 'copyJiraSummary' || info.menuItemId === 'copyJiraFull') {
    executeCopyAction(tab.id, info.menuItemId);
  }
});

function isLikelyJiraIssueUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    const host = url.hostname.toLowerCase();

    // Restrict keyboard commands to Jira Cloud hosts only.
    // (Can be expanded later if self-hosted hosts are added to manifest permissions.)
    if (!host.endsWith('.atlassian.net')) return false;

    const path = url.pathname;
    if (/\/browse\/[A-Z][A-Z0-9_]+-\d+/i.test(path)) return true;
    if (/\/issues\/[A-Z][A-Z0-9_]+-\d+/i.test(path)) return true;
    if (/[?&](selectedIssue|issueKey)=[A-Z][A-Z0-9_]+-\d+/i.test(url.search)) return true;

    return false;
  } catch (_err) {
    return false;
  }
}

// Handle keyboard shortcuts
chrome.commands.onCommand.addListener((command) => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab || !tab.url) return;

    // Keyboard shortcuts should only fire on actual Jira issue URLs.
    if (!isLikelyJiraIssueUrl(tab.url)) return;

    executeCopyAction(tab.id, command);
  });
});
