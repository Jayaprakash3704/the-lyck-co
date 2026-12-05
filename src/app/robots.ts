import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/content";
import { getBaseUrl } from "@/lib/seo";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const [settings, baseUrl] = await Promise.all([
    getSiteSettings(),
    getBaseUrl(),
  ]);

  if (!settings.allowIndexing) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api"],
    },
    ...(baseUrl ? { sitemap: `${baseUrl}/sitemap.xml` } : {}),
  };
}
