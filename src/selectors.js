export const selectors = {
  searchInput: process.env.RPA_SELECTOR_SEARCH_INPUT || 'input[type="text"], input[name="search"], input[name="q"], #search, .search-input',
  searchButton: process.env.RPA_SELECTOR_SEARCH_BUTTON || 'button[type="submit"], input[type="submit"], [type="submit"], .search-btn, button:has-text("Search")',
  pdfLinks: process.env.RPA_SELECTOR_PDF_LINKS || 'a[href$=".pdf"], a[href*=".pdf?"], a[href*=".pdf"], a[href*="/pdf"], a[download]',
  resultsContainer: process.env.RPA_SELECTOR_RESULTS_CONTAINER || null,
};
