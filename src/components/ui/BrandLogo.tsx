import Image from "next/image";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/site";

interface BrandLogoProps {
  variant?: "dark" | "light";
  logo?: MediaAsset;
  className?: string;
  priority?: boolean;
}

export function BrandLogo({
  variant = "dark",
  logo,
  className,
  priority = false,
}: BrandLogoProps) {
  const asset =
    logo ?? (variant === "light" ? siteConfig.logos.light : siteConfig.logos.dark);

  return (
    <Image
      src={asset.src}
      alt={asset.alt}
      width={asset.width ?? 168}
      height={asset.height ?? 44}
      priority={priority}
      className={cn("h-8 w-auto object-contain sm:h-9", className)}
    />
  );
}
