import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "champagne" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface BaseProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

type ButtonAsLink = BaseProps & {
  href: string;
  external?: boolean;
};

type ButtonAsButton = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

export type ButtonProps = ButtonAsLink | ButtonAsButton;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-deep-burgundy text-soft-white border border-deep-burgundy hover:bg-deep-burgundy-hover hover:border-deep-burgundy-hover",
  secondary:
    "bg-jet-black text-soft-white border border-jet-black hover:bg-deep-burgundy hover:border-deep-burgundy",
  outline:
    "bg-transparent text-jet-black border border-[var(--lyck-border-strong)] hover:border-deep-burgundy hover:text-deep-burgundy",
  champagne:
    "bg-warm-champagne text-jet-black border border-warm-champagne hover:bg-soft-white hover:border-soft-white",
  ghost:
    "bg-transparent text-deep-burgundy border border-transparent hover:bg-deep-burgundy/5",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 py-2 text-xs tracking-[0.08em]",
  md: "min-h-11 px-6 py-3 text-sm tracking-[0.06em]",
  lg: "min-h-12 px-8 py-3.5 text-sm tracking-[0.06em]",
};

export function Button(props: ButtonProps) {
  const {
    children,
    variant = "primary",
    size = "md",
    className,
    ...rest
  } = props;

  const classes = cn(
    "inline-flex items-center justify-center gap-2.5 font-heading font-medium uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-3 disabled:cursor-not-allowed disabled:opacity-50",
    variantStyles[variant],
    sizeStyles[size],
    className
  );

  if ("href" in props && props.href !== undefined) {
    const { href, external } = props;
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
