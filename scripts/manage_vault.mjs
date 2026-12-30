#!/usr/bin/env node
/**
 * Vault CLI for MiCometa.top ISR Drip Publishing
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const todayIso = new Date().toISOString().slice(0, 10);

function readPlan() {
  return JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
}

function savePlanCompact(plan) {
  const lines = plan.map((item) => "  " + JSON.stringify(item));
  fs.writeFileSync(PLAN_PATH, "[\n" + lines.join(",\n") + "\n]\n", "utf8");
}

const cmd = process.argv[2] || "status";
const plan = readPlan();

if (cmd === "status") {
  const indexed = plan.filter((p) => p.seoStatus === "indexed" || p.releaseAt <= todayIso);
  const vault = plan.filter((p) => p.seoStatus === "vault" && p.releaseAt > todayIso);
  const byMonth = new Map();
  for (const p of plan) {
    const m = (p.releaseAt || "unknown").slice(0, 7);
    byMonth.set(m, (byMonth.get(m) || 0) + 1);
  }
  console.log("=== MiCometa.top VAULT STATUS ===");
  console.log(`Today: ${todayIso}`);
  console.log(`Total in plan: ${plan.length}`);
  console.log(`Active / Indexed today: ${indexed.length}`);
  console.log(`Remaining in Vault: ${vault.length}`);
  console.log("Schedule by month:");
  for (const [m, cnt] of Array.from(byMonth.entries()).sort()) {
    console.log(`  ${m}: ${cnt} articles`);
  }
  const doneCount = plan.filter((p) => p.status === "completed").length;
  console.log(`Authored status=completed: ${doneCount}/${plan.length}`);
} else if (cmd === "release") {
  const idx = process.argv.indexOf("--count");
  const count = idx >= 0 ? Number.parseInt(process.argv[idx + 1] || "0", 10) : 0;
  if (!count || count <= 0) {
    console.error("Usage: node scripts/manage_vault.mjs release --count N");
    process.exit(1);
  }
  const candidates = plan
    .filter((p) => p.seoStatus === "vault" && p.releaseAt > todayIso)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);
  for (const c of candidates) {
    c.seoStatus = "indexed";
    c.releaseAt = todayIso;
    const fp = path.join(ARTICLES_DIR, `${c.slug}.json`);
    if (fs.existsSync(fp)) {
      const art = JSON.parse(fs.readFileSync(fp, "utf8"));
      art.seoStatus = "indexed";
      art.releaseAt = todayIso;
      art.publishedAt = todayIso;
      art.updatedAt = todayIso;
      fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
    }
  }
  savePlanCompact(plan);
  console.log(`Released ${candidates.length} vault articles for ${todayIso}. Run rebuild-article-index.mjs next.`);
} else {
  console.error("Unknown command. Use: status | release --count N");
  process.exit(1);
}
