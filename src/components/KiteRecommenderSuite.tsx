"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BEAUFORT_TABLE,
  scoreRecommendations,
  type BudgetOption,
  type ExperienceOption,
  type SpotOption,
  type WindOption,
} from "@/lib/kite-recommender-data";
import { RECOMMENDER_TAB_EVENT, type RecommenderTab } from "@/lib/chat-constants";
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

interface Props {
  publishedSlugs?: string[];
}

export default function KiteRecommenderSuite({ publishedSlugs = [] }: Props) {
  const [tab, setTab] = useState<RecommenderTab>("recomendador");
  const [experience, setExperience] = useState<ExperienceOption>("adulto-principiante");
  const [wind, setWind] = useState<WindOption>("moderado");
  const [spot, setSpot] = useState<SpotOption>("playa");
  const [budget, setBudget] = useState<BudgetOption>("medio");
  const [windSpeedInput, setWindSpeedInput] = useState<number>(18);
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [liveBundle, setLiveBundle] = useState<AmazonBundleResult | null>(null);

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
    const onTab = (e: Event) => {
      const custom = e as CustomEvent<{ tab?: RecommenderTab }>;
      if (custom.detail?.tab) setTab(custom.detail.tab);
    };
    window.addEventListener(RECOMMENDER_TAB_EVENT, onTab);
    return () => window.removeEventListener(RECOMMENDER_TAB_EVENT, onTab);
  }, []);

  const publishedSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);
  const picks = useMemo(
    () => scoreRecommendations(experience, wind, spot, budget),
    [experience, wind, spot, budget]
  );

  const picksQueriesKey = useMemo(() => picks.map((p) => p.queryES).join("||"), [picks]);

  useEffect(() => {
    let cancelled = false;
    if (region !== "ES" || picks.length === 0) {
      setLiveBundle(null);
      return;
    }
    fetchAmazonBundle({
      searchQueries: picks.map((p) => p.queryES),
      country: "ES",
    }).then((res) => {
      if (!cancelled) setLiveBundle(res);
    });
    return () => {
      cancelled = true;
    };
  }, [region, picksQueriesKey, picks]);

  const lineCalc = useMemo(() => {
    const v = Math.max(2, Math.min(60, Number.isFinite(windSpeedInput) ? windSpeedInput : 18));
    if (v <= 11) return { label: "15 – 40 lb (7 – 18 kp / 7 – 18 daN)", advice: "Brisa suave: prioriza líneas ligeras Spectra/Dyneema finas o poliéster 30 lb para no lastrar la cometa." };
    if (v <= 19) return { label: "50 – 85 lb (23 – 38 kp / 22 – 38 daN)", advice: "Rango óptimo universal: excelente equilibrio entre bajo arrastre aerodinámico y margen de seguridad." };
    if (v <= 28) return { label: "90 – 150 lb (41 – 68 kp / 40 – 67 daN)", advice: "Brisa moderada: usa guantes si la cometa supera 1.8 m de envergadura y revisa los nudos cabeza de alondra." };
    if (v <= 38) return { label: "150 – 250 lb (68 – 113 kp / 67 – 111 daN)", advice: "Brisa fresca: evita cometas rígidas de varilla fina; elige foils, ventiladas o tracción con sistema leash." };
    return { label: "250+ lb · Precaución máxima", advice: "Viento fuerte costero: no recomendado para principiantes ni niños. Reduce superficie de vela." };
  }, [windSpeedInput]);

  return (
    <section
      id="recomendador"
      className="relative z-10 border-t border-[#100d0c]/12 bg-[#f5ede7] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              Herramienta Interactiva · Selección Técnica
            </p>
            <h2 className="mt-2 text-[clamp(2.2rem,5vw,4.2rem)] font-black tracking-[-0.05em] text-[#100d0c]">
              Recomendador de cometas.
            </h2>
            <p className="mt-3 text-[17px] text-[#100d0c]/80">
              Filtra por experiencia, viento habitual, lugar de vuelo y presupuesto para conocer la
              geometría ideal, la resistencia de línea recomendada y modelos reales disponibles en
              Amazon.
            </p>
          </div>

          <div className="inline-flex rounded-full border border-[#100d0c]/15 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab("recomendador")}
              className={`rounded-full px-5 py-2 text-sm font-black transition-colors ${
                tab === "recomendador"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Recomendador
            </button>
            <button
              type="button"
              onClick={() => setTab("beaufort")}
              className={`rounded-full px-5 py-2 text-sm font-black transition-colors ${
                tab === "beaufort"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Beaufort y Líneas
            </button>
          </div>
        </div>

        {tab === "recomendador" ? (
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 rounded-[1.75rem] border border-[#100d0c]/15 bg-white p-6 sm:p-7 lg:col-span-5">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                  1. Perfil y experiencia
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    ["nino-pequeno", "Niño (3–6 años)"],
                    ["nino-mayor", "Niño (7–12 años)"],
                    ["adulto-principiante", "Adulto principiante"],
                    ["acrobatico-2l", "Acrobática (2 hilos)"],
                    ["traccion-4l", "Tracción / Trainer / 4L"],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setExperience(val as ExperienceOption)}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-bold transition-all ${
                        experience === val
                          ? "border-[#c8101a] bg-[#c8101a] text-white"
                          : "border-[#100d0c]/15 bg-[#faf6f3] text-[#100d0c] hover:border-[#c8101a]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                  2. Viento habitual
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {[
                    ["ligero", "Suave\n6–15 km/h"],
                    ["moderado", "Moderado\n15–28 km/h"],
                    ["fuerte", "Fuerte\n28+ km/h"],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setWind(val as WindOption)}
                      className={`whitespace-pre-line rounded-xl border px-2.5 py-2.5 text-center text-xs font-bold leading-snug transition-all ${
                        wind === val
                          ? "border-[#0a2a9c] bg-[#0a2a9c] text-white"
                          : "border-[#100d0c]/15 bg-[#faf6f3] text-[#100d0c] hover:border-[#0a2a9c]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                  3. Ubicación principal
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {[
                    ["playa", "Playa / Costa"],
                    ["parque", "Parque urbano"],
                    ["montana", "Campo / Sierra"],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSpot(val as SpotOption)}
                      className={`rounded-xl border px-2.5 py-2.5 text-center text-xs font-bold transition-all ${
                        spot === val
                          ? "border-[#100d0c] bg-[#100d0c] text-[#ece0d8]"
                          : "border-[#100d0c]/15 bg-[#faf6f3] text-[#100d0c] hover:border-[#100d0c]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                  4. Presupuesto orientativo
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {[
                    ["bajo", "< 25 €/$"],
                    ["medio", "25 – 65 €/$"],
                    ["alto", "> 65 €/$"],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setBudget(val as BudgetOption)}
                      className={`rounded-xl border px-2.5 py-2.5 text-center text-xs font-bold transition-all ${
                        budget === val
                          ? "border-[#7a4a00] bg-[#7a4a00] text-white"
                          : "border-[#100d0c]/15 bg-[#faf6f3] text-[#100d0c] hover:border-[#7a4a00]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              {picks.map((item, idx) => {
                const canLinkGuide = publishedSet.has(item.guideSlug);
                const { primary: live } = resolveLiveProduct(
                  { queryES: item.queryES },
                  region === "ES" ? liveBundle : null
                );
                const showLivePrice = region === "ES" && Boolean(live?.price_display);
                const liveImg =
                  region === "ES" ? live?.image_medium_url || live?.image_large_url || null : null;
                const fetchedLabel =
                  showLivePrice && live?.fetched_at ? formatAmazonFetchedAt(live.fetched_at) : "";

                return (
                  <article
                    key={item.id}
                    className="rounded-[1.5rem] border border-[#100d0c]/15 bg-white p-6 shadow-sm transition-all hover:border-[#c8101a]/50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        {liveImg && (
                          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#100d0c]/10 bg-white p-2">
                            <img
                              src={liveImg}
                              alt={item.name}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#100d0c] font-mono text-xs font-bold text-[#ece0d8]">
                              {idx + 1}
                            </span>
                            <span className="rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                              {item.badge}
                            </span>
                            {showLivePrice && live?.in_stock && !live?.is_out_of_stock && (
                              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                                ✓ En stock
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 text-2xl font-black tracking-[-0.03em] text-[#100d0c]">
                            {item.name}
                          </h3>
                          {showLivePrice && live && !live.is_out_of_stock && (
                            <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                              <span className="text-lg font-black text-[#100d0c]">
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
                            <p className="mt-1 text-xs font-bold text-amber-800">
                              ⚠ Temporalmente sin stock en Amazon.es
                            </p>
                          )}
                        </div>
                      </div>
                      <AmazonButton
                        queryES={item.queryES}
                        queryUS={item.queryUS}
                        asinES={live?.asin}
                        directUrl={region === "ES" ? live?.detail_page_url : null}
                        label="Ver en Amazon"
                      />
                    </div>

                    <p className="mt-3 text-[15.5px] leading-relaxed text-[#100d0c]/85">
                      {item.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="rounded-lg bg-[#f5ede7] px-2.5 py-1 font-mono text-[11px] font-semibold">
                        Medida: {item.wingspan}
                      </span>
                      <span className="rounded-lg bg-[#f5ede7] px-2.5 py-1 font-mono text-[11px] font-semibold">
                        Viento: {item.windRange}
                      </span>
                      <span className="rounded-lg bg-[#f5ede7] px-2.5 py-1 font-mono text-[11px] font-semibold">
                        Línea: {item.lineSpec}
                      </span>
                      {canLinkGuide && (
                        <Link
                          href={`/${item.guideSlug}/`}
                          className="ml-auto self-center text-sm font-black text-[#0a2a9c] underline underline-offset-4 hover:text-[#c8101a]"
                        >
                          Leer análisis completo →
                        </Link>
                      )}
                    </div>
                    {fetchedLabel && (
                      <p className="mt-3 text-[11px] text-[#100d0c]/55">
                        Precio Amazon.es consultado el {fetchedLabel}. Sujeto a cambios.
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-10 space-y-6">
            <div className="rounded-[1.5rem] border border-[#100d0c]/15 bg-white p-6 sm:p-7">
              <label
                htmlFor="wind-slider"
                className="flex flex-wrap items-center justify-between gap-2 text-sm font-black text-[#100d0c]"
              >
                <span>Velocidad media del viento en tu zona</span>
                <span className="rounded-full bg-[#100d0c] px-3 py-1 font-mono text-xs text-[#ece0d8]">
                  {windSpeedInput} km/h ≈ {(windSpeedInput * 0.621).toFixed(0)} mph ≈{" "}
                  {(windSpeedInput * 0.54).toFixed(0)} nudos
                </span>
              </label>
              <input
                id="wind-slider"
                type="range"
                min={3}
                max={48}
                step={1}
                value={windSpeedInput}
                onChange={(e) => setWindSpeedInput(Number(e.target.value))}
                className="mt-4 w-full accent-[#c8101a]"
              />
              <div className="mt-4 rounded-2xl bg-[#f5ede7] p-4">
                <p className="font-mono text-xs font-bold uppercase text-[#c8101a]">
                  Resistencia de línea sugerida
                </p>
                <p className="mt-1 text-xl font-black text-[#100d0c]">{lineCalc.label}</p>
                <p className="mt-1 text-sm text-[#100d0c]/80">{lineCalc.advice}</p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-[1.5rem] border border-[#100d0c]/15 bg-white">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead className="bg-[#100d0c] text-[#ece0d8]">
                  <tr>
                    <th className="px-4 py-3 font-mono text-xs uppercase">Fuerza</th>
                    <th className="px-4 py-3 font-mono text-xs uppercase">Descripción</th>
                    <th className="px-4 py-3 font-mono text-xs uppercase">km/h · mph · kt</th>
                    <th className="px-4 py-3 font-mono text-xs uppercase">Línea recomendada</th>
                    <th className="px-4 py-3 font-mono text-xs uppercase">Tipo de cometa ideal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#100d0c]/10">
                  {BEAUFORT_TABLE.map((row) => (
                    <tr key={row.force} className="hover:bg-[#faf6f3]">
                      <td className="px-4 py-3 font-mono font-bold text-[#c8101a]">B{row.force}</td>
                      <td className="px-4 py-3 font-bold text-[#100d0c]">{row.label}</td>
                      <td className="px-4 py-3 font-mono text-xs text-[#100d0c]/80">
                        {row.kmh} · {row.mph} · {row.knots}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#0a2a9c]">
                        {row.recommendedLine}
                      </td>
                      <td className="px-4 py-3 text-[#100d0c]/80">{row.kiteAdvice}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
