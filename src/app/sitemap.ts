import type { MetadataRoute } from "next";
import { getAllEvents, getPublishedBrands } from "@/lib/content";
import { getBaseUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [baseUrlResult, publishedBrands, events] = await Promise.all([
    getBaseUrl(),
    getPublishedBrands(),
    getAllEvents(),
  ]);
  const baseUrl = baseUrlResult ?? "https://thelyckco.com";

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/services`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/events`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/careers`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.7 },
  ];

  const publishedBrandRoutes: MetadataRoute.Sitemap = publishedBrands.map(
    (brand) => ({
      url: `${baseUrl}/brands/${brand.slug}`,
      changeFrequency: "weekly",
      priority: 0.9,
    })
  );

  const eventRoutes: MetadataRoute.Sitemap = events.map((event) => ({
    url: `${baseUrl}/events/${event.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...publishedBrandRoutes, ...eventRoutes];
}
