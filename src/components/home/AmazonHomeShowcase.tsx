"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatAmazonFetchedAt,
  resolveLiveProduct,
  type AmazonBundleResult,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface FlagshipKite {
  id: string;
  name: string;
  brand: string;
  badge: string;
  bestFor: string;
  specs: string[];
  queryES: string;
  queryUS: string;
  guideSlug: string;
}

const FLAGSHIP_KITES: FlagshipKite[] = [
  {
    id: "mints-delta-rainbow",
    name: "Mint's Colorful Life Delta Rainbow",
    brand: "Mint's Colorful Life",
    badge: "Top Infantil y Familia",
    bestFor: "Primer vuelo con niños en parque o playa con brisa suave",
    specs: ["160 × 76 cm", "6 – 24 km/h", "1 línea · 90 m"],
    queryES: "Mint's Colorful Life cometa delta arcoiris",
    queryUS: "Mint's Colorful Life Delta Rainbow Kite",
    guideSlug: "mints-colorful-life-delta-rainbow-analisis",
  },
  {
    id: "prism-synapse-140",
    name: "Prism Synapse 140 (2 Líneas)",
    brand: "Prism Kite Technology",
    badge: "Top Acrobática Foil",
    bestFor: "Iniciación acrobática sin varillas que cabe en la mochila",
    specs: ["140 cm Foil", "10 – 40 km/h", "Dyneema 2 × 18 m"],
    queryES: "Prism Synapse 140 cometa acrobatica 2 lineas",
    queryUS: "Prism Synapse 140 Dual Line Parafoil Kite",
    guideSlug: "prism-synapse-140-analisis-opiniones",
  },
  {
    id: "hq-symphony-beach-18",
    name: "HQ Symphony Beach III 1.8",
    brand: "Invento HQ",
    badge: "Líder Europa ES",
    bestFor: "Vuelo deportivo en playa con tiro noble y ripstop resistente",
    specs: ["180 cm Foil", "10 – 45 km/h", "2 × 25 m · 75 kp"],
    queryES: "HQ Symphony Beach III 1.8 cometa",
    queryUS: "HQ Symphony Beach III 1.8 kite",
    guideSlug: "hq-symphony-beach-iii-1-8-analisis",
  },
  {
    id: "peter-lynn-uniq-trainer",
    name: "Peter Lynn Uniq Trainer 1.5",
    brand: "Peter Lynn",
    badge: "Top Tracción / Kitesurf",
    bestFor: "Entrenar ventana de viento antes del kitesurf con diseño monocapa",
    specs: ["150 cm Single-Skin", "8 – 38 km/h", "Barra + Leash"],
    queryES: "Peter Lynn Uniq Trainer cometa traccion",
    queryUS: "Peter Lynn Uniq Trainer Kite",
    guideSlug: "peter-lynn-uniq-trainer-analisis-opiniones",
  },
];

interface AmazonHomeShowcaseProps {
  publishedSlugs?: string[];
}

