"use client";

import { AMAZON_TAG_ES, type AmazonRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const MAX_SEARCH_CHUNK = 6;
const MAX_ASIN_CHUNK = 10;
const MEMORY_CACHE_TTL_MS = 10 * 60 * 1000; // 10 min positive cache
const NEGATIVE_CACHE_TTL_MS = 5 * 60 * 1000; // 5 min negative cache

export interface AmazonLiveProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at?: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResult {
  ok: boolean;
  live: boolean;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
  reason?: string;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const itemCache = new Map<string, CacheEntry<AmazonLiveProduct | null>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveProduct[]>>();
const variationsCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonLiveVariation[] }>
>();
const inFlightRequests = new Map<string, Promise<unknown>>();

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | undefined {
  const entry = map.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    map.delete(key);
    return undefined;
  }
  return entry.value;
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T, positive: boolean) {
  map.set(key, {
    value,
    expiresAt: Date.now() + (positive ? MEMORY_CACHE_TTL_MS : NEGATIVE_CACHE_TTL_MS),
  });
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

function dedupeInFlight<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const existing = inFlightRequests.get(key) as Promise<T> | undefined;
  if (existing) return existing;
  const p = fn().finally(() => {
    inFlightRequests.delete(key);
  });
  inFlightRequests.set(key, p);
  return p;
}

export interface FetchAmazonBundleParams {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonRegion;
}

export async function fetchAmazonBundle(
  params: FetchAmazonBundleParams
): Promise<AmazonBundleResult> {
  const country: AmazonRegion = params.country === "US" ? "US" : "ES";
  if (country !== "ES") {
    return {
      ok: true,
      live: false,
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
    };
  }

  const cleanAsins = Array.from(
    new Set(
      (params.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );
  const cleanQueries = Array.from(
    new Set(
      (params.searchQueries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  );
  const cleanVarAsin =
    params.variationAsin && ASIN_RE.test(params.variationAsin.trim().toUpperCase())
      ? params.variationAsin.trim().toUpperCase()
      : "";

  const items: Record<string, AmazonLiveProduct> = {};
  const searches: Record<string, AmazonLiveProduct[]> = {};
  let dimensions: string[] = [];
  let variations: AmazonLiveVariation[] = [];

  const missingAsins: string[] = [];
  for (const a of cleanAsins) {
    const cached = getCached(itemCache, `ES:${a}`);
    if (cached !== undefined) {
      if (cached) items[a] = cached;
    } else {
      missingAsins.push(a);
    }
  }

  const missingQueries: string[] = [];
  for (const q of cleanQueries) {
    const cached = getCached(searchCache, `ES:${q.toLowerCase()}`);
    if (cached !== undefined) {
      searches[q] = cached;
    } else {
      missingQueries.push(q);
    }
  }

  let needVarAsin = "";
  if (cleanVarAsin) {
    const cachedVar = getCached(variationsCache, `ES:${cleanVarAsin}`);
    if (cachedVar !== undefined) {
      dimensions = cachedVar.dimensions;
      variations = cachedVar.variations;
    } else {
      needVarAsin = cleanVarAsin;
    }
  }

  if (missingAsins.length === 0 && missingQueries.length === 0 && !needVarAsin) {
    const hasAnyLive =
      Object.keys(items).length > 0 ||
      Object.values(searches).some((arr) => arr.length > 0) ||
      variations.length > 0;
    return { ok: true, live: hasAnyLive, items, searches, dimensions, variations };
  }

  const asinChunks = missingAsins.length > 0 ? chunkArray(missingAsins, MAX_ASIN_CHUNK) : [[]];
  const queryChunks = missingQueries.length > 0 ? chunkArray(missingQueries, MAX_SEARCH_CHUNK) : [[]];
  const totalBatches = Math.max(asinChunks.length, queryChunks.length);

  let firstReason: string | undefined;

  await Promise.all(
    Array.from({ length: totalBatches }, (_, idx) => {
      const batchAsins = asinChunks[idx] || [];
      const batchQueries = queryChunks[idx] || [];
      const batchVarAsin = idx === 0 ? needVarAsin : "";

      const payload: Record<string, unknown> = {
        action: "bundle",
        country: "ES",
        partner_tag: AMAZON_TAG_ES,
      };
      if (batchAsins.length > 0) payload.asins = batchAsins;
      if (batchQueries.length > 0) payload.search_queries = batchQueries;
      if (batchVarAsin) payload.variation_asin = batchVarAsin;

      const reqKey = `bundle:ES:${batchAsins.join(",")}|${batchQueries.join("||")}|${batchVarAsin}`;

      return dedupeInFlight(reqKey, async () => {
        try {
          const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (!res.ok) return null;
          return (await res.json().catch(() => null)) as AmazonBundleResult | null;
        } catch {
          return null;
        }
      }).then((data) => {
        if (!data || !data.ok) {
          for (const a of batchAsins) setCached(itemCache, `ES:${a}`, null, false);
          for (const q of batchQueries) setCached(searchCache, `ES:${q.toLowerCase()}`, [], false);
          if (batchVarAsin) {
            setCached(variationsCache, `ES:${batchVarAsin}`, { dimensions: [], variations: [] }, false);
          }
          return;
        }

        if (!firstReason && data.reason) firstReason = data.reason;

        const returnedItems = data.items || {};
        for (const a of batchAsins) {
          const found = returnedItems[a] || null;
          setCached(itemCache, `ES:${a}`, found, Boolean(found));
          if (found) items[a] = found;
        }

        const returnedSearches = data.searches || {};
        for (const q of batchQueries) {
          const arr = Array.isArray(returnedSearches[q]) ? returnedSearches[q] : [];
          setCached(searchCache, `ES:${q.toLowerCase()}`, arr, arr.length > 0);
          searches[q] = arr;
          for (const it of arr) {
            if (it?.asin) {
              setCached(itemCache, `ES:${it.asin}`, it, true);
              items[it.asin] = it;
            }
          }
        }

        if (batchVarAsin) {
          const dims = Array.isArray(data.dimensions) ? data.dimensions : [];
          const vars = Array.isArray(data.variations) ? data.variations : [];
          setCached(
            variationsCache,
            `ES:${batchVarAsin}`,
            { dimensions: dims, variations: vars },
            vars.length > 0
          );
          dimensions = dims;
          variations = vars;
        }
      });
    })
  );

  const hasAnyLive =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((arr) => arr.length > 0) ||
    variations.length > 0;

  return {
    ok: true,
    live: hasAnyLive,
    items,
    searches,
    dimensions,
    variations,
    reason: hasAnyLive ? undefined : firstReason,
  };
}

export async function fetchAmazonVariations(
  asin: string,
  country: AmazonRegion = "ES"
): Promise<{ dimensions: string[]; variations: AmazonLiveVariation[] }> {
  const cleanAsin = String(asin || "").trim().toUpperCase();
  if (country !== "ES" || !ASIN_RE.test(cleanAsin)) {
    return { dimensions: [], variations: [] };
  }

  const cacheKey = `ES:${cleanAsin}`;
  const cached = getCached(variationsCache, cacheKey);
  if (cached !== undefined) return cached;

  return dedupeInFlight(`variations:${cacheKey}`, async () => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "variations",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          asin: cleanAsin,
        }),
      });
      if (!res.ok) {
        setCached(variationsCache, cacheKey, { dimensions: [], variations: [] }, false);
        return { dimensions: [], variations: [] };
      }
      const data = await res.json().catch(() => null);
      const dims = Array.isArray(data?.dimensions) ? (data.dimensions as string[]) : [];
      const vars = Array.isArray(data?.variations) ? (data.variations as AmazonLiveVariation[]) : [];
      const val = { dimensions: dims, variations: vars };
      setCached(variationsCache, cacheKey, val, vars.length > 0);
      return val;
    } catch {
      setCached(variationsCache, cacheKey, { dimensions: [], variations: [] }, false);
      return { dimensions: [], variations: [] };
    }
  });
}

