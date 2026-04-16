import { exportData } from './export.js';

// UI State
let currentTab = 'tab-contacts';

// 1. Tab Switching Logic
document.querySelectorAll('.tab-link').forEach(button => {
  button.addEventListener('click', () => {
    // Remove active class from all
    document.querySelectorAll('.tab-link').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    // Add to current
    button.classList.add('active');
    document.getElementById(button.dataset.target).classList.add('active');
    currentTab = button.dataset.target;
  });
});

// 2. Main Extract Button
document.getElementById('startBtn').addEventListener('click', async () => {
  const status = document.getElementById('statusMsg');
  const format = document.getElementById('exportFormat').value;
  const groupName = document.getElementById('groupName').value || "WhatsApp_Export";
  
  status.innerText = "⏳ Injecting script...";

  // Get active browser tab
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // Decide which scrape function to run based on the Tab
  let scrapeType = (currentTab === 'tab-groups') ? 'GROUP' : 'CONTACTS';

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['js/scraper.js']
  }, () => {
    // Once script is loaded, trigger the function
    chrome.tabs.sendMessage(tab.id, { action: "SCRAPE", type: scrapeType }, (response) => {
      if (chrome.runtime.lastError || !response) {
        status.innerText = "❌ Error: Reload WhatsApp Web.";
        return;
      }
      
      if (response.data.length === 0) {
        status.innerText = "⚠️ No contacts found. Did you scroll?";
        return;
      }

      status.innerText = `✅ Processing ${response.data.length} contacts...`;
      exportData(response.data, groupName, format);
      status.innerText = "🎉 Download Started!";
    });
  });
});