import './loadEnv.js';
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'fs';
import path from 'path';
import { config } from '../config.js';
import { selectors } from './selectors.js';

const startTime = performance.now();

function log(msg) {
  const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
  console.log(`[${elapsed}s] ${msg}`);
}

/**
 * Ensures output directory exists. Uses absolute path for consistent behavior on Windows.
 */
function ensureOutputDir() {
  const dir = path.resolve(config.outputDir);
  mkdirSync(dir, { recursive: true });
  log(`Output directory: ${dir}`);
  return dir;
}

/**
 * Collect PDF links from the current page.
 */
async function collectPdfLinksFromPage(page) {
  return page.locator(selectors.pdfLinks).evaluateAll((anchors) =>
    anchors.map((a) => ({ href: a.href, text: a.textContent?.trim() || a.href }))
  );
}

/**
 * Run the RPA crawl: navigate (and optionally search), collect PDF links from page(s), download and save.
 */
async function run() {
  const outputDir = ensureOutputDir();
  const { baseUrl, useSearch, searchAddress, headless, pageLoadTimeout, navigationTimeout, maxPagesToCrawl } = config;

  log('Launching browser (Chromium)...');
  const browser = await chromium.launch({
    headless,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const context = await browser.newContext({
    acceptDownloads: true,
    ignoreHTTPSErrors: true,
  });

  const page = await context.newPage();
  page.setDefaultTimeout(navigationTimeout);
  page.setDefaultNavigationTimeout(pageLoadTimeout);

  try {
    // ——— Step 1: Go to target site ———
    log(`Navigating to ${baseUrl}`);
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });

    // ——— Step 2: Optional search (only when RPA_USE_SEARCH=true) ———
    if (useSearch && searchAddress) {
      log(`Searching for: "${searchAddress}"`);
      const searchInput = page.locator(selectors.searchInput).first();
      await searchInput.waitFor({ state: 'visible', timeout: 5000 });
      await searchInput.fill(searchAddress);
      const searchButton = page.locator(selectors.searchButton).first();
      if (await searchButton.count() > 0) {
        await searchButton.click();
      } else {
        await searchInput.press('Enter');
      }
      if (selectors.resultsContainer) {
        await page.locator(selectors.resultsContainer).first().waitFor({ state: 'visible', timeout: 8000 });
      } else {
        await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
      }
    } else {
      log('Crawl mode: extracting all PDFs from page content (no search).');
    }

    // ——— Step 3: Collect PDF links (from this page and optionally more pages) ———
    const seen = new Set();
    let pdfLinks = await collectPdfLinksFromPage(page);
    pdfLinks.forEach((l) => seen.add(l.href));

    if (maxPagesToCrawl > 1) {
      const baseOrigin = new URL(baseUrl).origin;
      const pageLinks = await page.locator('a[href]').evaluateAll((anchors, origin) => {
        const urls = [];
        for (const a of anchors) {
          try {
            const u = new URL(a.href);
            if (u.origin === origin && u.href !== origin + '/' && !urls.includes(u.href)) urls.push(u.href);
          } catch (_) {}
        }
        return urls.slice(0, 50);
      }, baseOrigin);
      for (let i = 0; i < Math.min(maxPagesToCrawl - 1, pageLinks.length); i++) {
        try {
          await page.goto(pageLinks[i], { waitUntil: 'domcontentloaded', timeout: 8000 });
          const more = await collectPdfLinksFromPage(page);
          more.forEach((l) => {
            if (!seen.has(l.href)) {
              seen.add(l.href);
              pdfLinks.push(l);
            }
          });
        } catch (_) {}
      }
    }

    if (pdfLinks.length === 0) {
      log('No PDF links found. Check selectors in src/selectors.js or RPA_SELECTOR_* env vars.');
      await browser.close();
      return { count: 0, elapsed: (performance.now() - startTime) / 1000 };
    }

    log(`Found ${pdfLinks.length} PDF link(s). Downloading...`);

    const { downloadTimeout, maxPdfSizeBytes, downloadRetry } = config;

    const downloadOne = async (href, filename, filepath, isRetry = false) => {
      const response = await page.request.get(href, { timeout: downloadTimeout });
      if (!response.ok()) return { ok: false, skip: `HTTP ${response.status()}` };
      const contentLength = response.headers()['content-length'];
      const size = contentLength ? parseInt(contentLength, 10) : 0;
      if (maxPdfSizeBytes > 0 && size > maxPdfSizeBytes) {
        return { ok: false, skip: `size ${(size / 1024 / 1024).toFixed(1)}MB > max ${(maxPdfSizeBytes / 1024 / 1024).toFixed(1)}MB` };
      }
      const buffer = await response.body();
      writeFileSync(filepath, buffer);
      return { ok: true };
    };

    const saved = [];
    for (let i = 0; i < pdfLinks.length; i++) {
      const { href, text } = pdfLinks[i];
      const filename = sanitizeFilename(text || path.basename(new URL(href).pathname) || `document-${i + 1}`) + '.pdf';
      const filepath = path.join(outputDir, filename);

      let result;
      try {
        result = await downloadOne(href, filename, filepath);
      } catch (err) {
        if (downloadRetry) {
          try {
            result = await downloadOne(href, filename, filepath);
          } catch (retryErr) {
            log(`Skip ${filename}: ${retryErr.message}`);
            continue;
          }
        } else {
          log(`Skip ${filename}: ${err.message}`);
          continue;
        }
      }
      if (result.ok) {
        saved.push(filepath);
        log(`Saved: ${filename}`);
      } else {
        log(`Skip ${filename}: ${result.skip}`);
      }
    }

    await browser.close();
    const elapsed = (performance.now() - startTime) / 1000;
    log(`Done. ${saved.length} PDF(s) saved in ${elapsed.toFixed(2)}s.`);
    if (elapsed <= 8) log('Target met: ≤8s');
    else if (elapsed <= 16) log('Target met: ≤16s');
    else log('Over 16s — consider optimizing selectors, timeouts, or network.');
    return { count: saved.length, paths: saved, elapsed };
  } catch (err) {
    await browser.close();
    log(`Error: ${err.message}`);
    throw err;
  }
}

function sanitizeFilename(name) {
  return name.replace(/[<>:"/\\|?*]/g, '_').slice(0, 200) || 'document';
}

const dryRun = process.argv.includes('--dry-run');
if (dryRun) {
  console.log('Dry run: would use config', { ...config, outputDir: config.outputDir });
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
