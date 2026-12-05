import type { MediaAsset, PageMetadata } from "./site";

export type BrandStatus = "draft" | "coming-soon" | "published" | "external";

export interface Brand {
  id: string;
  name: string;
  slug: string;
  shortLabel: string;
  tagline?: string;
  description: string;
  extendedDescription?: string;
  logo?: MediaAsset;
  coverImage?: MediaAsset;
  status: BrandStatus;
  statusLabel: string;
  ctaLabel: string;
  externalUrl?: string;
  services: string[];
  seo: PageMetadata;
}
