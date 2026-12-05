"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getPopupStorageKey,
  isPopupDataCurrentlyValid,
  markPopupDismissed,
  shouldShowPopupForFrequency,
} from "@/lib/content/popup";
import type { EventPromoPopupData } from "@/types/event";
import { EventPromoPopupDialog } from "./EventPromoPopupDialog";

export function EventPromoPopupClient({
  popup,
}: {
  popup: EventPromoPopupData;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const nowMs = Date.now();
    if (!isPopupDataCurrentlyValid(popup, nowMs)) {
      return;
    }

    const storageKey = getPopupStorageKey(popup);
    if (!shouldShowPopupForFrequency(storageKey, popup.frequency, nowMs)) {
      return;
    }

    const timer = window.setTimeout(() => {
      setOpen(true);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [popup]);

  const handleDismiss = useCallback(() => {
    const storageKey = getPopupStorageKey(popup);
    markPopupDismissed(storageKey, popup.frequency, Date.now());
    setOpen(false);
  }, [popup]);

  return (
    <EventPromoPopupDialog
      popup={popup}
      open={open}
      onClose={handleDismiss}
      onCtaClick={handleDismiss}
    />
  );
}
