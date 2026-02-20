
import './loadEnv.js';
import { PDFDocument } from 'pdf-lib';
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from 'fs';
import path from 'path';
import { config } from '../config.js';

const startTime = performance.now();

function log(msg) {
  const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
  console.log(`[${elapsed}s] ${msg}`);
}

async function run() {
  const sourceDir = path.resolve(config.mergeSourceDir);
  const outDir = path.resolve(config.mergedDocsDir);
  const outFile = config.mergedOutputFilename;
  const outPath = path.join(outDir, outFile);

  log(`Source directory: ${sourceDir}`);
  log(`Output file: ${outPath}`);

  let files;
  try {
    files = readdirSync(sourceDir, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.pdf'))
      .map((e) => path.join(sourceDir, e.name))
      .sort((a, b) => path.basename(a).localeCompare(path.basename(b)));
  } catch (err) {
    if (err.code === 'ENOENT') {
      log(`Source directory not found: ${sourceDir}. Run the crawler first (npm start).`);
      process.exit(1);
    }
    throw err;
  }

  if (files.length === 0) {
    log('No PDF files found in source directory. Run the crawler first (npm start) or set RPA_MERGE_SOURCE_DIR.');
    process.exit(1);
  }

  log(`Merging ${files.length} PDF(s)...`);

  const mergedPdf = await PDFDocument.create();
  let totalPages = 0;

  for (const filePath of files) {
    const name = path.basename(filePath);
    const bytes = readFileSync(filePath);
    const pdf = await PDFDocument.load(bytes);
    const indices = pdf.getPageIndices();
    const copied = await mergedPdf.copyPages(pdf, indices);
    copied.forEach((p) => mergedPdf.addPage(p));
    totalPages += indices.length;
    log(`  + ${name} (${indices.length} page(s))`);
  }

  mkdirSync(outDir, { recursive: true });
  const mergedBytes = await mergedPdf.save();
  writeFileSync(outPath, mergedBytes);

  const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
  log(`Done. ${totalPages} page(s) in 1 file: ${outPath} (${elapsed}s)`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
