let hoverTimer;

// This function handles the logic when the mouse is OVER a potential target
const handleMouseOver = (event) => {
  // Clear any previous timer to reset the delay
  clearTimeout(hoverTimer);

  let stockSymbol = null;
  const hostname = window.location.hostname;

  try {
    // --- Logic for Chartink.com ---
    if (hostname.includes('chartink.com')) {
      const tableRow = event.target.closest('tr');
      if (tableRow) {
        const symbolCell = tableRow.querySelector('td:nth-child(3)');
        if (symbolCell) {
          const symbolText = symbolCell.textContent.trim();
          if (symbolText && symbolText === symbolText.toUpperCase() && !symbolText.includes(' ')) {
            stockSymbol = symbolText;
          }
        }
      }
    }

    // --- Logic for Screener.in ---
    if (hostname.includes('screener.in')) {
      const linkElement = event.target.closest('a');
      const href = linkElement ? linkElement.getAttribute('href') : null;
      if (href && href.startsWith('/company/')) {
        stockSymbol = href.split('/')[2];
      }
    }
  } catch (error) {
    console.error("Error parsing stock symbol:", error);
  }

  // If a symbol was found, start the 1-second timer
  if (stockSymbol) {
    hoverTimer = setTimeout(() => {
      chrome.runtime.sendMessage({
        action: "openChart",
        symbol: stockSymbol
      });
    }, 1000); // 1 second delay
  }
};

// This function handles the logic when the mouse LEAVES an area
const handleMouseOut = () => {
  // If the mouse leaves the target area, cancel the timer
  clearTimeout(hoverTimer);
};

// Attach the listeners to the document
document.addEventListener('mouseover', handleMouseOver);
document.addEventListener('mouseout', handleMouseOut);