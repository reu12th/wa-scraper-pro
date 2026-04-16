// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "SCRAPE") {
    let data = [];
    
    if (request.type === 'GROUP') {
      data = scrapeAnyVisibleNumbers();
    } else {
      data = scrapeAnyVisibleNumbers(); // Re-use logic for now, can be specialized later
    }
    
    sendResponse({ data: data });
  }
});

function scrapeAnyVisibleNumbers() {
  // 1. The "Catch-All" Regex for International Numbers
  // Matches: +234 800..., (555) 123..., etc.
  const regex = /(?:\+?\d{1,4})?[\s-]?\(?\d{2,4}\)?[\s-]?\d{3,4}[\s-]?\d{3,4}/g;
  
  // 2. Get the entire HTML (handles visible lists)
  const bodyText = document.body.innerText; 
  const found = bodyText.match(regex);

  if (!found) return [];

  // 3. Clean and Validate
  const unique = [...new Set(found.map(num => num.replace(/[\s-()]/g, '')))];
  
  // Filter out short numbers (likely dates or counts)
  return unique.filter(n => n.length > 7 && n.length < 16);
}