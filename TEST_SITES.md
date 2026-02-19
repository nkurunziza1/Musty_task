# Test sites for the RPA PDF crawler

Use these public sites to verify the crawler (whole-data mode, no search). Set `RPA_BASE_URL` in `.env` to one of them and run `npm start`.

---

## Recommended: Sample-Files.com (PDF page)

**URL:** `https://sample-files.com/documents/pdf/`

- One page with many direct PDF links (basic-text.pdf, sample-report.pdf, etc.).
- No search needed; default selectors work.
- Good for quick runs and performance checks (stick to a few small PDFs if you want to stay under 8–16s).

**.env:**
```env
RPA_BASE_URL=https://sample-files.com/documents/pdf/
```

---

## Other options

| Site | URL | Notes |
|------|-----|--------|
| **Sample PDF (single page)** | `https://sample-files.com/documents/sample-pdf/` | Fewer links, very simple. |
| **IRS forms (list)** | `https://www.irs.gov/pub/irs-pdf/` | Many PDFs; may have rate limits or blocks. |
| **Census publications** | `https://www2.census.gov/library/publications/` | Government PDFs; browse to a subfolder and use that as `RPA_BASE_URL`. |
| **Wikipedia (PDF export)** | `https://en.wikipedia.org/wiki/PDF` | Some “Download as PDF” links; selectors may need tuning. |

For the **≤16s / ≤8s** target, start with **sample-files.com** and a small set of PDFs (e.g. limit how many you download in code, or use a page that only lists a few).