export async function fetchAmazonSearch(
  keywords: string,
  limit = 4,
  country: AmazonRegion = "ES"
): Promise<AmazonLiveProduct[]> {
  const q = String(keywords || "").trim();
  if (country !== "ES" || !q) return [];

  const cacheKey = `ES:${q.toLowerCase()}`;
  const cached = getCached(searchCache, cacheKey);
  if (cached !== undefined && cached.length >= Math.min(limit, 3)) {
    return cached.slice(0, limit);
  }

  return dedupeInFlight(`search:${cacheKey}:${limit}`, async () => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "search",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          keywords: q,
          limit,
        }),
      });
      if (!res.ok) return [];
      const data = await res.json().catch(() => null);
      const results = Array.isArray(data?.results) ? (data.results as AmazonLiveProduct[]) : [];
      setCached(searchCache, cacheKey, results, results.length > 0);
      return results;
    } catch {
      return [];
    }
  });
}

export function resolveLiveProduct(
  input: { asinES?: string; queryES: string },
  bundle: AmazonBundleResult | null
): { primary: AmazonLiveProduct | null; alternatives: AmazonLiveProduct[] } {
  if (!bundle || !bundle.live) {
    return { primary: null, alternatives: [] };
  }

  const asinKey = input.asinES ? input.asinES.trim().toUpperCase() : "";
  const searchList = bundle.searches[input.queryES] || [];
  let primary: AmazonLiveProduct | null = null;

  if (asinKey && bundle.items[asinKey]) {
    primary = bundle.items[asinKey];
  } else if (searchList.length > 0) {
    primary = searchList.find((it) => it.in_stock) || searchList[0];
  }

  const alternatives = searchList
    .filter((it) => it.in_stock && (!primary || it.asin !== primary.asin))
    .slice(0, 3);

  return { primary, alternatives };
}

export function formatAmazonFetchedAt(iso?: string | null): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return "";
  }
}
