import Image from "next/image";
import { getSiteSettings } from "@/lib/content";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "dark" | "light";
  className?: string;
  priority?: boolean;
}

export function BrandLogo({
  variant = "dark",
  className,
  priority = false,
}: BrandLogoProps) {
  const { logos } = getSiteSettings();
  const asset = variant === "light" ? logos.light : logos.dark;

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
