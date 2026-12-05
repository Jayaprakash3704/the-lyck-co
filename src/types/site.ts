export interface MediaAsset {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  type?: "image" | "video";
  poster?: string;
}

export interface PageMetadata {
  title: string;
  description: string;
  noIndex?: boolean;
  ogImage?: string;
}

export interface ContactInfo {
  email?: string;
  phone?: string;
  secondaryPhone?: string;
  address?: string;
  mapUrl?: string;
}

export interface SocialLink {
  platform: string;
  label: string;
  url: string;
}

export interface NavigationItem {
  label: string;
  href: string;
  children?: NavigationItem[];
}

export interface SiteSettings {
  companyName: string;
  legalName: string;
  tagline: string;
  description: string;
  productionDomain?: string;
  allowIndexing: boolean;
  privacyPolicyUrl?: string;
  privacyNotice?: string;
  contactFormEnabled: boolean;
  contact: ContactInfo;
  socials: SocialLink[];
  features: {
    showPortfolio: boolean;
    showAnnouncements: boolean;
  };
  logos: {
    dark: MediaAsset;
    light: MediaAsset;
  };
}
