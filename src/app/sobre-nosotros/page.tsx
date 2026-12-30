import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial — ${SITE_DOMAIN}`,
  description: `Cómo investigamos, comparamos y evaluamos cometas infantiles, acrobáticas, power kites, carretes y líneas de vuelo en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="pt-28 pb-20">
      <div className="wrap max-w-4xl space-y-6">
        <header className="rounded-[2rem] border border-[#100d0c]/15 bg-[#100d0c] p-8 text-white">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
            Criterio Editorial · E-E-A-T
          </p>
          <h1 className="mt-3 text-[clamp(2rem,4vw,3.3rem)] font-black tracking-[-0.045em]">
            Sobre Nosotros y Metodología Editorial
          </h1>
          <p className="mt-2 text-[#ece0d8]/80">
            Responsable editorial: {LEGAL_OWNER.name} ({LEGAL_OWNER.shortName}) · {LEGAL_OWNER.address}
          </p>
        </header>

        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/14 bg-white p-7 sm:p-10 text-[16.5px] leading-relaxed text-[#100d0c]/88">
          <h2 className="text-2xl font-black tracking-[-0.03em] text-[#100d0c]">
            Cómo Investigamos y Evaluamos los Productos
          </h2>
          <p>
            En <strong>{SITE_DOMAIN}</strong> no copiamos descripciones comerciales. Cada análisis y
            ranking pasa por una revisión de cuatro dimensiones técnicas verificables:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Rango real de viento (km/h, mph y Beaufort):</strong> contrastamos las fichas
              de los fabricantes (Prism, Invento HQ, Peter Lynn, Emma Kites) con reportes reales de
              pilotos en playa y parque interior.
            </li>
            <li>
              <strong>Materiales y reparabilidad:</strong> evaluamos gramaje de vela (Ripstop
              poliéster vs nylon vs Icarex PC31), tipo de varilla (fibra de vidrio vs carbono
              pultruido o enrollado) y disponibilidad de repuestos.
            </li>
            <li>
              <strong>Línea y equipamiento incluido:</strong> revisamos si el kit trae Dacron básico,
              Dyneema/Spectra preestirado, bobina de dedo, carrete con freno o correas de vuelo.
            </li>
            <li>
              <strong>Seguridad y relación calidad-precio:</strong> penalizamos cometas que carecen
              de advertencias de viento o que prometen vuelo acrobático sin soportar el impacto.
            </li>
          </ul>
          <p>
            El proyecto pertenece legalmente a{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black text-[#0a2a9c] underline">
              {LEGAL_OWNER.name}
            </Link>
            . Si quieres proponer una corrección técnica o un nuevo modelo, escríbenos a{" "}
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
