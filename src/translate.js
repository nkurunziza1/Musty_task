import './loadEnv.js';
import { readFileSync, mkdirSync, writeFileSync, unlinkSync, readdirSync } from 'fs';
import path from 'path';
import os from 'os';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { config } from '../config.js';

const startTime = performance.now();

function log(msg) {
  const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
  console.log(`[${elapsed}s] ${msg}`);
}

/** Extract text from image-based PDF using OCR (Korean). Used when pdf-parse returns no text. Requires GraphicsMagick. */
async function extractTextViaOcr(pdfBuffer, numpages = 99) {
  const { fromBuffer } = await import('pdf2pic');
  const { createWorker } = await import('tesseract.js');
  log('PDF has no text layer; extracting via OCR (Korean). Requires GraphicsMagick (brew install graphicsmagick).');
  const worker = await createWorker('kor', 1, { logger: () => {} });
  const textParts = [];
  const tmpDir = path.join(os.tmpdir(), `rpa-translate-ocr-${Date.now()}`);
  mkdirSync(tmpDir, { recursive: true });
  const cleanup = () => {
    try {
      for (const f of readdirSync(tmpDir)) unlinkSync(path.join(tmpDir, f));
    } catch (_) {}
  };
  try {
    const convert = fromBuffer(pdfBuffer, {
      format: 'png',
      density: 150,
      savePath: tmpDir,
      saveFilename: 'page',
    });
    for (let p = 1; p <= numpages; p++) {
      try {
        log(`  OCR page ${p}...`);
        const result = await convert(p, { responseType: 'image' });
        const imgPath = result?.path || path.join(tmpDir, `page.${p}.png`);
        if (!imgPath) continue;
        const { data } = await worker.recognize(imgPath);
        if (data?.text?.trim()) textParts.push(data.text.trim());
      } catch (pageErr) {
        if (p === 1) throw pageErr;
        break;
      }
    }
  } finally {
    cleanup();
    await worker.terminate();
  }
  return textParts.join('\n\n');
}

function chunkText(text, maxLen = 4500) {
  const chunks = [];
  let i = 0;
  while (i < text.length) {
    let end = Math.min(i + maxLen, text.length);
    if (end < text.length) {
      const lastSpace = text.lastIndexOf(' ', end);
      const lastNewline = text.lastIndexOf('\n', end);
      const last = Math.max(lastSpace, lastNewline);
      if (last > i) end = last + 1;
    }
    chunks.push(text.slice(i, end).trim());
    i = end;
  }
  return chunks.filter((c) => c.length > 0);
}

async function run() {
  const sourcePath = path.resolve(config.translateSourcePath);
  const outDir = path.resolve(config.translateOutputDir);
  const outFile = config.translateOutputFilename;
  const outPath = path.join(outDir, outFile);

  log(`Source PDF: ${sourcePath}`);
  log(`Output PDF: ${outPath}`);

  let buffer;
  try {
    buffer = readFileSync(sourcePath);
  } catch (err) {
    if (err.code === 'ENOENT') {
      log(`Source PDF not found. Run merge first (npm run merge) or set RPA_TRANSLATE_SOURCE.`);
      process.exit(1);
    }
    throw err;
  }

  log('Extracting text from PDF...');
  const pdfParse = (await import('pdf-parse')).default;
  const { text: rawText, numpages } = await pdfParse(buffer);
  let text = (rawText || '').trim();
  if (!text || text.length < 30) {
    try {
      text = await extractTextViaOcr(buffer, numpages);
    } catch (ocrErr) {
      const msg = ocrErr?.message || String(ocrErr);
      if (/gs|ghostscript|postscript delegate|execvp failed/i.test(msg)) {
        log('OCR failed: Ghostscript is required to convert PDF pages to images.');
        log('Install it: brew install ghostscript  (macOS)  or  apt install ghostscript  (Linux).');
      } else if (/gm|graphicsmagick|spawn|ENOENT|imagemagick/i.test(msg)) {
        log('OCR failed: GraphicsMagick is required for image-only PDFs.');
        log('Install it: brew install graphicsmagick  (macOS)  or  apt install graphicsmagick  (Linux).');
      }
      throw ocrErr;
    }
    if (!text || text.length < 10) {
      log('No text found in PDF (and OCR returned nothing). Exiting.');
      process.exit(1);
    }
    log(`Extracted ${text.length} chars via OCR from ${numpages} page(s).`);
  } else {
    log(`Extracted ${text.length} chars from ${numpages} page(s).`);
  }
  log('Translating (Korean → English)...');
  const { translate } = await import('@vitalets/google-translate-api');
  const chunks = chunkText(text);
  let translated = '';
  for (let i = 0; i < chunks.length; i++) {
    try {
      const { text: t } = await translate(chunks[i], { from: 'ko', to: 'en' });
      translated += (t || '') + (i < chunks.length - 1 ? ' ' : '');
      if (i < chunks.length - 1) await new Promise((r) => setTimeout(r, 300));
    } catch (err) {
      log(`Translate chunk ${i + 1} failed: ${err.message}. Using original.`);
      translated += chunks[i] + (i < chunks.length - 1 ? ' ' : '');
    }
  }
  let translatedText = translated.trim() || text;
  // StandardFonts.Helvetica (WinAnsi) only supports Latin-1; replace other chars so PDF build doesn't throw
  translatedText = translatedText.replace(/[^\x20-\x7E\xA0-\xFF]/g, '?');

  log('Building translated PDF...');
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSize = 11;
  const margin = 50;
  const lineHeight = fontSize * 1.3;
  const pageWidth = 595;
  const pageHeight = 842;
  const maxWidth = pageWidth - 2 * margin;

  const lines = [];
  const words = translatedText.split(/\s+/).filter((w) => w.length > 0);
  let line = '';
  for (const w of words) {
    const candidate = line ? line + ' ' + w : w;
    const width = font.widthOfTextAtSize(candidate, fontSize);
    if (width <= maxWidth) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = w.length * (fontSize * 0.6) > maxWidth ? w : w;
    }
  }
  if (line) lines.push(line);

  const linesPerPage = Math.floor((pageHeight - 2 * margin) / lineHeight);
  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;
  let count = 0;

  for (const lineText of lines) {
    if (count > 0 && count % linesPerPage === 0) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }
    page.drawText(lineText, {
      x: margin,
      y,
      size: fontSize,
      font,
      color: rgb(0, 0, 0),
    });
    y -= lineHeight;
    count++;
  }

  mkdirSync(outDir, { recursive: true });
  const bytes = await pdfDoc.save();
  writeFileSync(outPath, bytes);

  const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
  log(`Done. Translated PDF: ${outPath} (${elapsed}s)`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
