import "./loadEnv.js";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";
import { config } from "../config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const crawlScript = path.join(projectRoot, "src", "index.js");

function runCrawl() {
  const now = new Date().toISOString();
  console.log(`[${now}] Running crawl...`);
  const child = spawn(process.execPath, [crawlScript], {
    cwd: projectRoot,
    stdio: "inherit",
    env: process.env,
  });
  child.on("close", (code) => {
    console.log(
      `[${new Date().toISOString()}] Crawl finished with code ${code}\n`,
    );
  });
  child.on("error", (err) => {
    console.error("Crawl error:", err);
  });
}

if (config.cronIntervalSeconds > 0) {
  console.log(
    `Scheduler started. Crawl will run every ${config.cronIntervalSeconds} second(s). Press Ctrl+C to stop.\n`,
  );
  runCrawl();
  setInterval(runCrawl, config.cronIntervalSeconds * 1000);
} else if (config.cronSchedule && config.cronSchedule.trim()) {
  const cron = await import("node-cron");
  const { schedule, validate } = cron.default || cron;
  if (!validate(config.cronSchedule)) {
    console.error("Invalid RPA_CRON_SCHEDULE:", config.cronSchedule);
    process.exit(1);
  }
  console.log("Cron scheduler started. Crawl will run at:", config.cronSchedule);
  console.log("Press Ctrl+C to stop.\n");
  schedule(config.cronSchedule, runCrawl);
} else {
  console.error(
    'Set RPA_CRON_SCHEDULE in .env (e.g. "0 9 * * *") or RPA_CRON_INTERVAL_SECONDS (e.g. 10 for every 10 seconds).',
  );
  process.exit(1);
}
