import Link from "next/link";
import type { ArticleCardDTO, ArticleData } from "@/lib/types";
import { SUBTYPE_LABELS } from "@/lib/types";
import { getClusterById, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";
import ReadingProgress from "@/components/ReadingProgress";
import AmazonLiveComparisonBlock from "@/components/AmazonLiveComparisonBlock";
import type { ArticleTable } from "@/lib/types";

const PURE_PRICE_HEADER_RE = /^(precio|coste|price)\b/i;
const COMBINED_PRICE_HEADER_RE = /\s*\/\s*(precio|coste|price)[^/]*$/i;

function sanitizeComparisonTable(table: ArticleTable): ArticleTable {
  const keptIndices: number[] = [];
  const cleanedHeaders: string[] = [];

  table.headers.forEach((h, idx) => {
    const trimmed = h.trim();
    if (PURE_PRICE_HEADER_RE.test(trimmed)) return;
    keptIndices.push(idx);
    cleanedHeaders.push(trimmed.replace(COMBINED_PRICE_HEADER_RE, "").trim());
  });

  const cleanedRows = table.rows.map((row) =>
    keptIndices.map((colIdx) => {
      const cell = String(row[colIdx] ?? "");
      if (COMBINED_PRICE_HEADER_RE.test(table.headers[colIdx] || "")) {
        return cell
          .replace(/\s*·\s*[^·]*[€$][^·]*/g, "")
          .replace(/\s*·\s*Stock limitado/gi, "")
          .trim();
      }
      return cell;
    })
  );

  return {
    ...table,
    headers: cleanedHeaders,
    rows: cleanedRows,
  };
}

interface ArticleLayoutProps {
  article: ArticleData;
  related: ArticleCardDTO[];
}

function slugifyId(text: string, fallback: string): string {
  const s = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || fallback;
}

export default function ArticleLayout({ article, related }: ArticleLayoutProps) {
  const cluster = getClusterById(article.cluster);
  const hasPhoto = Boolean(article.type === "transactional" && article.requiresImage && article.image);
  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const subtypeLabel = article.transactionalSubtype
    ? SUBTYPE_LABELS[article.transactionalSubtype]
    : "Guía Técnica & Tendencia";

  const tocItems = [
    ...(article.comparisonTable ? [{ id: "tabla-comparativa", label: "Tabla comparativa rápida" }] : []),
    ...(article.products && article.products.length > 0 && article.type === "transactional"
      ? [{ id: "analisis-modelos", label: article.transactionalSubtype === "single-product" ? "Ficha y análisis del modelo" : "Modelos analizados en Amazon" }]
      : []),
    ...article.sections
      .filter((s) => (s.level || 2) === 2)
      .map((s, i) => ({ id: s.id || slugifyId(s.heading, `sec-${i + 1}`), label: s.heading })),
    ...(article.buyersGuide ? [{ id: "guia-de-compra", label: article.buyersGuide.heading }] : []),
    ...(article.type === "informational" && article.products && article.products.length > 0
      ? [{ id: "equipo-recomendado", label: "Equipo recomendado en Amazon" }]
      : []),
    ...(article.faqs?.length ? [{ id: "preguntas-frecuentes", label: "Preguntas frecuentes" }] : []),
  ];

  const jsonLdGraph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        ...(cluster
          ? [{ "@type": "ListItem", position: 2, name: cluster.shortName, item: `${SITE_URL}/categoria/${cluster.id}/` }]
          : []),
        { "@type": "ListItem", position: cluster ? 3 : 2, name: article.title, item: canonicalUrl },
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      inLanguage: "es",
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      mainEntityOfPage: canonicalUrl,
      author: {
        "@type": "Person",
        name: LEGAL_OWNER.name,
        alternateName: LEGAL_OWNER.shortName,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
      ...(hasPhoto && article.image ? { image: `${SITE_URL}${article.image}` } : {}),
    },
  ];

  if (
    article.type === "transactional" &&
    article.products &&
    article.products.length > 1 &&
    (article.transactionalSubtype === "top-ranking" ||
      article.transactionalSubtype === "product-type" ||
      article.transactionalSubtype === "brand")
  ) {
    jsonLdGraph.push({
      "@type": "ItemList",
      name: article.title,
      itemListElement: article.products.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: p.name,
      })),
    });
  }

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ "@context": "https://schema.org", "@graph": jsonLdGraph }),
        }}
      />

      <article className="pt-28 pb-20">
        <div className="wrap">
          {/* Breadcrumbs */}
          <nav aria-label="Migas de pan" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#100d0c]/65">
            <Link href="/" className="hover:text-[#c8101a]">Inicio</Link>
            <span>/</span>
            {cluster && (
              <>
                <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#c8101a]">
                  {cluster.shortName}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-[#100d0c]">{article.primaryKeyword}</span>
          </nav>

          {/* Affiliate disclosure */}
          <p className="mb-6 rounded-xl border border-[#100d0c]/12 bg-[#f5ede7] px-4 py-2.5 text-xs font-semibold text-[#100d0c]/75">
            Transparencia: En calidad de Afiliado de Amazon, {SITE_NAME} recibe una pequeña comisión por compras adscritas sin coste adicional para ti.{" "}
            <Link href="/aviso-afiliados-amazon/" className="underline hover:text-[#c8101a]">
              Más información
            </Link>
            .
          </p>

          {/* Hero — Two clean templates (with photo vs typographic editorial) */}
          <header
            className={
              hasPhoto
                ? "grid gap-8 rounded-[2rem] border border-[#100d0c]/12 bg-white p-6 sm:p-10 lg:grid-cols-12 lg:items-center"
                : "rounded-[2rem] border border-[#100d0c]/12 bg-[#100d0c] p-7 sm:p-12 text-[#ece0d8]"
            }
          >
            <div className={hasPhoto ? "min-w-0 lg:col-span-7 space-y-4" : "max-w-4xl space-y-4"}>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={
                    hasPhoto
                      ? "rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white"
                      : "rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white"
                  }
                >
                  {subtypeLabel}
                </span>
                {cluster && (
                  <span
                    className={
                      hasPhoto
                        ? "rounded-full bg-[#ece0d8] px-3 py-1 font-mono text-[11px] font-bold text-[#100d0c]"
                        : "rounded-full bg-white/12 px-3 py-1 font-mono text-[11px] font-bold text-[#ece0d8]"
                    }
                  >
                    {cluster.shortName}
                  </span>
                )}
                <span
                  className={
                    hasPhoto
                      ? "font-mono text-xs text-[#100d0c]/60"
                      : "font-mono text-xs text-[#ece0d8]/65"
                  }
                >
                  {article.readTime} · Actualizado {article.updatedAt}
                </span>
              </div>

              <h1
                className={`text-[clamp(2rem,4.2vw,3.5rem)] font-black tracking-[-0.045em] leading-[0.98] ${
                  hasPhoto ? "text-[#100d0c]" : "text-white"
                }`}
              >
                {article.title}
              </h1>

              {article.kiteSpecBadge && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(article.kiteSpecBadge)
                    .filter(([, v]) => Boolean(v))
                    .map(([k, v]) => (
                      <span
                        key={k}
                        className={
                          hasPhoto
                            ? "rounded-lg border border-[#100d0c]/12 bg-[#faf6f3] px-2.5 py-1 font-mono text-xs font-semibold text-[#100d0c]"
                            : "rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-xs font-semibold text-[#ece0d8]"
                        }
                      >
                        {v}
                      </span>
                    ))}
                </div>
              )}

              <p className={`text-sm font-semibold ${hasPhoto ? "text-[#100d0c]/70" : "text-[#ece0d8]/75"}`}>
                Por{" "}
                <Link href="/carlos-eden-lingan-borja/" className="underline underline-offset-4 hover:text-[#c8101a]">
                  {LEGAL_OWNER.shortName} ({LEGAL_OWNER.name})
                </Link>{" "}
                · Equipo editorial de {SITE_NAME}
              </p>
            </div>

            {hasPhoto && article.image && (
              <div className="min-w-0 lg:col-span-5">
                <div className="overflow-hidden rounded-[1.5rem] border border-[#100d0c]/10 bg-[#ece0d8]">
                  <img
                    src={article.image}
                    alt={article.imageAlt || article.title}
                    width={article.imageWidth || 840}
                    height={article.imageHeight || 560}
                    className="h-auto w-full object-cover"
                    loading="eager"
                  />
                </div>
              </div>
            )}
          </header>

          {/* Direct Answer / Quick Verdict */}
          <div className="mt-8 rounded-[1.5rem] border-l-4 border-[#c8101a] bg-white p-6 sm:p-7 shadow-sm">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              {article.type === "transactional" ? "Veredicto rápido" : "Respuesta directa"}
            </p>
            <p className="mt-2 text-[17.5px] leading-relaxed text-[#100d0c]">
              {article.directAnswer}
            </p>
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            {/* Main Column */}
            <div className="min-w-0 space-y-10 lg:col-span-8">
              {/* Top Comparison Table (sanitized: zero static price columns) */}
              {article.comparisonTable && (() => {
                const safeTable = sanitizeComparisonTable(article.comparisonTable);
                if (safeTable.headers.length === 0) return null;
                return (
                  <section id="tabla-comparativa" className="scroll-mt-24 space-y-3">
                    <h2 className="text-2xl sm:text-3xl font-black tracking-[-0.04em]">
                      {safeTable.caption || "Tabla comparativa técnica"}
                    </h2>
                    <div className="overflow-x-auto rounded-[1.25rem] border border-[#100d0c]/15 bg-white">
                      <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                        <thead className="bg-[#100d0c] text-[#ece0d8]">
                          <tr>
                            {safeTable.headers.map((h) => (
                              <th key={h} className="px-4 py-3 font-mono text-xs uppercase tracking-wide">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#100d0c]/10">
                          {safeTable.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-[#faf6f3]">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-4 py-3 ${cIdx === 0 ? "font-bold text-[#100d0c]" : "text-[#100d0c]/85"}`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                );
              })()}

              {/* Products for Transactional Articles */}
              {article.type === "transactional" && article.products && article.products.length > 0 && (
                <section id="analisis-modelos" className="scroll-mt-24">
                  <AmazonLiveComparisonBlock
                    products={article.products}
                    showRanks={article.transactionalSubtype !== "single-product"}
                    heading={
                      article.transactionalSubtype === "single-product"
                        ? "Análisis técnico y comparativa directa en Amazon"
                        : "Los mejores modelos reales analizados en Amazon"
                    }
                  />
                </section>
              )}

              {/* Body Sections */}
              <div className="article-prose rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 sm:p-9">
                {article.sections.map((sec, sIdx) => {
                  const sid = sec.id || slugifyId(sec.heading, `sec-${sIdx + 1}`);
                  const isH3 = sec.level === 3;
                  return (
                    <section key={sid} id={sid} className="scroll-mt-24">
                      {isH3 ? <h3>{sec.heading}</h3> : <h2>{sec.heading}</h2>}
                      {sec.paragraphs?.map((para, pIdx) => (
                        <p key={pIdx}>{para}</p>
                      ))}
                      {sec.bullets && sec.bullets.length > 0 && (
                        <ul className="my-4 space-y-2 pl-5 list-disc text-[16.5px] text-[#100d0c]/85">
                          {sec.bullets.map((b, bIdx) => (
                            <li key={bIdx}>{b}</li>
                          ))}
                        </ul>
                      )}
                      {sec.inlineLinks && sec.inlineLinks.length > 0 && (
                        <p className="mt-3 text-sm font-semibold text-[#100d0c]/80">
                          Guías relacionadas:{" "}
                          {sec.inlineLinks.map((lnk, lIdx) => (
                            <span key={lnk.href}>
                              <Link
                                href={lnk.href}
                                className="text-[#0a2a9c] underline decoration-[#0a2a9c]/40 underline-offset-4 hover:text-[#c8101a]"
                              >
                                {lnk.label}
                              </Link>
                              {lIdx < sec.inlineLinks!.length - 1 ? " · " : ""}
                            </span>
                          ))}
                        </p>
                      )}
                      {sec.callout && (
                        <div className="my-5 rounded-2xl border-l-4 border-[#0a2a9c] bg-[#0a2a9c]/[0.05] p-4 sm:p-5">
                          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                            {sec.callout.label}
                          </p>
                          <p className="!mb-0 mt-1 text-[15.5px]">{sec.callout.text}</p>
                        </div>
                      )}
                      {sec.table && (
                        <div className="my-5 overflow-x-auto rounded-xl border border-[#100d0c]/15">
                          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                            <thead className="bg-[#ece0d8] text-[#100d0c]">
                              <tr>
                                {sec.table.headers.map((h) => (
                                  <th key={h} className="px-4 py-2.5 font-mono text-xs font-bold uppercase">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#100d0c]/10">
                              {sec.table.rows.map((r, rIdx) => (
                                <tr key={rIdx}>
                                  {r.map((c, cIdx) => (
                                    <td key={cIdx} className={`px-4 py-2.5 ${cIdx === 0 ? "font-bold" : ""}`}>
                                      {c}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>

              {/* Buyer's Guide */}
              {article.buyersGuide && (
                <section
                  id="guia-de-compra"
                  className="scroll-mt-24 rounded-[1.75rem] border border-[#100d0c]/15 bg-[#f5ede7] p-6 sm:p-8"
                >
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
                    Criterios clave antes de elegir
                  </p>
                  <h2 className="mt-2 text-2xl sm:text-3xl font-black tracking-[-0.04em]">
                    {article.buyersGuide.heading}
                  </h2>
                  <div className="mt-4 space-y-3 text-[16.5px] leading-relaxed text-[#100d0c]/88">
                    {article.buyersGuide.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </section>
              )}

              {/* Contextual Amazon Card for Informational Articles */}
              {article.type === "informational" && article.products && article.products.length > 0 && (
                <section id="equipo-recomendado" className="scroll-mt-24">
                  <AmazonLiveComparisonBlock
                    products={article.products}
                    compact
                    heading="Equipo recomendado en Amazon para esta guía"
                  />
                </section>
              )}

              {/* FAQs Accordion */}
              {article.faqs && article.faqs.length > 0 && (
                <section id="preguntas-frecuentes" className="scroll-mt-24 space-y-4">
                  <h2 className="text-2xl sm:text-3xl font-black tracking-[-0.04em]">
                    Preguntas frecuentes
                  </h2>
                  <div className="space-y-3">
                    {article.faqs.map((faq) => (
                      <details
                        key={faq.question}
                        className="group rounded-2xl border border-[#100d0c]/15 bg-white p-5 open:border-[#c8101a]/50"
                      >
                        <summary className="cursor-pointer list-none font-black text-[#100d0c] flex items-center justify-between gap-4">
                          <span>{faq.question}</span>
                          <span className="shrink-0 font-mono text-lg text-[#c8101a] transition-transform group-open:rotate-45">
                            +
                          </span>
                        </summary>
                        <p className="mt-3 text-[15.5px] leading-relaxed text-[#100d0c]/82">
                          {faq.answer}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* Author E-E-A-T Box */}
              <section className="rounded-[1.5rem] border border-[#100d0c]/15 bg-[#100d0c] p-6 text-[#ece0d8]">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  Metodología Editorial y Autoría
                </p>
                <p className="mt-2 text-lg font-black text-white">
                  {LEGAL_OWNER.name} ({LEGAL_OWNER.shortName})
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#ece0d8]/80">
                  Cada análisis contrasta rangos de viento publicados por los fabricantes (Prism,
                  Invento HQ, Peter Lynn, Emma Kites), materiales de vela y varillas, valoraciones
                  verificadas y disponibilidad actual en Amazon España y USA/Latinoamérica.
                </p>
                <div className="mt-4 flex flex-wrap gap-4 text-sm font-bold">
                  <Link href="/carlos-eden-lingan-borja/" className="text-white underline decoration-[#c8101a] underline-offset-4">
                    Perfil del propietario
                  </Link>
                  <Link href="/sobre-nosotros/" className="text-[#ece0d8]/85 underline underline-offset-4 hover:text-white">
                    Cómo evaluamos los productos
                  </Link>
                </div>
              </section>
            </div>

            {/* Sidebar */}
            <aside className="min-w-0 space-y-6 lg:col-span-4">
              <div className="sticky top-24 space-y-6">
                {tocItems.length > 0 && (
                  <nav aria-label="Tabla de contenidos" className="rounded-[1.5rem] border border-[#100d0c]/15 bg-white p-5">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                      En este artículo
                    </p>
                    <ul className="mt-3 space-y-2 text-sm">
                      {tocItems.map((it) => (
                        <li key={it.id}>
                          <a
                            href={`#${it.id}`}
                            className="font-semibold text-[#100d0c]/80 transition-colors hover:text-[#c8101a]"
                          >
                            {it.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                )}

                <div className="rounded-[1.5rem] border border-[#100d0c]/15 bg-[#f5ede7] p-5">
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                    ¿Dudas con el viento?
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-[#100d0c]">
                    Filtra por edad, viento en km/h, playa o parque y presupuesto en 15 segundos.
                  </p>
                  <Link
                    href="/recomendador/"
                    className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#100d0c] px-4 text-sm font-black text-[#ece0d8] transition-colors hover:bg-[#c8101a] hover:text-white"
                  >
                    Abrir Recomendador
                  </Link>
                </div>

                {related.length > 0 && (
                  <div className="rounded-[1.5rem] border border-[#100d0c]/15 bg-white p-5">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
                      Guías relacionadas activas
                    </p>
                    <ul className="mt-3 divide-y divide-[#100d0c]/10">
                      {related.map((rel) => (
                        <li key={rel.slug} className="py-2.5 first:pt-0 last:pb-0">
                          <Link
                            href={`/${rel.slug}/`}
                            className="text-sm font-bold leading-snug text-[#100d0c] transition-colors hover:text-[#c8101a]"
                          >
                            {rel.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </article>
    </>
  );
}
