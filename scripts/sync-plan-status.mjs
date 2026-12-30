#!/usr/bin/env node
/**
 * Syncs data/seo-plan.json status="completed" with existing validated article files in src/content/articles/.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const existing = new Set(
  fs.existsSync(ARTICLES_DIR)
    ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""))
    : []
);

let completed = 0;
for (const item of plan) {
  if (existing.has(item.slug)) {
    item.status = "completed";
    completed++;
  } else {
    item.status = "pending";
  }
}

const lines = plan.map((item) => "  " + JSON.stringify(item));
fs.writeFileSync(PLAN_PATH, "[\n" + lines.join(",\n") + "\n]\n", "utf8");
console.log(`Synced data/seo-plan.json: ${completed}/${plan.length} completed.`);
