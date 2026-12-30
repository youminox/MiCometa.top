import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Política de Privacidad — ${SITE_DOMAIN}`,
  description: `Política de privacidad, tratamiento de datos, cookies y analítica de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PrivacidadPage() {
  return (
    <section className="pt-28 pb-20">
      <div className="wrap max-w-4xl space-y-6">
        <h1 className="text-[clamp(2rem,4vw,3.2rem)] font-black tracking-[-0.045em]">
          Política de Privacidad
        </h1>
        <div className="space-y-4 rounded-[2rem] border border-[#100d0c]/14 bg-white p-7 sm:p-10 text-[16px] leading-relaxed text-[#100d0c]/88">
          <p>
            El responsable del tratamiento de datos de <strong>{SITE_DOMAIN}</strong> es{" "}
            <strong>{LEGAL_OWNER.name}</strong>, con domicilio en <strong>{LEGAL_OWNER.address}</strong>{" "}
            y correo electrónico de contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
          <h2 className="pt-2 text-xl font-black">1. Datos que recopilamos</h2>
          <p>
            {SITE_DOMAIN} no exige registro ni solicita datos bancarios. Únicamente procesamos
            preferencias locales en el navegador (región de tienda Amazon ES/US en{" "}
            <code>localStorage</code>), mensajes enviados voluntariamente al asistente de chat para
            responder dudas técnicas y eventos anónimos de navegación o clic saliente hacia Amazon
            con fines estadísticos.
          </p>
          <h2 className="pt-2 text-xl font-black">2. Publicidad de Google AdSense y Cookies</h2>
          <p>
            Utilizamos Google AdSense (Auto Ads), cuyos proveedores terceros pueden emplear cookies
            para mostrar anuncios basados en visitas anteriores del usuario a este u otros sitios
            web. Puedes gestionar o desactivar la publicidad personalizada en la configuración de
            anuncios de Google o desde las opciones de tu navegador.
          </p>
          <h2 className="pt-2 text-xl font-black">3. Derechos del usuario</h2>
          <p>
            Puedes solicitar el acceso, rectificación o eliminación de cualquier consulta enviada
            escribiendo a {LEGAL_OWNER.email}.
          </p>
        </div>
      </div>
    </section>
  );
}
