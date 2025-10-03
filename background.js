// Function to create a new popup window and store its tab's ID
async function createNewPopupWindow(url) {
  const windowOptions = {
    url: url,
    type: 'popup',
    width: 1200,
    height: 700
  };
  const newWindow = await chrome.windows.create(windowOptions);
  
  if (newWindow.tabs && newWindow.tabs.length > 0) {
    const tabId = newWindow.tabs[0].id;
    await chrome.storage.session.set({ tradingViewTabId: tabId });
  }
}

// Function to handle opening or updating the chart
async function openOrUpdateChart(stockSymbol) {
  if (!stockSymbol) return;

  // EDGE CASE HANDLER: Check if the symbol already has an exchange prefix.
  // If it does (e.g., "BSE:RELIANCE"), use it as is.
  // If not, default to "NSE:".
  const tradingViewSymbol = stockSymbol.includes(':') ? stockSymbol : `NSE:${stockSymbol}`;
  const tradingViewUrl = `https://in.tradingview.com/chart/?symbol=${tradingViewSymbol}`;

  const data = await chrome.storage.session.get('tradingViewTabId');
  const tabId = data.tradingViewTabId;

  if (tabId) {
    try {
      const tab = await chrome.tabs.get(tabId);
      await chrome.tabs.update(tabId, { url: tradingViewUrl });
      await chrome.windows.update(tab.windowId, { focused: true });
    } catch (error) {
      await createNewPopupWindow(tradingViewUrl);
    }
  } else {
    await createNewPopupWindow(tradingViewUrl);
  }
}

// Listen for messages from the content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "openChart" && message.symbol) {
    openOrUpdateChart(message.symbol);
  }
  return true;
});