import type { ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function AdminCard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-black/10 bg-white shadow-xs",
        className
      )}
    >
      {children}
    </div>
  );
}

export function AdminBadge({
  variant = "neutral",
  className,
  children,
}: {
  variant?: "neutral" | "success" | "warning" | "danger" | "burgundy";
  className?: string;
  children: React.ReactNode;
}) {
  const variants = {
    neutral: "bg-neutral-100 text-neutral-700 border-neutral-200",
    success: "bg-emerald-50 text-emerald-800 border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
    danger: "bg-red-50 text-red-800 border-red-200",
    burgundy: "bg-[#460C27]/10 text-[#460C27] border-[#460C27]/20",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function AdminButton({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md";
}) {
  const variants = {
    primary:
      "bg-[#460C27] text-[#F3F3F4] hover:bg-[#5c1435] disabled:opacity-50",
    secondary:
      "bg-[#F7E6D6] text-black hover:bg-[#ead4bf] disabled:opacity-50",
    outline:
      "border border-black/15 bg-white text-black hover:bg-neutral-50 disabled:opacity-50",
    danger: "bg-red-600 text-white hover:bg-red-700 disabled:opacity-50",
    ghost: "text-neutral-700 hover:bg-neutral-100 disabled:opacity-50",
  };
  const sizes = {
    sm: "h-8 px-3 text-xs",
    md: "h-9 px-4 text-sm",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#460C27] disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

export function AdminLabel({
  htmlFor,
  children,
  className,
}: {
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn("block text-xs font-semibold uppercase tracking-wider text-neutral-700", className)}
    >
      {children}
    </label>
  );
}

export function AdminInput({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "mt-1.5 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder:text-neutral-400 focus:border-[#460C27] focus:outline-none disabled:bg-neutral-100 disabled:text-neutral-500",
        className
      )}
      {...props}
    />
  );
}

export function AdminTextarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "mt-1.5 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder:text-neutral-400 focus:border-[#460C27] focus:outline-none disabled:bg-neutral-100 disabled:text-neutral-500",
        className
      )}
      {...props}
    />
  );
}

export function AdminSelect({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "mt-1.5 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-black focus:border-[#460C27] focus:outline-none disabled:bg-neutral-100 disabled:text-neutral-500",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}
