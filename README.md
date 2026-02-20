# RPA PDF Crawler — Task 1, 2, 3 & 4

Step-by-step: **clone** → **extract PDFs** from a site → **merge** them into one file → **translate** (Korean → English).

**[Watch presentation (Loom)](https://www.loom.com/share/bc72fff0729a46ccb1cc6e851e88d820)**

---

## Prerequisites

- **Node.js** 18+
- **Playwright:** after `npm install`, run `npx playwright install chromium`
- **Task 3 (translate) only:** for image-only PDFs (e.g. TOPIK), install **GraphicsMagick** and **Ghostscript:**  
  `brew install graphicsmagick ghostscript` (macOS) or `apt install graphicsmagick ghostscript` (Linux)

---

## Task 4 — Clone (one-time setup)

**Goal:** Get the repo and install dependencies.

**Run:**

```bash
git clone https://github.com/nkurunziza1/Musty_task.git
cd musty_tasks
npm install
npx playwright install chromium
cp .env.example .env
```

Edit `.env`: set the URLs/paths for Task 1–3 below (or leave defaults and use the test links).

---

## Task 1 — Extract PDFs (crawl)

**Goal:** Download PDFs from a target page into a folder.

**Test link (example):**  
[https://sample-files.com/documents/pdf/](https://sample-files.com/documents/pdf/)

**Configure (in `.env`):**

```env
RPA_BASE_URL=https://sample-files.com/documents/pdf/
RPA_OUTPUT_DIR=./output/pdfs
```

**Run:**

```bash
npm run crawl
```

Or: `./scripts/extract_pdf.sh` (Mac) / `scripts\extract_pdf.bat` (Windows).

**Result:** PDFs are saved in `RPA_OUTPUT_DIR`. Console shows how many and elapsed time (target ≤16s).

**Note:** If you set `RPA_BASE_URL` to a **direct PDF URL** (e.g. a `.pdf` link), the script downloads that single file without opening a page.

### Run crawl on a schedule (cron)

The cron job runs **only Task 1 (crawl)**. It does not run merge or translate.

**Option A — Cron (e.g. daily at 9:00 AM)** — set in `.env`:

```env
RPA_CRON_SCHEDULE="0 9 * * *"
```

**Option B — Every N seconds (e.g. every 10 seconds, for testing)** — set in `.env`:

```env
RPA_CRON_INTERVAL_SECONDS=10
```

If both are set, the interval (seconds) is used. Run the scheduler (keeps running until Ctrl+C):

```bash
npm run schedule
```

Cron format: `minute hour day-of-month month day-of-week`. Examples:

| Schedule      | Meaning            |
|---------------|--------------------|
| `0 9 * * *`   | Every day at 9:00 AM |
| `0 */6 * * *`| Every 6 hours     |
| `30 8 * * 1-5`| 8:30 AM on weekdays |

Leave `RPA_CRON_SCHEDULE` empty or unset to disable. For production, run `npm run schedule` under a process manager (e.g. systemd, pm2) or add a system crontab entry that runs `npm run crawl` at your desired time.

---

## Task 2 — Merge PDFs

**Goal:** Combine all PDFs from the extract folder into one PDF.

**Configure (in `.env`):**

```env
RPA_OUTPUT_DIR=./output/pdfs
RPA_MERGED_DOCS=./output/merged_docs
RPA_MERGED_FILENAME=merged.pdf
```

Source for merge = `RPA_OUTPUT_DIR` (same as Task 1 output). Merged file goes to `RPA_MERGED_DOCS`.

**Run:**

```bash
npm run merge
```

Or: `./scripts/merge_pdf.sh` (Mac) / `scripts\merge_pdf.bat` (Windows).

**Result:** One PDF at `./output/merged_docs/merged.pdf` (or your `RPA_MERGED_FILENAME`).

**Optional:** Run Task 1 then Task 2 in one go: `npm run crawl:merge`

---

## Task 3 — Translate PDF (Korean → English)

**Goal:** Take a Korean PDF, extract text (or OCR if image-only), translate to English, and write a new PDF.

**Test link (example — direct Korean PDF):**  
[https://www.topikguide.com/TOPIK-Papers/96th-TOPIK-II-Writing-Test-Paper.pdf](https://www.topikguide.com/TOPIK-Papers/96th-TOPIK-II-Writing-Test-Paper.pdf)

**Option A — Translate the merged file from Task 2**  
Leave defaults: source = `RPA_MERGED_DOCS/merged.pdf`, output = `RPA_KOREA_TRANSLATED/translated.pdf`.

**Option B — Translate a specific PDF (e.g. the TOPIK test link)**  
1. Download the PDF or run Task 1 with `RPA_BASE_URL=https://www.topikguide.com/TOPIK-Papers/96th-TOPIK-II-Writing-Test-Paper.pdf` so it lands in `output/pdfs`.  
2. Either copy it to `output/merged_docs/merged.pdf`, or set in `.env`:

```env
RPA_TRANSLATE_SOURCE=./output/pdfs/96th-TOPIK-II-Writing-Test-Paper.pdf
RPA_KOREA_TRANSLATED=./output/korea_translated
RPA_TRANSLATE_OUTPUT_FILENAME=translated.pdf
```

**Run:**

```bash
npm run translate
```

Or: `./scripts/translate_pdf.sh` (Mac) / `scripts\translate_pdf.bat` (Windows).

**Result:** Translated PDF at `./output/korea_translated/translated.pdf`.

**Image-only PDFs (e.g. TOPIK):** If the PDF has no selectable text, the script uses OCR (Korean). You must have **GraphicsMagick** and **Ghostscript** installed (see Prerequisites).

---

## Config summary

| Use case | Key `.env` vars |
|----------|------------------|
| **Task 4** | — (clone, install, copy `.env`) |
| **Task 1** | `RPA_BASE_URL`, `RPA_OUTPUT_DIR` |
| **Task 1 (cron)** | `RPA_CRON_SCHEDULE` or `RPA_CRON_INTERVAL_SECONDS` |
| **Task 2** | `RPA_OUTPUT_DIR`, `RPA_MERGED_DOCS`, `RPA_MERGED_FILENAME` |
| **Task 3** | `RPA_TRANSLATE_SOURCE` (optional), `RPA_KOREA_TRANSLATED`, `RPA_TRANSLATE_OUTPUT_FILENAME` |

Other options (timeouts, headless, selectors, etc.) are in `.env.example`.

---

## Project layout

```
├── .env.example
├── .env
├── config.js
├── package.json
├── README.md
├── scripts/
│   ├── extract_pdf.sh / .bat   # Task 1
│   ├── merge_pdf.sh / .bat     # Task 2
│   └── translate_pdf.sh / .bat # Task 3
└── src/
    ├── index.js     # Task 1 — crawl
    ├── scheduler.js # Task 1 — cron (npm run schedule)
    ├── merge.js     # Task 2 — merge
    └── translate.js # Task 3 — translate
```
---
