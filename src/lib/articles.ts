import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { ArticleCardDTO, ArticleData, SeoStatus, TransactionalSubtype } from "@/lib/types";

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");
const INDEX_FILE = path.join(process.cwd(), "data", "article-index.json");
const PUBLIC_DIR = path.join(process.cwd(), "public");
const MAX_WEBP_BYTES = 100 * 1024;

let cachedRawIndex: ArticleCardDTO[] | null = null;

function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Checks whether an article is publicly active and indexable at `now`.
 * Supports optional env var VAULT_PAUSE_UNTIL="YYYY-MM-DD" to freeze vault releases in Vercel without code edits.
 */
export function isArticlePublished(
  article: { seoStatus: SeoStatus; releaseAt: string },
  now: Date = new Date()
): boolean {
  if (article.seoStatus === "indexed") return true;
  const todayISO = toIsoDate(now);
  const pauseUntil = (process.env.VAULT_PAUSE_UNTIL || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(pauseUntil) && todayISO < pauseUntil) {
    return false;
  }
  return Boolean(article.releaseAt && todayISO >= article.releaseAt);
}

function hasValidLocalWebp(imagePath: string | null | undefined): boolean {
  if (!imagePath || !imagePath.startsWith("/images/articles/") || !imagePath.endsWith(".webp")) {
    return false;
  }
  const rel = imagePath.replace(/^\/+/, "");
  const abs = path.join(PUBLIC_DIR, rel);
  try {
    const stat = fs.statSync(abs);
    return stat.isFile() && stat.size > 0 && stat.size <= MAX_WEBP_BYTES;
  } catch {
    return false;
  }
}

function normalizeIndexEntry(entry: ArticleCardDTO | ArticleData): ArticleCardDTO {
  const validImg =
    entry.type === "transactional" && entry.requiresImage && hasValidLocalWebp(entry.image)
      ? entry.image
      : null;

  return {
    slug: entry.slug,
    type: entry.type,
    transactionalSubtype: entry.transactionalSubtype || null,
    cluster: entry.cluster,
    title: entry.title,
    metaDescription: entry.metaDescription,
    primaryKeyword: entry.primaryKeyword,
    wordCount: entry.wordCount || 0,
    requiresImage: Boolean(entry.requiresImage && validImg),
    image: validImg,
    imageWidth: validImg ? entry.imageWidth || 840 : null,
    imageHeight: validImg ? entry.imageHeight || 560 : null,
    imageAlt: validImg ? entry.imageAlt || entry.title : null,
    readTime: entry.readTime || "6 min",
    seoStatus: entry.seoStatus,
    releaseAt: entry.releaseAt,
    publishedAt: entry.publishedAt || entry.releaseAt,
    updatedAt: entry.updatedAt || entry.releaseAt,
  };
}

export function getAllArticleIndex(): ArticleCardDTO[] {
  if (process.env.NODE_ENV === "production" && cachedRawIndex) return cachedRawIndex;

  if (fs.existsSync(INDEX_FILE)) {
    try {
      const raw = JSON.parse(fs.readFileSync(INDEX_FILE, "utf8")) as ArticleCardDTO[];
      if (Array.isArray(raw) && raw.length > 0) {
        const normalized = raw.map((entry) => normalizeIndexEntry(entry));
        if (process.env.NODE_ENV === "production") cachedRawIndex = normalized;
        return normalized;
      }
    } catch {
      // fall through to folder scan
    }
  }

  if (!fs.existsSync(ARTICLES_DIR)) return [];
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort();
  const list: ArticleCardDTO[] = [];
  for (const file of files) {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8")) as ArticleData;
      if (data?.slug) list.push(normalizeIndexEntry(data));
    } catch {
      // skip invalid file
    }
  }
  if (process.env.NODE_ENV === "production") cachedRawIndex = list;
  return list;
}

export function getPublishedArticleIndex(now: Date = new Date()): ArticleCardDTO[] {
  return getAllArticleIndex()
    .filter((a) => isArticlePublished(a, now))
    .sort((a, b) => {
      if (a.releaseAt !== b.releaseAt) return b.releaseAt.localeCompare(a.releaseAt);
      if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
      return a.slug.localeCompare(b.slug);
    });
}

export function getPublishedArticlesByCluster(
  clusterId: string,
  now: Date = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now).filter((a) => a.cluster === clusterId);
}

/**
 * Returns ONLY published transactional articles that have a verified local WebP image (< 100 KB).
 * Zero placeholders or imageless cards are ever returned for the Home visual gallery.
 */
export function getFeaturedTransactionalArticlesWithImages(
  limit = 20,
  now: Date = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now)
    .filter((a) => a.type === "transactional" && a.requiresImage && Boolean(a.image))
    .sort((a, b) => {
      const rank = (s: TransactionalSubtype | null) =>
        s === "top-ranking" ? 0 : s === "single-product" ? 1 : 2;
      const diff = rank(a.transactionalSubtype) - rank(b.transactionalSubtype);
      if (diff !== 0) return diff;
      return a.slug.localeCompare(b.slug);
    })
    .slice(0, limit);
}

export function getFeaturedInformationalArticles(
  limit = 8,
  now: Date = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now)
    .filter((a) => a.type === "informational")
    .slice(0, limit);
}

export function getArticleBySlug(slug: string): ArticleData | null {
  const safe = slug.replace(/[^a-z0-9-]/gi, "");
  if (!safe || safe !== slug) return null;
  const fp = path.join(ARTICLES_DIR, `${safe}.json`);
  if (!fs.existsSync(fp)) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(fp, "utf8")) as ArticleData;
    const validImg =
      raw.type === "transactional" && raw.requiresImage && hasValidLocalWebp(raw.image)
        ? raw.image
        : null;
    return {
      ...raw,
      requiresImage: Boolean(raw.requiresImage && validImg),
      image: validImg,
      imageWidth: validImg ? raw.imageWidth || 840 : null,
      imageHeight: validImg ? raw.imageHeight || 560 : null,
      imageAlt: validImg ? raw.imageAlt || raw.title : null,
    };
  } catch {
    return null;
  }
}

export function getAllArticleSlugs(): string[] {
  return getAllArticleIndex().map((a) => a.slug);
}

export function getRelatedPublishedArticles(
  article: ArticleData,
  limit = 6,
  now: Date = new Date()
): ArticleCardDTO[] {
  const published = getPublishedArticleIndex(now).filter((a) => a.slug !== article.slug);
  const bySlug = new Map(published.map((a) => [a.slug, a]));
  const picked: ArticleCardDTO[] = [];
  const used = new Set<string>();

  for (const s of article.relatedSlugs || []) {
    const found = bySlug.get(s);
    if (found && !used.has(found.slug)) {
      picked.push(found);
      used.add(found.slug);
      if (picked.length >= limit) return picked;
    }
  }

  for (const item of published) {
    if (item.cluster === article.cluster && !used.has(item.slug)) {
      picked.push(item);
      used.add(item.slug);
      if (picked.length >= limit) return picked;
    }
  }

  for (const item of published) {
    if (!used.has(item.slug)) {
      picked.push(item);
      used.add(item.slug);
      if (picked.length >= limit) return picked;
    }
  }

  return picked;
}
