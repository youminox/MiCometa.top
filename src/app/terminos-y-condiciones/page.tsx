import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Términos y Condiciones — ${SITE_DOMAIN}`,
  description: `Condiciones de uso, propiedad intelectual y limitación de responsabilidad de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <section className="pt-28 pb-20">
      <div className="wrap max-w-4xl space-y-6">
        <h1 className="text-[clamp(2rem,4vw,3.2rem)] font-black tracking-[-0.045em]">
          Términos y Condiciones
        </h1>
        <div className="space-y-4 rounded-[2rem] border border-[#100d0c]/14 bg-white p-7 sm:p-10 text-[16px] leading-relaxed text-[#100d0c]/88">
          <p>
            El acceso y uso de <strong>{SITE_DOMAIN}</strong> implica la aceptación de estos
            términos. El sitio web pertenece íntegramente a <strong>{LEGAL_OWNER.name}</strong>,
            domiciliado en {LEGAL_OWNER.address} ({LEGAL_OWNER.email}).
          </p>
          <h2 className="pt-2 text-xl font-black">1. Uso informativo y seguridad de vuelo</h2>
          <p>
            Las guías, planos artesanales y recomendaciones de viento tienen carácter divulgativo.
            Volar cometas —especialmente modelos de tracción o con viento superior a 25 km/h—
            requiere criterio personal: mantente siempre lejos de cables eléctricos, aeropuertos,
            carreteras y aglomeraciones, y respeta la normativa aérea local.
          </p>
          <h2 className="pt-2 text-xl font-black">2. Precios y disponibilidad</h2>
          <p>
            Los precios, existencias y valoraciones de los productos referenciados pertenecen a
            Amazon y pueden cambiar en cualquier momento sin previo aviso.
          </p>
          <h2 className="pt-2 text-xl font-black">3. Propiedad intelectual</h2>
          <p>
            Los textos, tablas comparativas y el diseño del recomendador de {SITE_DOMAIN} están
            protegidos por derechos de autor. Queda prohibida su reproducción masiva sin permiso
            escrito de {LEGAL_OWNER.name}.
          </p>
        </div>
      </div>
    </section>
  );
}
