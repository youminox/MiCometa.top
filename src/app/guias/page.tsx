import type { Metadata } from "next";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Todas las Guías y Comparativas de Cometas Activas",
  description:
    "Índice completo de análisis de cometas reales de Amazon, comparativas cara a cara, planos DIY y guías de vuelo acrobático y tracción activas en MiCometa.top.",
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default function GuiasPage() {
  const articles = getPublishedArticleIndex();
  return (
    <ClusterHubView
      title="Todas las Guías y Comparativas"
      subtitle="Explora nuestro archivo editorial activo con comparativas reales de Amazon España y USA/Latam, guías técnicas de viento y construcción artesanal."
      badge="Archivo Activo"
      articles={articles}
      currentPage={1}
      basePath="/guias"
    />
  );
}
