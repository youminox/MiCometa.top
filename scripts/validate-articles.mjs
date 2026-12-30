#!/usr/bin/env node
/**
 * Article Quality & SEO Gate Validator for MiCometa.top
 * Usage:
 *   node scripts/validate-articles.mjs --all
 *   node scripts/validate-articles.mjs --slugs slug1,slug2
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

const BANNED_CLICHES = [
  "en el mundo actual",
  "en la era digital actual",
  "en la era digital",
  "sumérgete en",
  "sumergete en",
  "ya seas un experto o un principiante",
  "ya sea que seas un principiante o un experto",
  "en conclusión",
  "en conclusion",
  "es crucial destacar que",
];

function countWords(str) {
  if (!str) return 0;
  return String(str)
    .replace(/<[^>]+>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function totalArticleWords(art) {
  let n = 0;
  n += countWords(art.title);
  n += countWords(art.directAnswer);
  if (art.comparisonTable) {
    n += (art.comparisonTable.headers || []).reduce((a, h) => a + countWords(h), 0);
    for (const r of art.comparisonTable.rows || []) {
      n += r.reduce((a, c) => a + countWords(c), 0);
    }
  }
  for (const p of art.products || []) {
    n += countWords(p.name) + countWords(p.bestFor) + countWords(p.analysis);
    n += (p.keySpecs || []).reduce((a, s) => a + countWords(s), 0);
    n += (p.pros || []).reduce((a, s) => a + countWords(s), 0);
    n += (p.cons || []).reduce((a, s) => a + countWords(s), 0);
  }
  for (const s of art.sections || []) {
    n += countWords(s.heading);
    n += (s.paragraphs || []).reduce((a, x) => a + countWords(x), 0);
    n += (s.bullets || []).reduce((a, x) => a + countWords(x), 0);
    if (s.callout) n += countWords(s.callout.label) + countWords(s.callout.text);
    if (s.table) {
      n += (s.table.headers || []).reduce((a, h) => a + countWords(h), 0);
      for (const r of s.table.rows || []) n += r.reduce((a, c) => a + countWords(c), 0);
    }
  }
  if (art.buyersGuide) {
    n += countWords(art.buyersGuide.heading);
    n += (art.buyersGuide.paragraphs || []).reduce((a, x) => a + countWords(x), 0);
  }
  for (const f of art.faqs || []) {
    n += countWords(f.question) + countWords(f.answer);
  }
  return n;
}

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const planBySlug = new Map(plan.map((p) => [p.slug, p]));

const args = process.argv.slice(2);
const slugArgIdx = args.indexOf("--slugs");
let targetSlugs = [];
if (slugArgIdx >= 0 && args[slugArgIdx + 1]) {
  targetSlugs = args[slugArgIdx + 1].split(",").map((s) => s.trim()).filter(Boolean);
} else if (args.includes("--all")) {
  targetSlugs = plan.map((p) => p.slug);
} else {
  targetSlugs = fs.existsSync(ARTICLES_DIR)
    ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""))
    : [];
}

const errors = [];
let passed = 0;

for (const slug of targetSlugs) {
  const planItem = planBySlug.get(slug);
  if (!planItem) {
    errors.push(`[${slug}] not found in data/seo-plan.json`);
    continue;
  }
  const fp = path.join(ARTICLES_DIR, `${slug}.json`);
  if (!fs.existsSync(fp)) {
    errors.push(`[${slug}] missing file src/content/articles/${slug}.json`);
    continue;
  }

  let art;
  try {
    art = JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch (e) {
    errors.push(`[${slug}] invalid JSON: ${e.message}`);
    continue;
  }

  const wc = totalArticleWords(art);
  const minW = planItem.type === "transactional" ? 1100 : 850;
  if (wc < minW) {
    errors.push(`[${slug}] word count ${wc} < strict minimum ${minW} (${planItem.type})`);
  }

  if (art.type !== planItem.type) errors.push(`[${slug}] type mismatch`);
  if (art.cluster !== planItem.cluster) errors.push(`[${slug}] cluster mismatch`);
  if (art.seoStatus !== planItem.seoStatus) errors.push(`[${slug}] seoStatus mismatch`);
  if (art.releaseAt !== planItem.releaseAt) errors.push(`[${slug}] releaseAt mismatch`);
  if (art.publishedAt !== planItem.releaseAt || art.updatedAt !== planItem.releaseAt) {
    errors.push(`[${slug}] publishedAt/updatedAt must match releaseAt (${planItem.releaseAt})`);
  }

  if (!Array.isArray(art.products) || art.products.length < 1) {
    errors.push(`[${slug}] must include at least 1 real Amazon product card`);
  }
  if (!Array.isArray(art.faqs) || art.faqs.length < 3) {
    errors.push(`[${slug}] must include at least 3 FAQs`);
  }
  if (!Array.isArray(art.sections) || art.sections.length < 3) {
    errors.push(`[${slug}] must include at least 3 sections`);
  }
  if (planItem.type === "transactional" && !art.comparisonTable) {
    errors.push(`[${slug}] transactional article missing comparisonTable`);
  }
  if (planItem.type === "informational" && art.requiresImage) {
    errors.push(`[${slug}] informational article must have requiresImage=false`);
  }

  const fullText = JSON.stringify(art).toLowerCase();
  for (const phrase of BANNED_CLICHES) {
    if (fullText.includes(phrase)) {
      errors.push(`[${slug}] contains banned AI cliche: "${phrase}"`);
    }
  }

  for (const s of art.sections || []) {
    for (const lnk of s.inlineLinks || []) {
      const m = (lnk.href || "").replace(/^\/+|\/+$/g, "");
      const targetPlan = planBySlug.get(m);
      if (targetPlan && targetPlan.releaseAt > planItem.releaseAt) {
        errors.push(`[${slug}] inlineLink to future vault slug ${m} (${targetPlan.releaseAt} > ${planItem.releaseAt})`);
      }
    }
  }

  if (!errors.some((e) => e.startsWith(`[${slug}]`))) passed++;
}

if (errors.length > 0) {
  console.error(`ARTICLE VALIDATION FAILED (${errors.length} issues, ${passed}/${targetSlugs.length} passed):`);
  for (const e of errors.slice(0, 60)) console.error("  -", e);
  process.exit(1);
}

console.log(
  `OK: ${passed}/${targetSlugs.length} articles passed word-count (>=1100 TX / >=850 INFO), structure, Amazon products, anti-cliche, and progressive link checks`
);
