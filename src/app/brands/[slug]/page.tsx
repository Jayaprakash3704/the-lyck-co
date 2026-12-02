import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { BrandComingSoonView } from "@/components/brands/BrandComingSoonView";
import { BrandPublishedView } from "@/components/brands/BrandPublishedView";
import { getBrandBySlug, getVisibleBrands } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  return getVisibleBrands().map((brand) => ({
    slug: brand.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);

  if (!brand || brand.status === "draft") {
    return buildMetadata({
      title: "Division Not Found",
      description: "The requested division could not be found.",
      noIndex: true,
    });
  }

  return buildMetadata({
    title: brand.seo.title,
    description: brand.seo.description,
    path: `/brands/${brand.slug}`,
    noIndex: brand.seo.noIndex || brand.status === "coming-soon",
  });
}

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);

  if (!brand || brand.status === "draft") {
    notFound();
  }

  if (brand.status === "external" && brand.externalUrl) {
    redirect(brand.externalUrl);
  }

  if (brand.status === "coming-soon") {
    return <BrandComingSoonView brand={brand} />;
  }

  return <BrandPublishedView brand={brand} />;
}
