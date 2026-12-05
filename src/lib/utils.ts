export function cn(
  ...inputs: Array<string | undefined | null | false>
): string {
  return inputs.filter(Boolean).join(" ");
}

/**
 * Returns a safe external map URL: prefers an explicit mapUrl when provided,
 * otherwise falls back to a Google Maps search URL for the office address.
 */
export function getMapHref(address?: string, mapUrl?: string): string | null {
  const explicit = mapUrl?.trim();
  if (explicit && /^https?:\/\//i.test(explicit)) {
    return explicit;
  }
  const cleanAddress = address?.trim();
  if (!cleanAddress) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cleanAddress)}`;
}
