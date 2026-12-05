import Image from "next/image";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/site";

interface BrandLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  logo?: MediaAsset;
  className?: string;
  priority?: boolean;
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "h-7 w-auto",
  md: "h-9 w-auto sm:h-10",
  lg: "h-14 w-auto sm:h-16",
};

export function BrandLogo({
  variant = "dark",
  size = "md",
  showTagline = false,
  logo,
  className,
  priority = false,
}: BrandLogoProps) {
  const defaultSrc = showTagline
    ? "/brand/lyck-logo-full.webp"
    : "/brand/lyck-logo-compact.webp";
  const defaultWidth = showTagline ? 800 : 640;
  const defaultHeight = showTagline ? 486 : 321;

  const fallback = variant === "light" ? siteConfig.logos.light : siteConfig.logos.dark;
  const isCustomRemoteLogo =
    logo?.src &&
    !logo.src.startsWith("/brand/lyck-logo-");

  const resolvedSrc = isCustomRemoteLogo ? logo.src : defaultSrc;
  const resolvedAlt = logo?.alt ?? fallback.alt;
  const resolvedWidth = isCustomRemoteLogo ? (logo.width ?? defaultWidth) : defaultWidth;
  const resolvedHeight = isCustomRemoteLogo ? (logo.height ?? defaultHeight) : defaultHeight;

  const img = (
    <Image
      src={resolvedSrc}
      alt={resolvedAlt}
      width={resolvedWidth}
      height={resolvedHeight}
      unoptimized={resolvedSrc.startsWith("http")}
      sizes="(max-width: 640px) 160px, 220px"
      priority={priority}
      draggable={false}
      className={cn(
        "pointer-events-none select-none object-contain",
        SIZE_CLASSES[size],
        variant === "dark" && className
      )}
    />
  );

  if (variant === "light") {
    return (
      <span
        data-protected-asset="true"
        className={cn(
          "inline-flex select-none items-center justify-center rounded-md bg-warm-champagne px-3 py-1.5",
          className
        )}
      >
        {img}
      </span>
    );
  }

  return (
    <span data-protected-asset="true" className="inline-flex select-none items-center">
      {img}
    </span>
  );
}
