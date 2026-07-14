// Content script for Jira Copy Helper
// This script runs on Jira pages and can be extended with additional functionality

// Store Jira issue data for quick access
let jiraData = {
  issueKey: null,
  summary: null
};

// Extract Jira issue data from the page
function extractJiraData() {
  // Extract issue key
  const urlMatch = window.location.href.match(/\/browse\/([A-Z]+-\d+)/);
  if (urlMatch) {
    jiraData.issueKey = urlMatch[1];
  }

  // Extract summary from title or page
  const titleMatch = document.title.match(/\[.+?\]\s+(.+?)(?:\s+-\s+Jira|\s*$)/);
  if (titleMatch) {
    jiraData.summary = titleMatch[1].trim();
  }

  return jiraData;
}

// Initialize on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', extractJiraData);
} else {
  extractJiraData();
}

// Re-extract when URL changes (for single-page app navigation)
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    extractJiraData();
  }
}).observe(document, { subtree: true, childList: true });
