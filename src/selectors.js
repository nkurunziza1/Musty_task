/**
 * Selectors for the target website. Customize these to match your actual site DOM.
 * Use browser DevTools (F12) to inspect the search input, submit button, and PDF links.
 *
 * @see README.md#customizing-selectors
 */
export const selectors = {
  /** Search input (e.g. input[name="address"], #search, .search-input) */
  searchInput: process.env.RPA_SELECTOR_SEARCH_INPUT || 'input[type="text"], input[name="search"], input[name="q"], #search, .search-input',

  /** Submit / search button (e.g. button[type="submit"], .btn-search) */
  searchButton: process.env.RPA_SELECTOR_SEARCH_BUTTON || 'button[type="submit"], input[type="submit"], [type="submit"], .search-btn, button:has-text("Search")',

  /** Links that point to PDFs (href ending with .pdf or content-type pdf) */
  pdfLinks: process.env.RPA_SELECTOR_PDF_LINKS || 'a[href$=".pdf"], a[href*=".pdf?"], a[download][href*=".pdf"]',

  /** Optional: container that wraps search results (to wait for before scraping links) */
  resultsContainer: process.env.RPA_SELECTOR_RESULTS_CONTAINER || null,
};
