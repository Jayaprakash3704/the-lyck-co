import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  theme?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  theme = "light",
  align = "left",
  className,
}: SectionHeadingProps) {
  const isDark = theme === "dark";

  return (
    <div
      className={cn(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            "mb-3 font-heading text-xs font-semibold uppercase tracking-[0.2em]",
            isDark ? "text-warm-champagne-muted" : "text-deep-burgundy"
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          "font-heading text-3xl font-semibold leading-[1.12] sm:text-4xl lg:text-[2.75rem]",
          isDark ? "text-soft-white" : "text-jet-black"
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed sm:text-lg",
            isDark ? "text-warm-champagne/85" : "text-ink-muted"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
