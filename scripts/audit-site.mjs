#!/usr/bin/env node
/**
 * Post-build site audit for MiCometa.top
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const IMAGES_DIR = path.join(ROOT, "public", "images", "articles");
const todayIso = new Date().toISOString().slice(0, 10);

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const index = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));

const publishedToday = index.filter((a) => a.seoStatus === "indexed" || a.releaseAt <= todayIso);
const vaultToday = index.filter((a) => a.seoStatus === "vault" && a.releaseAt > todayIso);

let imgErrors = 0;
if (fs.existsSync(IMAGES_DIR)) {
  const imgs = fs.readdirSync(IMAGES_DIR).filter((f) => f.endsWith(".webp"));
  if (imgs.length > 20) {
    console.error(`ERROR: ${imgs.length} images found (> 20 cap)`);
    imgErrors++;
  }
  for (const f of imgs) {
    const sz = fs.statSync(path.join(IMAGES_DIR, f)).size;
    if (sz >= 100 * 1024) {
      console.error(`ERROR: ${f} is ${(sz / 1024).toFixed(1)} KB (>= 100 KB)`);
      imgErrors++;
    }
  }
}

console.log("=== MiCometa.top SITE AUDIT ===");
console.log(`Plan total: ${plan.length}`);
console.log(`Indexed in article-index.json: ${index.length}`);
console.log(`Published today (${todayIso}): ${publishedToday.length}`);
console.log(`Vault (noindex, follow until releaseAt): ${vaultToday.length}`);

// Check a client-side file does not import article-index.json or articles dir
const clientFiles = [
  "src/components/Header.tsx",
  "src/components/ClientEffects.tsx",
  "src/components/ChatWidget.tsx",
  "src/components/KiteRecommenderSuite.tsx",
  "src/components/AmazonButton.tsx",
  "src/components/home/RavelKiteScrollFilm.tsx",
  "src/components/home/RavelKiteShowcaseSection.tsx",
];
let leaks = 0;
for (const cf of clientFiles) {
  const txt = fs.readFileSync(path.join(ROOT, cf), "utf8");
  if (txt.includes("article-index.json") || txt.includes("seo-plan.json") || txt.includes("content/articles")) {
    console.error(`ERROR: Data leak in client component ${cf}`);
    leaks++;
  }
}

// Check owner page compliance
const ownerSrc = fs.readFileSync(path.join(ROOT, "src/app/carlos-eden-lingan-borja/page.tsx"), "utf8");
const footerSrc = fs.readFileSync(path.join(ROOT, "src/components/Footer.tsx"), "utf8");
const hasCharlieHeading = /<h2[^>]*>[^<]*Charlie Lingan[^<]*<\/h2>/i.test(ownerSrc);
const footerHasExactPhrase = footerSrc.includes("Esta web es Propiedad de");
const footerHasExternalCharlie = footerSrc.includes("https://charlielingan.com");

// Check Home components contain zero knitwear/CloudFront references
const homeFiles = [
  "src/components/home/RavelKiteScrollFilm.tsx",
  "src/components/home/RavelKiteShowcaseSection.tsx",
];
const forbiddenHomePattern = /d8j0ntlcm91z4|cloudfront\.net|Indumentaria|jumper|knitwear/i;
let homeAssetErrors = 0;
for (const hf of homeFiles) {
  const txt = fs.readFileSync(path.join(ROOT, hf), "utf8");
  const match = txt.match(forbiddenHomePattern);
  if (match) {
    console.error(`ERROR: Forbidden knitwear/CloudFront reference "${match[0]}" in ${hf}`);
    homeAssetErrors++;
  }
}

console.log(`Client bundle data leaks: ${leaks}`);
console.log(`Home knitwear/CloudFront errors: ${homeAssetErrors}`);
console.log(`Image errors: ${imgErrors}`);
console.log(`Owner page H2 contains "Charlie Lingan": ${hasCharlieHeading}`);
console.log(`Footer exact ownership text: ${footerHasExactPhrase}`);
console.log(`Footer external charlielingan.com links (must be false): ${footerHasExternalCharlie}`);

if (
  leaks > 0 ||
  homeAssetErrors > 0 ||
  imgErrors > 0 ||
  !hasCharlieHeading ||
  !footerHasExactPhrase ||
  footerHasExternalCharlie
) {
  process.exit(1);
}
console.log("SITE AUDIT PASSED");
