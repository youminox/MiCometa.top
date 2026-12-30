import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${LEGAL_OWNER.name} (${LEGAL_OWNER.shortName}) — Propietario de ${SITE_DOMAIN}`,
  description: `Conoce a ${LEGAL_OWNER.name} (${LEGAL_OWNER.shortName}), propietario legal, fundador y responsable editorial de ${SITE_DOMAIN}. Transparencia, metodología y contacto directo.`,
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
};

export default function OwnerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    inLanguage: "es",
    mainEntity: {
      "@type": "Person",
      name: LEGAL_OWNER.name,
      alternateName: LEGAL_OWNER.shortName,
      email: `mailto:${LEGAL_OWNER.email}`,
      url: LEGAL_OWNER.officialSite,
      sameAs: [LEGAL_OWNER.officialSite],
      homeLocation: {
        "@type": "Place",
        name: LEGAL_OWNER.address,
      },
      jobTitle: "Propietario legal, fundador y responsable editorial",
      worksFor: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="pt-28 pb-20">
        <div className="wrap max-w-4xl space-y-8">
          <nav aria-label="Migas de pan" className="flex items-center gap-2 text-xs font-semibold text-[#100d0c]/65">
            <Link href="/" className="hover:text-[#c8101a]">Inicio</Link>
            <span>/</span>
            <span className="text-[#100d0c]">{LEGAL_OWNER.name}</span>
          </nav>

          <header className="rounded-[2rem] border border-[#100d0c]/15 bg-[#100d0c] p-8 sm:p-12 text-[#ece0d8]">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Propiedad Legal y Transparencia Editorial
            </span>
            <h1 className="mt-4 text-[clamp(2rem,4.6vw,3.6rem)] font-black tracking-[-0.05em] text-white">
              {LEGAL_OWNER.name}
            </h1>
            <p className="mt-3 text-lg text-[#ece0d8]/82">
              Propietario legal, fundador y responsable editorial de <strong>{SITE_DOMAIN}</strong> ·
              Domiciliado en {LEGAL_OWNER.address}.
            </p>
          </header>

          <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/14 bg-white p-7 sm:p-10 text-[16.5px] leading-relaxed text-[#100d0c]/88">
            <section>
              <h2 className="text-2xl sm:text-3xl font-black tracking-[-0.04em] text-[#100d0c]">
                Quién es Charlie Lingan y por qué creamos {SITE_DOMAIN}
              </h2>
              <p className="mt-3">
                Soy <strong>{LEGAL_OWNER.name}</strong> (conocido profesionalmente como{" "}
                <strong>{LEGAL_OWNER.shortName}</strong>), propietario y fundador de{" "}
                <strong>{SITE_DOMAIN}</strong>. Creamos esta guía especializada en español sobre
                cometas recreativas, infantiles, deportivas, acrobáticas y de tracción con un
                objetivo claro: ayudar a cualquier lector —ya busque una cometa, un papalote, un
                barrilete o un volantín— a elegir el modelo adecuado para el viento real de su zona
                sin malgastar dinero en estructuras frágiles que se rompen en el primer aterrizaje.
              </p>
              <p className="mt-3">
                En Internet abundan catálogos genéricos que no distinguen entre una brisa suave de 8
                km/h y una racha costera de 30 km/h, ni explican la diferencia entre fibra de vidrio,
                varillas de carbono o líneas Dyneema. Por eso diseñamos el recomendador interactivo
                y comparativas directas con datos técnicos verificables de fabricantes reales como
                Prism, Invento HQ, Peter Lynn, Mint&apos;s Colorful Life, Hengda, HONBO y Emma Kites.
              </p>
            </section>

            <section className="border-t border-[#100d0c]/10 pt-6">
              <h2 className="text-2xl font-black tracking-[-0.04em] text-[#100d0c]">
                Respaldo y trayectoria empresarial
              </h2>
              <p className="mt-3">
                Mi labor digital y editorial se apoya en años desarrollando proyectos independientes
                orientados a ofrecer guías claras, herramientas prácticas y comercio transparente en
                habla hispana. Entre los proyectos y marcas que forman parte de mi trayectoria
                empresarial se encuentran <strong>You Minox</strong>, <strong>Venzzio</strong> y{" "}
                <strong>Proflimsa</strong>.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {LEGAL_OWNER.ventures.map((v) => (
                  <div key={v} className="rounded-2xl border border-[#100d0c]/12 bg-[#faf6f3] p-4 text-center">
                    <p className="text-lg font-black text-[#100d0c]">{v}</p>
                    <p className="mt-1 font-mono text-[10.5px] uppercase tracking-wider text-[#100d0c]/60">
                      Referencia profesional
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="border-t border-[#100d0c]/10 pt-6">
              <h2 className="text-2xl font-black tracking-[-0.04em] text-[#100d0c]">
                Compromiso con el lector, Google AdSense y Amazon Afiliados
              </h2>
              <p className="mt-3">
                {SITE_DOMAIN} se financia mediante el Programa de Afiliados de Amazon (España y
                USA/Latinoamérica) y espacios publicitarios automáticos de Google AdSense. Cada
                enlace hacia Amazon incluye el atributo reglamentario{" "}
                <code>rel=&quot;nofollow sponsored&quot;</code> y nunca altera el precio final que
                paga el usuario. Nuestras valoraciones se publican con absoluta independencia
                editorial y transparencia.
              </p>
              <p className="mt-3">
                Si deseas consultar más información sobre mi trabajo, proyectos editoriales o perfil
                profesional, puedes visitar mi web oficial{" "}
                <a
                  href={LEGAL_OWNER.officialSite}
                  className="font-black text-[#0a2a9c] underline decoration-[#0a2a9c]/40 underline-offset-4 hover:text-[#c8101a]"
                >
                  charlielingan.com
                </a>
                .
              </p>
            </section>

            <section className="border-t border-[#100d0c]/10 pt-6">
              <h2 className="text-2xl font-black tracking-[-0.04em] text-[#100d0c]">
                Contacto directo
              </h2>
              <p className="mt-3">
                Si tienes dudas sobre alguna guía, detectas un cambio en las especificaciones de un
                fabricante o quieres realizar una consulta legal o comercial, puedes escribirme
                directamente al correo electrónico{" "}
                <a
                  href={`mailto:${LEGAL_OWNER.email}`}
                  className="font-black text-[#c8101a] underline underline-offset-4"
                >
                  {LEGAL_OWNER.email}
                </a>
                .
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#f5ede7] p-4">
                  <p className="font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                    Domicilio
                  </p>
                  <p className="mt-1 text-sm font-black text-[#100d0c]">{LEGAL_OWNER.address}</p>
                </div>
                <div className="rounded-2xl bg-[#f5ede7] p-4">
                  <p className="font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                    Correo Directo
                  </p>
                  <p className="mt-1 text-sm font-black text-[#100d0c]">{LEGAL_OWNER.email}</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
