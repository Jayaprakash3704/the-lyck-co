"use client";

import { useEffect } from "react";

const PROTECTED_SELECTOR = "img, picture, svg, [data-protected-asset='true']";
const EDITABLE_SELECTOR = "input, textarea, select, [contenteditable='true']";

function isProtectedTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest(EDITABLE_SELECTOR)) return false;
  return Boolean(target.closest(PROTECTED_SELECTOR));
}

/**
 * Prevents right-click saving, dragging, and mobile long-press extraction of logos,
 * posters, banners, and SVG icons on public pages without blocking forms or admin views.
 */
export function AssetProtection() {
  useEffect(() => {
    function handleContextMenu(event: MouseEvent) {
      if (isProtectedTarget(event.target)) {
        event.preventDefault();
      }
    }

    function handleDragStart(event: DragEvent) {
      if (isProtectedTarget(event.target)) {
        event.preventDefault();
      }
    }

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("dragstart", handleDragStart);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("dragstart", handleDragStart);
    };
  }, []);

  return null;
}
