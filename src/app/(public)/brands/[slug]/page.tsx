import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { BrandComingSoonView } from "@/components/brands/BrandComingSoonView";
import { BrandPublishedView } from "@/components/brands/BrandPublishedView";
import { getBrandBySlug, getVisibleBrands } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const brands = await getVisibleBrands();
  return brands.map((brand) => ({
    slug: brand.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);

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
    seoLookup: { entityType: "brand", entitySlug: brand.slug },
  });
}

async function BrandDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);

  if (!brand || brand.status === "draft") {
    notFound();
  }

  if (brand.status === "external" && brand.externalUrl) {
    try {
      const parsedUrl = new URL(brand.externalUrl);
      if (parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:") {
        redirect(parsedUrl.toString());
      }
    } catch {
      notFound();
    }
    notFound();
  }

  if (brand.status === "coming-soon") {
    return <BrandComingSoonView brand={brand} />;
  }

  return <BrandPublishedView brand={brand} />;
}

export default function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-warm-champagne" />}>
      <BrandDetailContent params={params} />
    </Suspense>
  );
}
