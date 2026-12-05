"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";
import type { Brand } from "@/types/brand";
import type { MediaAsset, NavigationItem } from "@/types/site";

interface HeaderProps {
  navigation: NavigationItem[];
  divisions: Brand[];
  logo?: MediaAsset;
}

export function Header({ navigation, divisions, logo }: HeaderProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [menuState, setMenuState] = useState<{
    path: string;
    mobile: boolean;
    divisions: boolean;
  }>({
    path: pathname,
    mobile: false,
    divisions: false,
  });
  const [mobileDivisionsOpen, setMobileDivisionsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const mobileOpen = menuState.path === pathname && menuState.mobile;
  const divisionsOpen = menuState.path === pathname && menuState.divisions;

  const setMobileOpen = (value: boolean | ((prev: boolean) => boolean)) => {
    setMenuState((prev) => {
      const current = prev.path === pathname && prev.mobile;
      const next = typeof value === "function" ? value(current) : value;
      return { path: pathname, mobile: next, divisions: false };
    });
  };

  const setDivisionsOpen = (value: boolean | ((prev: boolean) => boolean)) => {
    setMenuState((prev) => {
      const current = prev.path === pathname && prev.divisions;
      const next = typeof value === "function" ? value(current) : value;
      return { path: pathname, mobile: prev.path === pathname ? prev.mobile : false, divisions: next };
    });
  };

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuState((prev) => ({ ...prev, mobile: false, divisions: false }));
      }
    }

    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuState((prev) => ({ ...prev, divisions: false }));
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--lyck-border)] bg-warm-champagne/95 backdrop-blur-sm">
      <Container>
        <div className="flex h-20 items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center py-1 transition-opacity hover:opacity-85"
            aria-label="The LYCK Co. Home"
          >
            <BrandLogo variant="dark" logo={logo} priority />
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 lg:flex xl:gap-2"
          >
            {navigation.map((item) => {
              if (item.label === "Our Divisions") {
                const divisionActive = pathname.startsWith("/brands/");
                return (
                  <div
                    key={item.label}
                    ref={dropdownRef}
                    className="relative"
                    onMouseEnter={() => setDivisionsOpen(true)}
                    onMouseLeave={() => setDivisionsOpen(false)}
                  >
                    <button
                      type="button"
                      aria-expanded={divisionsOpen}
                      aria-haspopup="menu"
                      onClick={() => setDivisionsOpen((prev) => !prev)}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-1.5 px-3 py-2 text-sm font-medium tracking-wide transition-colors",
                        divisionActive
                          ? "text-deep-burgundy underline decoration-deep-burgundy decoration-2 underline-offset-8"
                          : "text-jet-black hover:text-deep-burgundy"
                      )}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform duration-200",
                          divisionsOpen && "rotate-180"
                        )}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence>
                      {divisionsOpen && (
                        <motion.div
                          role="menu"
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, y: 6 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={
                            prefersReducedMotion
                              ? undefined
                              : { opacity: 0, y: 4 }
                          }
                          transition={{ duration: 0.16 }}
                          className="absolute left-0 top-full w-64 border border-[var(--lyck-border-strong)] bg-warm-champagne-light p-2 shadow-lg"
                        >
                          {divisions.map((division) => {
                            const href = `/brands/${division.slug}`;
                            const active = isActive(href);
                            return (
                              <Link
                                key={division.id}
                                href={href}
                                role="menuitem"
                                className={cn(
                                  "flex items-center justify-between px-3 py-2.5 text-sm transition-colors",
                                  active
                                    ? "bg-deep-burgundy text-soft-white"
                                    : "text-jet-black hover:bg-warm-champagne"
                                )}
                              >
                                <span className="font-heading font-medium">
                                  {division.name}
                                </span>
                                <span
                                  className={cn(
                                    "text-[11px] uppercase tracking-wider",
                                    active
                                      ? "text-warm-champagne"
                                      : "text-deep-burgundy"
                                  )}
                                >
                                  {division.statusLabel}
                                </span>
                              </Link>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center px-3 py-2 text-sm font-medium tracking-wide transition-colors",
                    active
                      ? "text-deep-burgundy underline decoration-deep-burgundy decoration-2 underline-offset-8"
                      : "text-jet-black hover:text-deep-burgundy"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <Button
              href="/contact"
              variant="primary"
              size="sm"
              className="hidden sm:inline-flex"
            >
              Let&apos;s Talk
            </Button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-11 w-11 items-center justify-center border border-[var(--lyck-border-strong)] text-jet-black transition-colors hover:border-deep-burgundy hover:text-deep-burgundy lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </Container>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation"
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[var(--lyck-border)] bg-warm-champagne-light lg:hidden"
          >
            <Container className="py-6">
              <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
                {navigation.map((item) => {
                  if (item.label === "Our Divisions") {
                    return (
                      <div
                        key={item.label}
                        className="border-b border-[var(--lyck-border)] py-1"
                      >
                        <button
                          type="button"
                          aria-expanded={mobileDivisionsOpen}
                          onClick={() =>
                            setMobileDivisionsOpen((prev) => !prev)
                          }
                          className="flex min-h-11 w-full items-center justify-between py-2 text-left font-heading text-base font-medium text-jet-black"
                        >
                          <span>{item.label}</span>
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 transition-transform duration-200",
                              mobileDivisionsOpen && "rotate-180"
                            )}
                            aria-hidden="true"
                          />
                        </button>
                        {mobileDivisionsOpen && (
                          <div className="mb-2 ml-3 flex flex-col gap-1 border-l border-deep-burgundy/30 pl-4">
                            {divisions.map((division) => {
                              const href = `/brands/${division.slug}`;
                              const active = isActive(href);
                              return (
                                <Link
                                  key={division.id}
                                  href={href}
                                  className={cn(
                                    "flex min-h-10 items-center justify-between py-2 text-sm",
                                    active
                                      ? "font-semibold text-deep-burgundy"
                                      : "text-ink-muted hover:text-deep-burgundy"
                                  )}
                                >
                                  <span>{division.name}</span>
                                  <span className="text-[11px] uppercase tracking-wider text-deep-burgundy">
                                    {division.statusLabel}
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center border-b border-[var(--lyck-border)] py-2 font-heading text-base font-medium",
                        active ? "text-deep-burgundy" : "text-jet-black"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}

                <div className="pt-4">
                  <Button href="/contact" variant="primary" className="w-full">
                    Let&apos;s Talk
                  </Button>
                </div>
              </nav>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
