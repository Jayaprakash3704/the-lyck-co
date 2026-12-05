"use client";

import { ArrowUpRight, Calendar, Sparkles } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { EventLocationLink } from "@/components/events/EventLocationLink";
import { isSafeBannerHref } from "@/lib/content/popup";
import type { EventPromoPopupData } from "@/types/event";

function canUseNextImage(src: string): boolean {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".supabase.co") &&
      url.pathname.startsWith("/storage/v1/object/public/")
    );
  } catch {
    return false;
  }
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selectors = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
  ].join(", ");

  return Array.from(container.querySelectorAll<HTMLElement>(selectors)).filter(
    (el) => !el.hasAttribute("aria-hidden") && el.offsetParent !== null
  );
}

interface EventPromoPopupDialogProps {
  popup: EventPromoPopupData;
  open: boolean;
  onClose: () => void;
  onCtaClick?: () => void;
  isPreview?: boolean;
  previewLayout?: "auto" | "mobile";
}

export function EventPromoPopupDialog({
  popup,
  open,
  onClose,
  onCtaClick,
  isPreview = false,
  previewLayout = "auto",
}: EventPromoPopupDialogProps) {
  const prefersReducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = getFocusableElements(dialogRef.current);
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  const hasImage = Boolean(popup.imageUrl && isSafeBannerHref(popup.imageUrl));
  const hasCta = Boolean(popup.ctaLabel && popup.ctaUrl && isSafeBannerHref(popup.ctaUrl));
  const isExternalCta = Boolean(popup.ctaUrl && /^https?:\/\//i.test(popup.ctaUrl));
  const isMobilePreview = previewLayout === "mobile";

  const ctaClasses =
    "inline-flex min-h-11 items-center justify-center gap-2 border border-deep-burgundy bg-deep-burgundy px-6 py-3 font-heading text-xs font-semibold uppercase tracking-[0.14em] text-soft-white transition-colors hover:bg-deep-burgundy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-burgundy sm:text-sm";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="lyck-event-popup-backdrop"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-jet-black/75 p-4 backdrop-blur-[2px] sm:p-6"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lyck-event-popup-title"
            aria-describedby="lyck-event-popup-desc"
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 14, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.97 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.26,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`relative w-full overflow-hidden border border-[var(--lyck-border-strong)] bg-warm-champagne-light text-jet-black shadow-2xl ${
              isMobilePreview
                ? "max-w-[375px]"
                : hasImage
                  ? "max-w-3xl"
                  : "max-w-xl"
            } max-h-[90dvh] overflow-y-auto`}
          >
            {isPreview && (
              <div className="border-b border-[var(--lyck-border)] bg-deep-burgundy px-4 py-2 text-xs font-medium text-warm-champagne">
                Admin Preview — Visitors see this once per session by default
              </div>
            )}

            <div
              className={
                hasImage && !isMobilePreview
                  ? "grid md:grid-cols-12"
                  : "flex flex-col"
              }
            >
              {hasImage && popup.imageUrl && (
                <div
                  className={`relative flex items-center justify-center overflow-hidden border-b border-[var(--lyck-border)] bg-warm-champagne p-3 ${
                    isMobilePreview
                      ? "aspect-[4/3] w-full"
                      : "aspect-[4/3] w-full md:col-span-6 md:aspect-auto md:min-h-[340px] md:border-b-0 md:border-r"
                  }`}
                >
                  {canUseNextImage(popup.imageUrl) ? (
                    <Image
                      src={popup.imageUrl}
                      alt={popup.imageAlt}
                      fill
                      unoptimized={popup.imageUrl.startsWith("http")}
                      sizes={isMobilePreview ? "375px" : "(max-width: 768px) 100vw, 420px"}
                      className="object-contain p-2"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={popup.imageUrl}
                      alt={popup.imageAlt}
                      className="max-h-[380px] w-full object-contain"
                    />
                  )}
                </div>
              )}

              <div
                className={`flex flex-col justify-between p-6 sm:p-8 ${
                  hasImage && !isMobilePreview ? "md:col-span-6" : ""
                }`}
              >
                <div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 border border-deep-burgundy/30 bg-warm-champagne px-2.5 py-1 font-heading text-[11px] font-semibold uppercase tracking-[0.18em] text-deep-burgundy">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      <span>Upcoming Event</span>
                    </span>
                  </div>

                  <h2
                    id="lyck-event-popup-title"
                    className="mt-4 font-heading text-2xl font-bold leading-tight text-jet-black sm:text-3xl"
                  >
                    {popup.title}
                  </h2>

                  {popup.title.trim().toLowerCase() !==
                    popup.eventTitle.trim().toLowerCase() && (
                    <p className="mt-1.5 font-heading text-xs font-semibold uppercase tracking-[0.14em] text-deep-burgundy">
                      {popup.eventTitle}
                    </p>
                  )}

                  <div className="mt-4 space-y-2 border-y border-[var(--lyck-border)] py-3.5 text-sm text-ink-muted">
                    <p className="flex items-start gap-2.5">
                      <Calendar
                        className="mt-0.5 h-4 w-4 shrink-0 text-deep-burgundy"
                        aria-hidden="true"
                      />
                      <span>{popup.eventDate}</span>
                    </p>
                    <EventLocationLink
                      location={popup.eventVenue}
                      mapUrl={popup.eventMapUrl}
                      className="gap-2.5"
                    />
                  </div>

                  <p
                    id="lyck-event-popup-desc"
                    className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base"
                  >
                    {popup.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
                  {hasCta &&
                    popup.ctaUrl &&
                    popup.ctaLabel &&
                    (isExternalCta || isPreview ? (
                      <a
                        href={popup.ctaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={onCtaClick}
                        className={ctaClasses}
                      >
                        <span>{popup.ctaLabel}</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        href={popup.ctaUrl}
                        onClick={onCtaClick}
                        className={ctaClasses}
                      >
                        <span>{popup.ctaLabel}</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    ))}

                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={onClose}
                    aria-label="Close promotional popup"
                    className="inline-flex min-h-11 items-center justify-center border border-[var(--lyck-border-strong)] bg-transparent px-5 py-2.5 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-jet-black transition-colors hover:border-deep-burgundy hover:text-deep-burgundy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-burgundy"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
