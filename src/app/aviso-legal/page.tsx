import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto — ${SITE_DOMAIN}`,
  description: `Datos legales y correo de contacto oficial de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <section className="pt-28 pb-20">
      <div className="wrap max-w-4xl space-y-6">
        <h1 className="text-[clamp(2rem,4vw,3.2rem)] font-black tracking-[-0.045em]">
          Aviso Legal y Contacto
        </h1>
        <div className="space-y-4 rounded-[2rem] border border-[#100d0c]/14 bg-white p-7 sm:p-10 text-[16px] leading-relaxed text-[#100d0c]/88">
          <p>
            En cumplimiento del deber de transparencia informativa, se comunica que el dominio{" "}
            <strong>{SITE_DOMAIN}</strong> es propiedad de:
          </p>
          <ul className="space-y-1.5 rounded-2xl bg-[#f5ede7] p-5 text-sm font-semibold">
            <li>Titular legal: <strong>{LEGAL_OWNER.name}</strong></li>
            <li>Domicilio: <strong>{LEGAL_OWNER.address}</strong></li>
            <li>
              Correo electrónico:{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="text-[#c8101a] underline">
                {LEGAL_OWNER.email}
              </a>
            </li>
            <li>Actividad: Publicación editorial, comparativas de productos y marketing de afiliación.</li>
          </ul>
          <p>
            Para consultas editoriales, derechos de autor o notificaciones legales, escribe a{" "}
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
