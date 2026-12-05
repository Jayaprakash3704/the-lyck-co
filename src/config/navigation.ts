import type { NavigationItem } from "@/types/site";

export const mainNavigation: NavigationItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  {
    label: "Our Divisions",
    href: "/#divisions",
    children: [
      { label: "LYCK Events", href: "/brands/events" },
      { label: "LYCK Digital", href: "/brands/digital" },
      { label: "LYCK Media", href: "/brands/media" },
    ],
  },
  { label: "Services", href: "/services" },
  { label: "Events", href: "/events" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];

export const footerQuickLinks: NavigationItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Events", href: "/events" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];
