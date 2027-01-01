"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonSearch,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  resolveLiveProduct,
  type AmazonBundleResult,
  type AmazonLiveProduct,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import AmazonProductCard from "@/components/AmazonProductCard";
import AmazonButton from "@/components/AmazonButton";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  showRanks?: boolean;
  compact?: boolean;
  heading: string;
}

export default function AmazonLiveComparisonBlock({
  products,
  showRanks = false,
  compact = false,
  heading,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResult | null>(null);
  const [variationsByKey, setVariationsByKey] = useState<Record<string, AmazonLiveVariation[]>>({});
  const [extraAltsByKey, setExtraAltsByKey] = useState<Record<string, AmazonLiveProduct[]>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onReg = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onReg);
    return () => window.removeEventListener(REGION_EVENT, onReg);
  }, []);

  const asinsKey = useMemo(
    () => products.map((p) => p.asinES || "").filter(Boolean).join(","),
    [products]
  );
  const queriesKey = useMemo(
    () => products.map((p) => p.queryES).join("||"),
    [products]
  );

  useEffect(() => {
    let cancelled = false;
    if (region !== "ES" || products.length === 0) {
      setBundle(null);
      return;
    }

    const asins = products.map((p) => p.asinES || "").filter(Boolean);
    const searchQueries = products.map((p) => p.queryES).filter(Boolean);
    const initialVarAsin = products[0]?.asinES || "";

    fetchAmazonBundle({
      asins,
      searchQueries,
      variationAsin: initialVarAsin,
      country: "ES",
    }).then(async (res) => {
      if (cancelled) return;
      setBundle(res);

      if (!res.live) return;

      // Populate initial variation if fetched with bundle
      const firstKey = products[0] ? `${products[0].name}-0` : "";
      if (initialVarAsin && res.variations.length > 1 && firstKey) {
        setVariationsByKey((prev) => ({ ...prev, [firstKey]: res.variations }));
      } else if (products[0]) {
        // Fetch variations for primary resolved ASIN if we didn't have asinES beforehand
        const { primary } = resolveLiveProduct(products[0], res);
        if (primary?.asin && primary.asin !== initialVarAsin) {
          const vRes = await fetchAmazonVariations(primary.asin, "ES");
          if (!cancelled && vRes.variations.length > 1) {
            setVariationsByKey((prev) => ({ ...prev, [firstKey]: vRes.variations }));
          }
        }
      }

      // Fetch automatic in-stock alternatives if any primary product is out of stock without enough alternatives
      for (let i = 0; i < products.length; i++) {
        const prod = products[i];
        const { primary, alternatives } = resolveLiveProduct(prod, res);
        if (primary?.is_out_of_stock && alternatives.length === 0) {
          const more = await fetchAmazonSearch(prod.queryES, 4, "ES");
          if (!cancelled) {
            const inStock = more.filter((it) => it.in_stock && it.asin !== primary.asin).slice(0, 3);
            if (inStock.length > 0) {
              setExtraAltsByKey((prev) => ({ ...prev, [`${prod.name}-${i}`]: inStock }));
            }
          }
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, asinsKey, queriesKey, products]);

  const resolvedList = useMemo(() => {
    return products.map((prod, idx) => {
      const key = `${prod.name}-${idx}`;
      const { primary, alternatives } = resolveLiveProduct(prod, region === "ES" ? bundle : null);
      const mergedAlts = alternatives.length > 0 ? alternatives : extraAltsByKey[key] || [];
      return {
        key,
        prod,
        primary,
        alternatives: mergedAlts,
        variations: variationsByKey[key] || [],
      };
    });
  }, [products, bundle, region, extraAltsByKey, variationsByKey]);

  const anyLivePriceInTable =
    region === "ES" && resolvedList.some((r) => Boolean(r.primary?.price_display));
  const latestFetchedAt =
    region === "ES"
      ? resolvedList.find((r) => r.primary?.fetched_at)?.primary?.fetched_at || null
      : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl sm:text-3xl font-black tracking-[-0.04em] text-[#100d0c]">
          {heading}
        </h2>

        {products.length > 1 && (
          <div
            role="tablist"
            aria-label="Modo de visualización de modelos"
            className="inline-flex rounded-full border border-[#100d0c]/15 bg-white p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-4 py-1.5 text-xs font-black transition-colors ${
                viewMode === "cards"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`rounded-full px-4 py-1.5 text-xs font-black transition-colors ${
                viewMode === "table"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        )}
      </div>

      {viewMode === "cards" || products.length <= 1 ? (
        <div className="space-y-5">
          {resolvedList.map(({ key, prod, primary, alternatives, variations }, idx) => (
            <AmazonProductCard
              key={key}
              product={prod}
              rank={showRanks ? idx + 1 : undefined}
              compact={compact}
              region={region}
              liveProduct={primary}
              alternatives={alternatives}
              variations={variations}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="overflow-x-auto rounded-[1.5rem] border border-[#100d0c]/15 bg-white shadow-sm">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead className="bg-[#100d0c] text-[#ece0d8]">
                <tr>
                  <th className="px-4 py-3 font-mono text-xs uppercase tracking-wide">Modelo</th>
                  <th className="px-4 py-3 font-mono text-xs uppercase tracking-wide">Ideal para</th>
                  <th className="px-4 py-3 font-mono text-xs uppercase tracking-wide">Especificaciones</th>
                  {anyLivePriceInTable && (
                    <th className="px-4 py-3 font-mono text-xs uppercase tracking-wide">
                      Amazon.es (En vivo)
                    </th>
                  )}
                  <th className="px-4 py-3 font-mono text-xs uppercase tracking-wide">Tienda</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#100d0c]/10">
                {resolvedList.map(({ key, prod, primary }, idx) => {
                  const img =
                    region === "ES"
                      ? primary?.image_medium_url || primary?.image_large_url || null
                      : null;
                  const showPrice = region === "ES" && Boolean(primary?.price_display);
                  return (
                    <tr key={key} className="align-middle hover:bg-[#faf6f3]">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {img && (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                              <img
                                src={img}
                                alt={prod.name}
                                loading="lazy"
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {showRanks && (
                                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#100d0c] font-mono text-[10px] font-bold text-[#ece0d8]">
                                  {idx + 1}
                                </span>
                              )}
                              {prod.badge && (
                                <span className="rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                                  {prod.badge}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 font-black text-[#100d0c]">{prod.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-[#100d0c]/80">
                        {prod.bestFor}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {prod.wingspanSpec && (
                            <span className="rounded bg-[#f5ede7] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#100d0c]">
                              {prod.wingspanSpec}
                            </span>
                          )}
                          {prod.windRangeSpec && (
                            <span className="rounded bg-[#f5ede7] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#100d0c]">
                              {prod.windRangeSpec}
                            </span>
                          )}
                          {prod.lineSpec && (
                            <span className="rounded bg-[#f5ede7] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#100d0c]">
                              {prod.lineSpec}
                            </span>
                          )}
                        </div>
                      </td>
                      {anyLivePriceInTable && (
                        <td className="px-4 py-3.5">
                          {primary?.is_out_of_stock ? (
                            <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-900">
                              Sin stock
                            </span>
                          ) : showPrice && primary ? (
                            <div className="space-y-0.5">
                              <div className="flex items-baseline gap-1.5">
                                <span className="font-mono text-sm font-black text-[#100d0c]">
                                  {primary.price_display}
                                </span>
                                {primary.list_price_display &&
                                  primary.list_price_display !== primary.price_display && (
                                    <span className="font-mono text-[11px] text-[#100d0c]/45 line-through">
                                      {primary.list_price_display}
                                    </span>
                                  )}
                              </div>
                              <div className="flex flex-wrap items-center gap-1">
                                {primary.savings_percentage && primary.savings_percentage > 0 && (
                                  <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                                    -{primary.savings_percentage}%
                                  </span>
                                )}
                                {primary.in_stock && (
                                  <span className="font-mono text-[10px] font-bold text-emerald-700">
                                    ✓ En stock
                                  </span>
                                )}
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-[#100d0c]/55">Consultar</span>
                          )}
                        </td>
                      )}
                      <td className="px-4 py-3.5">
                        <AmazonButton
                          queryES={prod.queryES}
                          queryUS={prod.queryUS}
                          asinES={primary?.asin || prod.asinES}
                          asinUS={prod.asinUS}
                          directUrl={region === "ES" ? primary?.detail_page_url : null}
                          label="Ver oferta"
                          className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-1.5 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {anyLivePriceInTable && latestFetchedAt && (
            <p className="text-[11px] text-[#100d0c]/60">
              Precios y disponibilidad en Amazon.es consultados el{" "}
              {formatAmazonFetchedAt(latestFetchedAt)}. Sujetos a cambios en Amazon.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
