import { getActiveHomepagePopup } from "@/lib/content";
import { EventPromoPopupClient } from "./EventPromoPopupClient";

export async function HomepageEventPopup() {
  const popup = await getActiveHomepagePopup();
  if (!popup) return null;

  return <EventPromoPopupClient popup={popup} />;
}
