#!/usr/bin/env node
/**
 * Deep SEO & Anti-Cannibalization Auditor for data/seo-plan.json
 */
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));

const VALID_CLUSTERS = new Set([
  "cometas-infantiles-recreativas",
  "cometas-acrobaticas-deportivas",
  "cometas-traccion-power-kites",
  "cometas-gigantes-parafoil-3d",
  "carretes-lineas-accesorios",
  "fabricacion-mantenimiento-cultura",
]);
const VALID_SUBTYPES = new Set([
  "top-ranking",
  "single-product",
  "product-type",
  "brand",
  "vs-comparison",
]);

const errors = [];
const slugs = new Set();
const titles = new Set();
const metas = new Set();
const kws = new Set();
const bySlug = new Map(plan.map((p) => [p.slug, p]));

const subtypeCounts = {};
const clusterIndexed = {};
const clusterTotal = {};
const monthCounts = {};

let txCount = 0;
let infoCount = 0;
let imgCount = 0;
let indexedCount = 0;
let vaultCount = 0;

for (const p of plan) {
  if (!VALID_CLUSTERS.has(p.cluster)) errors.push(`Invalid cluster ${p.cluster} on ${p.slug}`);
  if (!/^[a-z0-9-]+$/.test(p.slug)) errors.push(`Invalid slug format: ${p.slug}`);
  if (/202[4-9]|203\d/.test(p.slug)) errors.push(`Year in slug (must be evergreen): ${p.slug}`);
  if (slugs.has(p.slug)) errors.push(`Duplicate slug: ${p.slug}`);
  slugs.add(p.slug);

  const nt = (p.title || "").trim().toLowerCase();
  if (!nt || titles.has(nt)) errors.push(`Duplicate/empty title: ${p.title}`);
  titles.add(nt);

  const nm = (p.metaDescription || "").trim().toLowerCase();
  if (!nm || metas.has(nm)) errors.push(`Duplicate/empty metaDescription on ${p.slug}`);
  metas.add(nm);

  const nk = (p.primaryKeyword || "").trim().toLowerCase();
  if (!nk || kws.has(nk)) errors.push(`Duplicate/empty primaryKeyword: ${p.primaryKeyword} (${p.slug})`);
  kws.add(nk);

  clusterTotal[p.cluster] = (clusterTotal[p.cluster] || 0) + 1;

  if (p.seoStatus === "indexed") {
    indexedCount++;
    clusterIndexed[p.cluster] = (clusterIndexed[p.cluster] || 0) + 1;
  } else if (p.seoStatus === "vault") {
    vaultCount++;
  } else {
    errors.push(`Invalid seoStatus ${p.seoStatus} on ${p.slug}`);
  }

  const m = (p.releaseAt || "").slice(0, 7);
  monthCounts[m] = (monthCounts[m] || 0) + 1;

  if (p.type === "transactional") {
    txCount++;
    if (!VALID_SUBTYPES.has(p.transactionalSubtype)) {
      errors.push(`Invalid transactionalSubtype ${p.transactionalSubtype} on ${p.slug}`);
    }
    subtypeCounts[p.transactionalSubtype] = (subtypeCounts[p.transactionalSubtype] || 0) + 1;
    if (!Array.isArray(p.amazonBrandsModels) || p.amazonBrandsModels.length < 1) {
      errors.push(`Missing amazonBrandsModels on ${p.slug}`);
    }
    if (p.minWords !== 1100) errors.push(`Expected minWords=1100 on TX ${p.slug}`);
    if (p.requiresImage) {
      imgCount++;
      if (p.seoStatus !== "indexed") errors.push(`requiresImage item not indexed: ${p.slug}`);
      if (!p.uniqueVisualBrief || p.uniqueVisualBrief.length < 25) {
        errors.push(`Missing uniqueVisualBrief on ${p.slug}`);
      }
    }
  } else if (p.type === "informational") {
    infoCount++;
    if (p.transactionalSubtype !== null) errors.push(`INFO has subtype on ${p.slug}`);
    if (p.requiresImage) errors.push(`INFO cannot have requiresImage: ${p.slug}`);
    if (p.minWords !== 850) errors.push(`Expected minWords=850 on INFO ${p.slug}`);
  } else {
    errors.push(`Invalid type ${p.type} on ${p.slug}`);
  }

  for (const rel of p.relatedClusterSlugs || []) {
    const target = bySlug.get(rel);
    if (!target) {
      errors.push(`Broken relatedClusterSlug ${rel} on ${p.slug}`);
    } else if (target.releaseAt > p.releaseAt) {
      errors.push(`Future vault link: ${p.slug} (${p.releaseAt}) -> ${rel} (${target.releaseAt})`);
    }
  }
}

for (const c of VALID_CLUSTERS) {
  if ((clusterIndexed[c] || 0) < 3) {
    errors.push(`Cluster ${c} has fewer than 3 indexed Wave 1 articles: ${clusterIndexed[c] || 0}`);
  }
}

if (plan.length !== 260) errors.push(`Expected 260 total, got ${plan.length}`);
if (txCount !== 120) errors.push(`Expected 120 transactional, got ${txCount}`);
if (infoCount !== 140) errors.push(`Expected 140 informational, got ${infoCount}`);
if (imgCount !== 20) errors.push(`Expected 20 requiresImage, got ${imgCount}`);
if (indexedCount !== 52) errors.push(`Expected 52 indexed Wave 1, got ${indexedCount}`);
if (vaultCount !== 208) errors.push(`Expected 208 vault, got ${vaultCount}`);

if (errors.length > 0) {
  console.error(`SEO PLAN AUDIT FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 40)) console.error("  -", e);
  process.exit(1);
}

console.log(
  `OK: ${plan.length} articles (${txCount} transactional, ${infoCount} informational), ${imgCount} requiresImage (all indexed), ${indexedCount} indexed Wave 1, ${vaultCount} vault ISR, 0 cannibalization, 0 future-vault links`
);
console.log("Subtypes:", subtypeCounts);
console.log("Indexed per cluster:", clusterIndexed);
console.log("Total per cluster:", clusterTotal);
console.log("Schedule by month:", monthCounts);
