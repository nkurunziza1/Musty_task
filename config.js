import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const config = {
  baseUrl: process.env.RPA_BASE_URL || "https://example.com",
  useSearch: process.env.RPA_USE_SEARCH === "true",
  searchAddress: process.env.RPA_SEARCH_ADDRESS || "",
  outputDir: process.env.RPA_OUTPUT_DIR || path.join(__dirname, "output"),
  pageLoadTimeout: Number(process.env.RPA_PAGE_LOAD_TIMEOUT) || 15000,
  navigationTimeout: Number(process.env.RPA_NAVIGATION_TIMEOUT) || 10000,
  headless: process.env.RPA_HEADLESS !== "false",
  userDataDir: process.env.RPA_USER_DATA_DIR || undefined,
  maxPagesToCrawl: Math.max(1, parseInt(process.env.RPA_MAX_PAGES, 10) || 1),
  downloadTimeout: Number(process.env.RPA_DOWNLOAD_TIMEOUT) || 60000,
  maxPdfSizeBytes: Number(process.env.RPA_MAX_PDF_SIZE_BYTES) || 0,
  downloadRetry: process.env.RPA_DOWNLOAD_RETRY !== "false",
  detectPdfByContentType:
    process.env.RPA_DETECT_PDF_BY_CONTENT_TYPE !== "false",

  mergedDocsDir:
    process.env.RPA_MERGED_DOCS ||
    process.env.RPA_MARGED_DOCS ||
    path.join(__dirname, "output", "merged_docs"),

  mergeSourceDir:
    process.env.RPA_MERGE_SOURCE_DIR ||
    process.env.RPA_OUTPUT_DIR ||
    path.join(__dirname, "output"),

  mergedOutputFilename: process.env.RPA_MERGED_FILENAME || "merged.pdf",
  translateOutputDir:
    process.env.RPA_KOREA_TRANSLATED ||
    process.env.RPA_KOREA_TRANSILATED ||
    path.join(__dirname, "output", "korea_translated"),

  translateSourcePath:
    process.env.RPA_TRANSLATE_SOURCE ||
    path.join(
      process.env.RPA_MERGED_DOCS ||
        process.env.RPA_MARGED_DOCS ||
        path.join(__dirname, "output", "merged_docs"),
      process.env.RPA_MERGED_FILENAME || "merged.pdf",
    ),

  translateOutputFilename:
    process.env.RPA_TRANSLATE_OUTPUT_FILENAME || "translated.pdf",

  cronSchedule: process.env.RPA_CRON_SCHEDULE || "",
  cronIntervalSeconds: Math.max(
    1,
    parseInt(process.env.RPA_CRON_INTERVAL_SECONDS, 10) || 0,
  ),
};
