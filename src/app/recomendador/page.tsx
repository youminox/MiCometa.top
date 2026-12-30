import type { Metadata } from "next";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";
import KiteRecommenderSuite from "@/components/KiteRecommenderSuite";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Recomendador Interactivo de Cometas y Calculadora Beaufort",
  description:
    "Elige tu cometa ideal según edad, experiencia, viento en km/h, playa o parque y presupuesto. Incluye tabla Beaufort y resistencia recomendada de líneas lb/kp/daN.",
  alternates: { canonical: `${SITE_URL}/recomendador/` },
};

export default function RecommenderPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);
  return (
    <div className="pt-20">
      <KiteRecommenderSuite publishedSlugs={publishedSlugs} />
    </div>
  );
}
