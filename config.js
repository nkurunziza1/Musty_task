/**
 * RPA Crawler configuration.
 * Override via environment variables (e.g. .env or shell) for different targets.
 */

import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const config = {
  /** Base URL of the target website to crawl */
  baseUrl: process.env.RPA_BASE_URL || "https://example.com",

  /** If true, search for RPA_SEARCH_ADDRESS first; if false, crawl page(s) and get all PDFs (whole data) */
  useSearch: process.env.RPA_USE_SEARCH === "true",

  /** Address (or search query) to look up — only used when RPA_USE_SEARCH=true */
  searchAddress: process.env.RPA_SEARCH_ADDRESS || "",

  /** Directory where PDFs will be saved (absolute path recommended on Windows) */
  outputDir: process.env.RPA_OUTPUT_DIR || path.join(__dirname, "output"),

  /** Timeout for page load (ms). Lower = fail faster; tune per target. */
  pageLoadTimeout: Number(process.env.RPA_PAGE_LOAD_TIMEOUT) || 15000,

  /** Timeout for navigation / search (ms) */
  navigationTimeout: Number(process.env.RPA_NAVIGATION_TIMEOUT) || 10000,

  /** Run browser in headless mode (true = no window; set false for debugging) */
  headless: process.env.RPA_HEADLESS !== "false",

  /** Optional: custom user data dir to reuse sessions (can speed up repeat runs) */
  userDataDir: process.env.RPA_USER_DATA_DIR || undefined,

  /** Max number of pages to crawl for PDFs when not using search (1 = base URL only; increase to follow links) */
  maxPagesToCrawl: Math.max(1, parseInt(process.env.RPA_MAX_PAGES, 10) || 1),

  /** Timeout per PDF download (ms). Increase for large files or slow connections. */
  downloadTimeout: Number(process.env.RPA_DOWNLOAD_TIMEOUT) || 60000,

  /** Max PDF size to download (bytes). Larger files are skipped to avoid timeouts. 0 = no limit. */
  maxPdfSizeBytes: Number(process.env.RPA_MAX_PDF_SIZE_BYTES) || 0,

  /** Retry failed downloads once (true by default). */
  downloadRetry: process.env.RPA_DOWNLOAD_RETRY !== "false",

  /** When no .pdf links found, probe page links by HEAD request for Content-Type: application/pdf. Set to "false" to disable. */
  detectPdfByContentType:
    process.env.RPA_DETECT_PDF_BY_CONTENT_TYPE !== "false",

  /** Directory where merged PDF is saved (Quest 2). Supports RPA_MERGED_DOCS or RPA_MARGED_DOCS. */
  mergedDocsDir:
    process.env.RPA_MERGED_DOCS ||
    process.env.RPA_MARGED_DOCS ||
    path.join(__dirname, "output", "merged_docs"),

  /** Directory to read PDFs from for merging (default: same as outputDir = extracted PDFs). */
  mergeSourceDir:
    process.env.RPA_MERGE_SOURCE_DIR ||
    process.env.RPA_OUTPUT_DIR ||
    path.join(__dirname, "output"),

  /** Output filename for the merged PDF. */
  mergedOutputFilename: process.env.RPA_MERGED_FILENAME || "merged.pdf",

  /**  Directory where translated PDF is saved. Supports RPA_KOREA_TRANSLATED or RPA_KOREA_TRANSILATED. */
  translateOutputDir:
    process.env.RPA_KOREA_TRANSLATED ||
    process.env.RPA_KOREA_TRANSILATED ||
    path.join(__dirname, "output", "korea_translated"),

  /**  Source PDF to translate (Korean → English). Default: merged PDF from Quest 2. */
  translateSourcePath:
    process.env.RPA_TRANSLATE_SOURCE ||
    path.join(
      process.env.RPA_MERGED_DOCS ||
        process.env.RPA_MARGED_DOCS ||
        path.join(__dirname, "output", "merged_docs"),
      process.env.RPA_MERGED_FILENAME || "merged.pdf",
    ),

  /**  Output filename for the translated PDF. */
  translateOutputFilename:
    process.env.RPA_TRANSLATE_OUTPUT_FILENAME || "translated.pdf",

  /** Cron: run crawl at this schedule (e.g. "0 9 * * *" = 9:00 daily). Empty = disabled. */
  cronSchedule: process.env.RPA_CRON_SCHEDULE || "",

  /** Run crawl every N seconds (e.g. 10). Overrides cron when set. Useful for testing. */
  cronIntervalSeconds: Math.max(
    1,
    parseInt(process.env.RPA_CRON_INTERVAL_SECONDS, 10) || 0,
  ),
};
