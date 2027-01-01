"use client";

import { useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import type { AmazonRegion } from "@/lib/amazon";
import {
  formatAmazonFetchedAt,
  type AmazonLiveProduct,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface AmazonProductCardProps {
  product: ArticleProduct;
  rank?: number;
  compact?: boolean;
  region?: AmazonRegion;
  liveProduct?: AmazonLiveProduct | null;
  alternatives?: AmazonLiveProduct[];
  variations?: AmazonLiveVariation[];
}

export default function AmazonProductCard({
  product,
  rank,
  compact = false,
  region = "ES",
  liveProduct = null,
  alternatives = [],
  variations = [],
}: AmazonProductCardProps) {
  const [selectedVarAsin, setSelectedVarAsin] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const isES = region === "ES";
  const selectedVariation =
    isES && variations.length > 1 && selectedVarAsin
      ? variations.find((v) => v.asin === selectedVarAsin) || null
      : null;

  const activeImage = isES
    ? selectedVariation?.image_url ||
      liveProduct?.image_large_url ||
      liveProduct?.image_medium_url ||
      null
    : null;

  const activePriceDisplay = isES
    ? selectedVariation?.price_display ?? liveProduct?.price_display ?? null
    : null;

  const activeListPriceDisplay = isES
    ? selectedVariation?.list_price_display ?? liveProduct?.list_price_display ?? null
    : null;

  const activeSavingsPct = isES
    ? selectedVariation?.savings_percentage ?? liveProduct?.savings_percentage ?? null
    : null;

  const activeInStock = isES
    ? selectedVariation
      ? selectedVariation.in_stock
      : Boolean(liveProduct?.in_stock)
    : false;

  const activeOutOfStock = isES
    ? selectedVariation
      ? selectedVariation.is_out_of_stock
      : Boolean(liveProduct?.is_out_of_stock)
    : false;

  const activeDirectUrl = isES
    ? selectedVariation?.detail_page_url || liveProduct?.detail_page_url || null
    : null;

  const showLivePrice = isES && Boolean(activePriceDisplay);
  const fetchedLabel = isES ? formatAmazonFetchedAt(liveProduct?.fetched_at) : "";
  const inStockAlternatives = isES ? alternatives.filter((a) => a.in_stock).slice(0, 3) : [];

  return (
    <article
      data-reveal=""
      className="group relative rounded-[1.5rem] border border-[#100d0c]/15 bg-white p-6 sm:p-7 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/50 hover:shadow-lg"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        {/* Live HD Amazon Product Image in clean white frame (ES live only) */}
        {activeImage && !imgError && (
          <a
            href={activeDirectUrl || undefined}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-3 sm:h-36 sm:w-36"
          >
            <img
              src={activeImage}
              alt={liveProduct?.title || product.name}
              loading="lazy"
              onError={() => setImgError(true)}
              className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </a>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {rank && (
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#100d0c] font-mono text-xs font-bold text-[#ece0d8]">
                {rank}
              </span>
            )}
            {product.badge && (
              <span className="inline-flex rounded-full bg-[#c8101a]/12 px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
                {product.badge}
              </span>
            )}
            {showLivePrice && activeInStock && !activeOutOfStock && (
              <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                ✓ En stock
              </span>
            )}
          </div>

          <h3 className="text-xl sm:text-2xl font-black tracking-[-0.03em] text-[#100d0c]">
            {product.name}
          </h3>

          <p className="text-sm font-semibold text-[#7a4a00]">
            Ideal para: <span className="text-[#100d0c]/85">{product.bestFor}</span>
          </p>

          {/* Strict Hybrid Mode: Live EUR price ONLY when ES & live & price_display */}
          {showLivePrice && !activeOutOfStock && (
            <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
              <span className="text-2xl font-black tracking-tight text-[#100d0c]">
                {activePriceDisplay}
              </span>
              {activeListPriceDisplay && activeListPriceDisplay !== activePriceDisplay && (
                <span className="text-sm font-semibold text-[#100d0c]/45 line-through">
                  {activeListPriceDisplay}
                </span>
              )}
              {activeSavingsPct !== null && activeSavingsPct > 0 && (
                <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                  -{activeSavingsPct}%
                </span>
              )}
            </div>
          )}

          {/* Out-of-stock amber alert (ES live) */}
          {activeOutOfStock && (
            <div className="mt-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-900">
              ⚠ Temporalmente sin stock en Amazon.es
            </div>
          )}

          {/* Interactive GetVariations selector when variations.length > 1 */}
          {isES && variations.length > 1 && (
            <div className="pt-2">
              <p className="mb-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#100d0c]/60">
                Variantes disponibles en Amazon.es:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {variations.slice(0, 6).map((v) => {
                  const isSelected =
                    (selectedVariation && selectedVariation.asin === v.asin) ||
                    (!selectedVariation && liveProduct?.asin === v.asin);
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => {
                        setImgError(false);
                        setSelectedVarAsin(v.asin);
                      }}
                      className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                        isSelected
                          ? "border-[#c8101a] bg-[#c8101a] text-white"
                          : "border-[#100d0c]/18 bg-[#faf6f3] text-[#100d0c] hover:border-[#c8101a]"
                      }`}
                    >
                      {v.label}
                      {v.price_display ? ` · ${v.price_display}` : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0">
          <AmazonButton
            queryES={product.queryES}
            queryUS={product.queryUS}
            asinES={selectedVariation?.asin || liveProduct?.asin || product.asinES}
            asinUS={product.asinUS}
            directUrl={activeDirectUrl}
            label={activeOutOfStock ? "Ver opciones" : "Ver en Amazon"}
            showSecondary
          />
        </div>
      </div>

      {/* Automatic in-stock alternatives when out of stock in ES */}
      {activeOutOfStock && inStockAlternatives.length > 0 && (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-900">
            Alternativas en stock ahora en Amazon.es
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {inStockAlternatives.map((alt) => (
              <a
                key={alt.asin}
                href={alt.detail_page_url || `https://www.amazon.es/dp/${alt.asin}?tag=charlielingan-21`}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-amber-200/80 bg-white p-2.5 transition-all hover:border-[#c8101a]"
              >
                {(alt.image_medium_url || alt.image_large_url) && (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1">
                    <img
                      src={alt.image_medium_url || alt.image_large_url || ""}
                      alt={alt.title || "Alternativa en stock"}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-xs font-bold text-[#100d0c]">
                    {alt.title || alt.asin}
                  </p>
                  {alt.price_display && (
                    <p className="mt-0.5 font-mono text-xs font-black text-emerald-700">
                      {alt.price_display} · ✓ En stock
                    </p>
                  )}
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {(product.wingspanSpec || product.windRangeSpec || product.lineSpec) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.wingspanSpec && (
            <span className="rounded-lg bg-[#f5ede7] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#100d0c]">
              Medida: {product.wingspanSpec}
            </span>
          )}
          {product.windRangeSpec && (
            <span className="rounded-lg bg-[#f5ede7] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#100d0c]">
              Viento: {product.windRangeSpec}
            </span>
          )}
          {product.lineSpec && (
            <span className="rounded-lg bg-[#f5ede7] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#100d0c]">
              Línea: {product.lineSpec}
            </span>
          )}
        </div>
      )}

      <p className="mt-4 text-[16px] leading-relaxed text-[#100d0c]/85">{product.analysis}</p>

      {!compact && product.keySpecs?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec) => (
            <span
              key={spec}
              className="rounded-full border border-[#100d0c]/12 bg-[#faf6f3] px-3 py-1 text-xs font-semibold text-[#100d0c]/80"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      {!compact && (product.pros?.length > 0 || product.cons?.length > 0) && (
        <div className="mt-5 grid gap-4 border-t border-[#100d0c]/10 pt-5 sm:grid-cols-2">
          {product.pros?.length > 0 && (
            <div className="rounded-2xl bg-[#0a2a9c]/[0.05] p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                Puntos fuertes
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
                {product.pros.map((pro) => (
                  <li key={pro} className="flex gap-2">
                    <span className="font-black text-[#0a2a9c]">✓</span>
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {product.cons?.length > 0 && (
            <div className="rounded-2xl bg-[#c8101a]/[0.05] p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                Aspectos a valorar
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
                {product.cons.map((con) => (
                  <li key={con} className="flex gap-2">
                    <span className="font-black text-[#c8101a]">–</span>
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <span className="text-xs text-[#100d0c]/60">
          {showLivePrice && fetchedLabel
            ? `Precio y disponibilidad en Amazon.es consultados el ${fetchedLabel}. Sujeto a cambios.`
            : "Enlace directo geolocalizado · Precio y disponibilidad actualizados en Amazon"}
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={selectedVariation?.asin || liveProduct?.asin || product.asinES}
          asinUS={product.asinUS}
          directUrl={activeDirectUrl}
          label="Comprobar oferta"
        />
      </div>
    </article>
  );
}
