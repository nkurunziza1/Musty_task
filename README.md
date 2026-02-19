# RPA PDF Crawler — Quest 1: Crawling

RPA process to **extract PDF files** from a target website and **save them locally**. Two modes: **whole data** (default — get all PDFs from the page content, no search) or **search mode** (search for an address first, then get PDFs). Built for performance: **target ≤16s**, stretch **≤8s**.

---

## Requirements

- **Node.js** 18+
- **Windows** (as per task; the script runs on macOS/Linux too, but submission expects Windows)
- **Playwright** (browsers installed once via `npx playwright install chromium`)

---

## Quick Start

### 1. Clone and install

```bash
git clone <your-repo-url>
cd rpa-pdf-crawler
npm install
npx playwright install chromium
```

### 2. Configure target site

Copy the example env and edit:

```bash
copy .env.example .env
```

Edit `.env`:

```env
RPA_BASE_URL=https://your-actual-target-site.com
RPA_OUTPUT_DIR=C:/rpa-output
```

- **Default (whole data):** The crawler opens the site and extracts all PDF links from the page — no search step.
- **Search mode:** Set `RPA_USE_SEARCH=true` and `RPA_SEARCH_ADDRESS=Your address` to search first, then collect PDFs from results.

On Windows you can use forward slashes in paths (`C:/rpa-output`) or escaped backslashes.

### 3. Run the crawler

```bash
npm start
```

Or:

```bash
npm run crawl
```

PDFs are saved under `RPA_OUTPUT_DIR` (default: `./output`). The console prints elapsed time and whether the 16s / 8s target was met.

---

## Project structure

```
.
├── config.js           # Central config (env-based)
├── .env.example        # Env template
├── .env                # Your secrets (create from .env.example)
├── package.json
├── README.md
└── src/
    ├── loadEnv.js      # Optional .env loader
    ├── selectors.js    # CSS selectors for search box, button, PDF links
    └── index.js        # Main RPA script
```

---

## Configuration

| Variable | Description | Default |
|----------|-------------|--------|
| `RPA_BASE_URL` | Target website URL | `https://example.com` |
| `RPA_USE_SEARCH` | `true` = search then PDFs; `false`/unset = get all PDFs from page (whole data) | (false) |
| `RPA_SEARCH_ADDRESS` | Address or search term — only when `RPA_USE_SEARCH=true` | — |
| `RPA_MAX_PAGES` | When not using search: max pages to crawl for PDFs (1 = base URL only) | `1` |
| `RPA_OUTPUT_DIR` | Where to save PDFs | `./output` |
| `RPA_HEADLESS` | Set to `false` to see the browser | (headless) |
| `RPA_PAGE_LOAD_TIMEOUT` | Page load timeout (ms) | `15000` |
| `RPA_NAVIGATION_TIMEOUT` | Navigation timeout (ms) | `10000` |
| `RPA_SELECTOR_SEARCH_INPUT` | CSS selector for search input | (see selectors.js) |
| `RPA_SELECTOR_SEARCH_BUTTON` | CSS selector for submit button | (see selectors.js) |
| `RPA_SELECTOR_PDF_LINKS` | CSS selector for PDF links | `a[href$=".pdf"]` etc. |
| `RPA_SELECTOR_RESULTS_CONTAINER` | Optional container for results | (none) |
| `RPA_DOWNLOAD_TIMEOUT` | Timeout per PDF download (ms) | `60000` |
| `RPA_MAX_PDF_SIZE_BYTES` | Skip PDFs larger than this (0 = no limit) | `0` |
| `RPA_DOWNLOAD_RETRY` | Retry failed downloads once | (true) |

---

## Customizing selectors

If the default selectors don’t match your target site:

1. Open the site in Chrome, press **F12** (DevTools).
2. Find the **search input** (e.g. `input#address`), **search button**, and **PDF links**.
3. Set env vars or edit `src/selectors.js`:

```env
RPA_SELECTOR_SEARCH_INPUT=#address
RPA_SELECTOR_SEARCH_BUTTON=button.search-btn
RPA_SELECTOR_PDF_LINKS=a[href*=".pdf"]
RPA_SELECTOR_RESULTS_CONTAINER=.results
```

Or in `src/selectors.js`:

```js
export const selectors = {
  searchInput: '#address',
  searchButton: 'button.search-btn',
  pdfLinks: 'a[href*=".pdf"]',
  resultsContainer: '.results',
};
```

---

## Performance (≤16s / ≤8s)

- **Single browser, one context** — no extra browser instances.
- **Direct PDF fetch** — uses `page.request.get()` for PDF URLs instead of opening new tabs.
- **`domcontentloaded`** for initial page — avoid waiting for full “load” when not needed.
- **Short timeouts** — fail fast; tune `RPA_PAGE_LOAD_TIMEOUT` and `RPA_NAVIGATION_TIMEOUT` per site.
- **Headless by default** — faster than headed; set `RPA_HEADLESS=false` only for debugging.
- **Reuse session (optional)** — set `RPA_USER_DATA_DIR` to a folder to reuse profile between runs (can speed up repeat tests).

If the site uses **click-to-download** (no direct PDF URL), the script can be adapted to use `page.waitForEvent('download')` and then `download.saveAs()`; see Playwright [Download](https://playwright.dev/docs/api/class-download) API.

---

## One-shot run

**macOS / Linux:**

```bash
./scripts/run.sh
```

**Windows** (Command Prompt or PowerShell in the project folder):

```cmd
npm install
npx playwright install chromium
copy .env.example .env
REM Edit .env with notepad or your editor
npm start
```

Or double-click `scripts/run.bat` after configuring `.env`.

---

## Deliverables checklist

1. **Code** — This repo (Github link).
2. **Instructions** — This README (setup and usage).
3. **Loom video** — Record the RPA process and performance (e.g. run `npm start` and show time and saved PDFs).

---

## License

MIT.
