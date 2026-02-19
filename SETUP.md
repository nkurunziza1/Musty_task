# Setup & usage (evaluator)

Minimal steps to run the RPA PDF crawler on Windows.

## Prerequisites

- **Node.js 18+** — [nodejs.org](https://nodejs.org/)
- **Windows** (as per task requirements)

## Steps

1. **Clone the repo**
   ```bash
   git clone <github-link>
   cd musty_tasks
   ```

2. **Install dependencies**
   ```bash
   npm install
   npx playwright install chromium
   ```

3. **Configure**
   - Copy `.env.example` to `.env`
   - Set `RPA_BASE_URL` to the target website
   - Set `RPA_SEARCH_ADDRESS` to the address to search for
   - Optionally set `RPA_OUTPUT_DIR` (e.g. `C:/rpa-output`)

4. **Run**
   ```bash
   npm start
   ```
   Or double‑click `scripts/run.bat` (after editing `.env` once).

5. **Check**
   - Console shows elapsed time (target ≤16s, stretch ≤8s)
   - PDFs appear in the output directory

For full configuration and selector customization, see **README.md**.
