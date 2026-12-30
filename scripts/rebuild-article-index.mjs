#!/usr/bin/env node
/**
 * Rebuilds lightweight data/article-index.json from src/content/articles/*.json
 * Prevents full article bodies from ever entering client JS bundles.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");

fs.mkdirSync(path.dirname(INDEX_PATH), { recursive: true });

if (!fs.existsSync(ARTICLES_DIR)) {
  fs.writeFileSync(INDEX_PATH, "[]\n", "utf8");
  console.log("No articles dir yet; wrote empty data/article-index.json");
  process.exit(0);
}

const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort();
const index = [];
for (const file of files) {
  const raw = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8"));
  index.push({
    slug: raw.slug,
    type: raw.type,
    transactionalSubtype: raw.transactionalSubtype || null,
    cluster: raw.cluster,
    title: raw.title,
    metaDescription: raw.metaDescription,
    primaryKeyword: raw.primaryKeyword,
    wordCount: raw.wordCount || 0,
    requiresImage: Boolean(raw.requiresImage),
    image: raw.image || null,
    imageWidth: raw.imageWidth || null,
    imageHeight: raw.imageHeight || null,
    imageAlt: raw.imageAlt || null,
    readTime: raw.readTime || "6 min",
    seoStatus: raw.seoStatus,
    releaseAt: raw.releaseAt,
    publishedAt: raw.publishedAt || raw.releaseAt,
    updatedAt: raw.updatedAt || raw.releaseAt,
  });
}

const lines = index.map((it) => "  " + JSON.stringify(it));
fs.writeFileSync(INDEX_PATH, "[\n" + lines.join(",\n") + "\n]\n", "utf8");
console.log(`Rebuilt data/article-index.json with ${index.length} entries.`);
