import Link from "next/link";
import type { ArticleCardDTO } from "@/lib/types";
import { SUBTYPE_LABELS } from "@/lib/types";
import { ITEMS_PER_HUB_PAGE } from "@/lib/site";

interface ClusterHubViewProps {
  title: string;
  subtitle: string;
  badge: string;
  articles: ArticleCardDTO[];
  currentPage: number;
  basePath: string;
}

export default function ClusterHubView({
  title,
  subtitle,
  badge,
  articles,
  currentPage,
  basePath,
}: ClusterHubViewProps) {
  const totalPages = Math.max(1, Math.ceil(articles.length / ITEMS_PER_HUB_PAGE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const slice = articles.slice((safePage - 1) * ITEMS_PER_HUB_PAGE, safePage * ITEMS_PER_HUB_PAGE);

  const pageHref = (p: number) => (p <= 1 ? `${basePath}/` : `${basePath}/pagina/${p}/`);

  return (
    <section className="pt-28 pb-20">
      <div className="wrap">
        <nav aria-label="Migas de pan" className="mb-6 flex items-center gap-2 text-xs font-semibold text-[#100d0c]/65">
          <Link href="/" className="hover:text-[#c8101a]">Inicio</Link>
          <span>/</span>
          <span className="text-[#100d0c]">{title}</span>
        </nav>

        <header className="rounded-[2rem] border border-[#100d0c]/15 bg-[#100d0c] p-7 sm:p-11 text-[#ece0d8]">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            {badge}
          </span>
          <h1 className="mt-4 text-[clamp(2.1rem,4.6vw,3.8rem)] font-black tracking-[-0.05em] text-white">
            {title}
          </h1>
          <p className="mt-3 max-w-3xl text-[17px] leading-relaxed text-[#ece0d8]/82">
            {subtitle}
          </p>
          <p className="mt-4 font-mono text-xs text-[#ece0d8]/65">
            {articles.length} artículos activos · Página {safePage} de {totalPages}
          </p>
        </header>

        {slice.length === 0 ? (
          <div className="mt-10 rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-8 text-center">
            <p className="font-semibold text-[#100d0c]/75">
              Aún no hay guías activas en esta categoría. Explora el resto del catálogo o el{" "}
              <Link href="/recomendador/" className="text-[#c8101a] underline">
                recomendador interactivo
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {slice.map((item) => {
              const hasPhoto = Boolean(item.type === "transactional" && item.requiresImage && item.image);
              return (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/14 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/50 hover:shadow-lg"
                >
                  {hasPhoto && item.image && (
                    <div className="aspect-[3/2] w-full overflow-hidden bg-[#ece0d8]">
                      <img
                        src={item.image}
                        alt={item.imageAlt || item.title}
                        width={item.imageWidth || 840}
                        height={item.imageHeight || 560}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase tracking-wider ${
                          item.type === "transactional"
                            ? "bg-[#c8101a]/12 text-[#c8101a]"
                            : "bg-[#0a2a9c]/10 text-[#0a2a9c]"
                        }`}
                      >
                        {item.transactionalSubtype
                          ? SUBTYPE_LABELS[item.transactionalSubtype]
                          : "Guía Informativa"}
                      </span>
                      <span className="font-mono text-[11px] text-[#100d0c]/55">
                        {item.readTime}
                      </span>
                    </div>
                    <h2 className="mt-3 text-xl font-black leading-snug tracking-[-0.03em] text-[#100d0c] group-hover:text-[#c8101a]">
                      {item.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#100d0c]/75">
                      {item.metaDescription}
                    </p>
                    <span className="mt-auto pt-4 text-xs font-black text-[#0a2a9c]">
                      Leer completo →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <nav aria-label="Paginación" className="mt-12 flex flex-wrap items-center justify-center gap-2">
            {safePage > 1 && (
              <Link
                href={pageHref(safePage - 1)}
                className="rounded-full border border-[#100d0c]/20 bg-white px-4 py-2 text-sm font-bold hover:border-[#c8101a] hover:text-[#c8101a]"
              >
                ← Anterior
              </Link>
            )}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={pageHref(p)}
                aria-current={p === safePage ? "page" : undefined}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-black ${
                  p === safePage
                    ? "bg-[#100d0c] text-[#ece0d8]"
                    : "border border-[#100d0c]/20 bg-white text-[#100d0c] hover:border-[#c8101a]"
                }`}
              >
                {p}
              </Link>
            ))}
            {safePage < totalPages && (
              <Link
                href={pageHref(safePage + 1)}
                className="rounded-full border border-[#100d0c]/20 bg-white px-4 py-2 text-sm font-bold hover:border-[#c8101a] hover:text-[#c8101a]"
              >
                Siguiente →
              </Link>
            )}
          </nav>
        )}
      </div>
    </section>
  );
}
