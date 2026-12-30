import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedArticleIndex } from "@/lib/articles";
import { ITEMS_PER_HUB_PAGE, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const pageNum = Number(page);
  if (!Number.isInteger(pageNum) || pageNum < 1) return {};
  const canonical = pageNum === 1 ? `${SITE_URL}/guias/` : `${SITE_URL}/guias/pagina/${pageNum}/`;
  return {
    title: `Guías y Comparativas de Cometas — Página ${pageNum}`,
    description: `Página ${pageNum} del archivo activo de guías técnicas y comparativas de cometas en MiCometa.top.`,
    alternates: { canonical },
  };
}

export default async function GuiasPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageNum = Number(page);
  if (!Number.isInteger(pageNum) || pageNum < 1) notFound();

  const articles = getPublishedArticleIndex();
  const totalPages = Math.max(1, Math.ceil(articles.length / ITEMS_PER_HUB_PAGE));
  if (pageNum > totalPages) notFound();

  return (
    <ClusterHubView
      title="Todas las Guías y Comparativas"
      subtitle="Explora nuestro archivo editorial activo con comparativas reales de Amazon España y USA/Latam, guías técnicas de viento y construcción artesanal."
      badge="Archivo Activo"
      articles={articles}
      currentPage={pageNum}
      basePath="/guias"
    />
  );
}
