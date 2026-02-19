/**
 * RPA Crawler configuration.
 * Override via environment variables (e.g. .env or shell) for different targets.
 */

import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const config = {
  /** Base URL of the target website to crawl */
  baseUrl: process.env.RPA_BASE_URL || 'https://example.com',

  /** If true, search for RPA_SEARCH_ADDRESS first; if false, crawl page(s) and get all PDFs (whole data) */
  useSearch: process.env.RPA_USE_SEARCH === 'true',

  /** Address (or search query) to look up — only used when RPA_USE_SEARCH=true */
  searchAddress: process.env.RPA_SEARCH_ADDRESS || '',

  /** Directory where PDFs will be saved (absolute path recommended on Windows) */
  outputDir: process.env.RPA_OUTPUT_DIR || path.join(__dirname, 'output'),

  /** Timeout for page load (ms). Lower = fail faster; tune per target. */
  pageLoadTimeout: Number(process.env.RPA_PAGE_LOAD_TIMEOUT) || 15000,

  /** Timeout for navigation / search (ms) */
  navigationTimeout: Number(process.env.RPA_NAVIGATION_TIMEOUT) || 10000,

  /** Run browser in headless mode (true = no window; set false for debugging) */
  headless: process.env.RPA_HEADLESS !== 'false',

  /** Optional: custom user data dir to reuse sessions (can speed up repeat runs) */
  userDataDir: process.env.RPA_USER_DATA_DIR || undefined,

  /** Max number of pages to crawl for PDFs when not using search (1 = base URL only; increase to follow links) */
  maxPagesToCrawl: Math.max(1, parseInt(process.env.RPA_MAX_PAGES, 10) || 1),

  /** Timeout per PDF download (ms). Increase for large files or slow connections. */
  downloadTimeout: Number(process.env.RPA_DOWNLOAD_TIMEOUT) || 60000,

  /** Max PDF size to download (bytes). Larger files are skipped to avoid timeouts. 0 = no limit. */
  maxPdfSizeBytes: Number(process.env.RPA_MAX_PDF_SIZE_BYTES) || 0,

  /** Retry failed downloads once (true by default). */
  downloadRetry: process.env.RPA_DOWNLOAD_RETRY !== 'false',
};
