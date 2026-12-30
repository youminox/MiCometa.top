import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon — ${SITE_DOMAIN}`,
  description: `Información oficial sobre la participación de ${SITE_DOMAIN} en el Programa de Afiliados de Amazon España y Amazon USA/Latinoamérica.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <section className="pt-28 pb-20">
      <div className="wrap max-w-4xl space-y-6">
        <h1 className="text-[clamp(2rem,4vw,3.2rem)] font-black tracking-[-0.045em]">
          Aviso de Afiliados de Amazon
        </h1>
        <div className="space-y-4 rounded-[2rem] border border-[#100d0c]/14 bg-white p-7 sm:p-10 text-[16px] leading-relaxed text-[#100d0c]/88">
          <p>
            En calidad de Afiliado de Amazon, <strong>{SITE_DOMAIN}</strong> (propiedad de{" "}
            <strong>{LEGAL_OWNER.name}</strong>, domiciliado en {LEGAL_OWNER.address}) obtiene
            ingresos por las compras adscritas que cumplen los requisitos aplicables.
          </p>
          <p>
            Operamos simultáneamente con enlaces geolocalizados directos hacia{" "}
            <strong>Amazon España (amazon.es)</strong> mediante el identificador de rastreo{" "}
            <code>charlielingan-21</code> y hacia <strong>Amazon Estados Unidos / Latinoamérica (amazon.com)</strong>{" "}
            mediante <code>charlielingan-20</code>.
          </p>
          <p>
            El precio que abona el comprador en Amazon es exactamente el mismo que si accediera de
            forma directa: la comisión de afiliación se deduce íntegramente del margen de la tienda
            y nos permite mantener gratis las guías, comparativas y el recomendador interactivo.
          </p>
          <p>
            Todos los enlaces comerciales incorporan <code>rel=&quot;nofollow sponsored&quot;</code>{" "}
            conforme a las políticas de Google y del Acuerdo Operativo del Programa de Afiliados de
            Amazon. Para cualquier consulta puedes escribir a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