export default function AmazonHomeShowcase({ publishedSlugs = [] }: AmazonHomeShowcaseProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [bundle, setBundle] = useState<AmazonBundleResult | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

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

  useEffect(() => {
    let cancelled = false;
    if (region !== "ES") {
      setBundle(null);
      return;
    }
    fetchAmazonBundle({
      searchQueries: FLAGSHIP_KITES.map((k) => k.queryES),
      country: "ES",
    }).then((res) => {
      if (!cancelled) setBundle(res);
    });
    return () => {
      cancelled = true;
    };
  }, [region]);

  const publishedSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

  const cards = useMemo(() => {
    return FLAGSHIP_KITES.map((kite) => {
      const { primary, alternatives } = resolveLiveProduct(
        { queryES: kite.queryES },
        region === "ES" ? bundle : null
      );
      return { kite, live: primary, alternatives };
    });
  }, [region, bundle]);

  const anyLivePrice = region === "ES" && cards.some((c) => Boolean(c.live?.price_display));
  const latestFetchedAt =
    region === "ES" ? cards.find((c) => c.live?.fetched_at)?.live?.fetched_at || null : null;

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 border-t border-[#100d0c]/12 bg-white py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              Selección Estrella · {region === "ES" ? "Amazon España (En vivo)" : "Amazon USA / Latam"}
            </p>
            <h2 className="mt-2 text-[clamp(2rem,4.5vw,3.7rem)] font-black tracking-[-0.05em] text-[#100d0c]">
              4 cometas referencia en Amazon.
            </h2>
            <p className="mt-2 text-[16px] text-[#100d0c]/75">
              Los modelos más recomendados de nuestro catálogo por disciplina: infantil delta,
              acrobática foil de 2 hilos, deportiva costera y trainer de tracción.
            </p>
          </div>
          <Link href="/guias/" className="more">
            Ver todas las comparativas
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ kite, live, alternatives }) => {
            const imgUrl =
              region === "ES" && !failedImages[kite.id]
                ? live?.image_large_url || live?.image_medium_url || null
                : null;
            const showPrice = region === "ES" && Boolean(live?.price_display);
            const canLinkGuide = publishedSet.has(kite.guideSlug);
            const inStockAlt =
              region === "ES" ? alternatives.find((a) => a.in_stock) || null : null;

            return (
              <article
                key={kite.id}
                data-reveal=""
                className="group flex flex-col rounded-[1.5rem] border border-[#100d0c]/14 bg-[#faf6f3] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/60 hover:bg-white hover:shadow-xl"
              >
                {imgUrl && (
                  <a
                    href={live?.detail_page_url || undefined}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="mb-4 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-4"
                  >
                    <img
                      src={imgUrl}
                      alt={live?.title || kite.name}
                      loading="lazy"
                      onError={() => setFailedImages((prev) => ({ ...prev, [kite.id]: true }))}
                      className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </a>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                    {kite.badge}
                  </span>
                  {showPrice && live?.in_stock && !live?.is_out_of_stock && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                      ✓ En stock
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c]">
                  {kite.name}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-[#100d0c]/75">
                  {kite.bestFor}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {kite.specs.map((spec) => (
                    <span
                      key={spec}
                      className="rounded-md bg-white px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#100d0c]/80 border border-[#100d0c]/10"
                    >
                      {spec}
                    </span>
                  ))}
                </div>

                {/* Strict Hybrid Mode: Live EUR price ONLY when ES + live + price_display */}
                {showPrice && live && !live.is_out_of_stock && (
                  <div className="mt-4 flex flex-wrap items-baseline gap-2">
                    <span className="text-xl font-black text-[#100d0c]">
                      {live.price_display}
                    </span>
                    {live.list_price_display &&
                      live.list_price_display !== live.price_display && (
                        <span className="text-xs font-semibold text-[#100d0c]/45 line-through">
                          {live.list_price_display}
                        </span>
                      )}
                    {live.savings_percentage && live.savings_percentage > 0 && (
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                        -{live.savings_percentage}%
                      </span>
                    )}
                  </div>
                )}

                {region === "ES" && live?.is_out_of_stock && (
                  <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-900">
                    ⚠ Temporalmente sin stock
                    {inStockAlt && (
                      <a
                        href={
                          inStockAlt.detail_page_url ||
                          `https://www.amazon.es/dp/${inStockAlt.asin}?tag=charlielingan-21`
                        }
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="mt-1 block underline text-[#c8101a]"
                      >
                        Alternativa en stock →
                      </a>
                    )}
                  </div>
                )}

                <div className="mt-auto pt-4 space-y-2.5">
                  <AmazonButton
                    queryES={kite.queryES}
                    queryUS={kite.queryUS}
                    asinES={live?.asin}
                    directUrl={region === "ES" ? live?.detail_page_url : null}
                    label="Ver en Amazon"
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black tracking-tight text-white transition-all hover:bg-[#a90c15]"
                  />
                  {canLinkGuide && (
                    <Link
                      href={`/${kite.guideSlug}/`}
                      className="block text-center text-xs font-bold text-[#0a2a9c] underline underline-offset-4 hover:text-[#c8101a]"
                    >
                      Leer análisis completo →
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {anyLivePrice && latestFetchedAt && (
          <p className="mt-5 text-xs text-[#100d0c]/60">
            Precios y disponibilidad de Amazon.es actualizados el{" "}
            {formatAmazonFetchedAt(latestFetchedAt)}. Los precios pueden variar en Amazon.
          </p>
        )}
      </div>
    </section>
  );
}
