import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio HTML — ${SITE_DOMAIN}`,
  description: `Índice rastreable de todas las páginas, categorías y artículos actualmente activos en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();
  const byCluster = new Map<string, typeof published>();
  for (const c of CLUSTERS) byCluster.set(c.id, []);
  for (const a of published) {
    const arr = byCluster.get(a.cluster) || [];
    arr.push(a);
    byCluster.set(a.cluster, arr);
  }

  return (
    <section className="pt-28 pb-20">
      <div className="wrap max-w-5xl space-y-8">
        <header className="rounded-[2rem] border border-[#100d0c]/15 bg-[#100d0c] p-8 text-white">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
            Optimización de Rastreo · {published.length} artículos activos
          </p>
          <h1 className="mt-3 text-[clamp(2rem,4vw,3.3rem)] font-black tracking-[-0.045em]">
            Mapa del Sitio
          </h1>
          <p className="mt-2 text-[#ece0d8]/80">
            Enlaces HTML directos únicamente hacia páginas y guías indexables hoy en {SITE_DOMAIN}.
          </p>
        </header>

        <section className="rounded-[1.5rem] border border-[#100d0c]/14 bg-white p-6">
          <h2 className="text-xl font-black">Páginas Principales y Legales</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3 text-sm font-semibold">
            <li><Link href="/" className="text-[#0a2a9c] hover:text-[#c8101a] hover:underline">Inicio</Link></li>
            <li><Link href="/recomendador/" className="text-[#0a2a9c] hover:text-[#c8101a] hover:underline">Recomendador Interactivo</Link></li>
            <li><Link href="/guias/" className="text-[#0a2a9c] hover:text-[#c8101a] hover:underline">Todas las Guías</Link></li>
            <li><Link href="/carlos-eden-lingan-borja/" className="text-[#0a2a9c] hover:text-[#c8101a] hover:underline">Carlos Eden Lingan Borja</Link></li>
            <li><Link href="/sobre-nosotros/" className="text-[#0a2a9c] hover:text-[#c8101a] hover:underline">Sobre Nosotros</Link></li>
            <li><Link href="/aviso-afiliados-amazon/" className="text-[#0a2a9c] hover:text-[#c8101a] hover:underline">Aviso de Afiliados Amazon</Link></li>
            <li><Link href="/politica-de-privacidad/" className="text-[#0a2a9c] hover:text-[#c8101a] hover:underline">Política de Privacidad</Link></li>
            <li><Link href="/terminos-y-condiciones/" className="text-[#0a2a9c] hover:text-[#c8101a] hover:underline">Términos y Condiciones</Link></li>
            <li><Link href="/aviso-legal/" className="text-[#0a2a9c] hover:text-[#c8101a] hover:underline">Aviso Legal y Contacto</Link></li>
          </ul>
        </section>

        <div className="space-y-6">
          {CLUSTERS.map((c) => {
            const items = byCluster.get(c.id) || [];
            return (
              <section key={c.id} className="rounded-[1.5rem] border border-[#100d0c]/14 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-black">
                    <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a]">
                      {c.name}
                    </Link>
                  </h2>
                  <span className="font-mono text-xs text-[#100d0c]/60">{items.length} activas</span>
                </div>
                {items.length > 0 && (
                  <ul className="mt-4 grid gap-2 sm:grid-cols-2 text-sm">
                    {items.map((art) => (
                      <li key={art.slug}>
                        <Link
                          href={`/${art.slug}/`}
                          className="text-[#100d0c]/85 hover:text-[#c8101a] hover:underline"
                        >
                          {art.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}
