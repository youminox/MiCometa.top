import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelKiteScrollFilm from "@/components/home/RavelKiteScrollFilm";
import RavelKiteShowcaseSection from "@/components/home/RavelKiteShowcaseSection";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import KiteRecommenderSuite from "@/components/KiteRecommenderSuite";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Guía de Cometas Recreativas, Acrobáticas y de Tracción`,
  description:
    "Guía especializada en español sobre cometas infantiles, acrobáticas de 2 y 4 líneas, power kites de tracción, carretes, líneas y planos artesanales. Incluye recomendador interactivo y comparativas reales de Prism, HQ, Peter Lynn y Emma Kites en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Cometas Recreativas, Acrobáticas y Recomendador por Viento`,
    description:
      "Encuentra tu cometa ideal según experiencia, viento habitual, playa o parque y presupuesto. Comparativas honestas en Amazon España y USA/Latam.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Qué tipo de cometa es más fácil para empezar con niños o siendo adulto principiante?",
    a: "La cometa delta de una línea es la opción más estable y tolerante: se eleva con brisas ligeras de 6 a 10 km/h, apenas requiere correr y soporta aterrizajes bruscos sin romperse. Para niños pequeños en la playa también destacan las parafoil blandas sin varillas.",
  },
  {
    q: "¿Cuánta velocidad de viento se necesita para volar una cometa?",
    a: "El rango ideal universal oscila entre 12 y 24 km/h (fuerza 3 Beaufort, 8 a 15 mph). Por debajo de 6 km/h hacen falta modelos ultraligeros como Prism 4-D, y por encima de 30 km/h conviene reservar el vuelo a cometas ventiladas o de tracción manejadas por adultos con experiencia.",
  },
  {
    q: "¿Cuál es la diferencia entre una cometa de 1 línea, 2 líneas y 4 líneas?",
    a: "Las de 1 línea están pensadas para volar en estático y disfrutar de la altura. Las acrobáticas de 2 líneas permiten dirigir velocidad, giros, ochos y picados con dos manijas. Las de 4 líneas (quad-line) añaden frenos traseros para detener la cometa en el aire, volar marcha atrás o despegar sola.",
  },
  {
    q: "¿Sirven estas guías tanto para España como para Latinoamérica (papalote, barrilete, volantín)?",
    a: "Sí. Cometa (España, Colombia, Perú), papalote (México), barrilete (Argentina, Guatemala), volantín (Chile) y chichigua comparten la misma aerodinámica. Todos nuestros enlaces están geolocalizados hacia Amazon España (charlielingan-21) y Amazon USA/Latinoamérica (charlielingan-20).",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Pinned Ravel Scroll Film */}
      <RavelKiteScrollFilm />

      {/* 2. Ravel Two-Row Showcase with Self-Drawing Red Flight Line */}
      <RavelKiteShowcaseSection />

      {/* 3. Interactive Kite Recommender + Beaufort Line Calculator */}
      <KiteRecommenderSuite publishedSlugs={publishedSlugs} />

      {/* 3b. Live Amazon Flagship Showcase (ES Creators API + Strict Hybrid Mode) */}
      <AmazonHomeShowcase publishedSlugs={publishedSlugs} />

      {/* 4. Visual Gallery — Strictly ONLY transactional articles with verified WebP photos (< 100 KB) */}
      {featuredWithPhotos.length > 0 && (
        <section id="destacados" className="relative z-10 bg-[#ece0d8] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  Análisis y Rankings Destacados · Amazon ES y USA/Latam
                </p>
                <h2 className="mt-2 text-[clamp(2rem,4.5vw,3.7rem)] font-black tracking-[-0.05em] text-[#100d0c]">
                  Comparativas con foto.
                </h2>
              </div>
              <Link href="/guias/" className="more">
                Ver catálogo activo
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((art) => (
                <Link
                  key={art.slug}
                  href={`/${art.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/14 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/60 hover:shadow-xl"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={art.image!}
                      alt={art.imageAlt || art.title}
                      width={art.imageWidth || 840}
                      height={art.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="self-start rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                      {art.transactionalSubtype
                        ? SUBTYPE_LABELS[art.transactionalSubtype]
                        : "Comparativa"}
                    </span>
                    <h3 className="mt-2.5 text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c] group-hover:text-[#c8101a]">
                      {art.title}
                    </h3>
                    <span className="mt-auto pt-3 text-xs font-black text-[#0a2a9c]">
                      Ver comparativa →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Six Thematic Hubs / Silos */}
      <section id="categorias" className="relative z-10 border-t border-[#100d0c]/12 bg-white py-16 sm:py-24">
        <div className="wrap">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
              6 Áreas Especializadas
            </p>
            <h2 className="mt-2 text-[clamp(2rem,4.5vw,3.7rem)] font-black tracking-[-0.05em] text-[#100d0c]">
              Explora por disciplina.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {CLUSTERS.map((c) => (
              <Link
                key={c.id}
                href={`/categoria/${c.id}/`}
                data-reveal=""
                className="group flex flex-col rounded-[1.5rem] border border-[#100d0c]/14 bg-[#faf6f3] p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/60 hover:bg-white hover:shadow-lg"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="rounded-full px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-white"
                    style={{ backgroundColor: c.accentHex }}
                  >
                    {c.badge}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#100d0c]/60">
                    {countByCluster.get(c.id) || 0} guías
                  </span>
                </div>
                <h3 className="mt-4 text-2xl font-black tracking-[-0.03em] text-[#100d0c] group-hover:text-[#c8101a]">
                  {c.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#100d0c]/78">{c.description}</p>
                <span className="mt-auto pt-4 text-sm font-black text-[#0a2a9c]">
                  Entrar en {c.shortName} →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Featured Informational Guides */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 border-t border-[#100d0c]/12 bg-[#f5ede7] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
                  Técnica, Materiales, Planos DIY y Tendencias
                </p>
                <h2 className="mt-2 text-[clamp(2rem,4.5vw,3.7rem)] font-black tracking-[-0.05em] text-[#100d0c]">
                  Guías de vuelo y taller.
                </h2>
              </div>
              <Link href="/guias/" className="more">
                Todas las guías
              </Link>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  data-reveal=""
                  className="group flex flex-col rounded-[1.25rem] border border-[#100d0c]/14 bg-white p-5 transition-all hover:border-[#0a2a9c]/50 hover:shadow-md"
                >
                  <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#0a2a9c]">
                    Guía práctica · {info.readTime}
                  </span>
                  <h3 className="mt-2 text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c] group-hover:text-[#c8101a]">
                    {info.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-[#100d0c]/75">
                    {info.metaDescription}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. E-E-A-T + Home FAQs */}
      <section className="relative z-10 border-t border-[#100d0c]/12 bg-[#ece0d8] py-16 sm:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              Criterio Independiente
            </p>
            <h2 className="text-[clamp(1.9rem,3.6vw,3rem)] font-black tracking-[-0.045em] text-[#100d0c]">
              Cómo evaluamos cada cometa.
            </h2>
            <p className="text-[16.5px] leading-relaxed text-[#100d0c]/82">
              Analizamos rango real de viento en km/h y mph, materiales de vela (Ripstop nylon,
              poliéster, Icarex PC31), rigidez del armazón (fibra de vidrio vs carbono), resistencia
              de líneas en lb/kp y disponibilidad de repuestos en Amazon España y USA/Latam.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/sobre-nosotros/" className="more">
                Metodología editorial
              </Link>
              <Link href="/carlos-eden-lingan-borja/" className="more">
                Sobre el propietario
              </Link>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {HOME_FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-[#100d0c]/15 bg-white p-5 open:border-[#c8101a]/50"
              >
                <summary className="cursor-pointer list-none font-black text-[#100d0c] flex items-center justify-between gap-4">
                  <span>{faq.q}</span>
                  <span className="shrink-0 font-mono text-lg text-[#c8101a] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-[15.5px] leading-relaxed text-[#100d0c]/82">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
