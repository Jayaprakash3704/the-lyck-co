"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Edit2,
  Eye,
  Monitor,
  Plus,
  Smartphone,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { EventPromoPopupDialog } from "@/components/sections/EventPromoPopupDialog";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminInput,
  AdminLabel,
  AdminSelect,
  AdminTextarea,
} from "@/components/ui/admin/primitives";
import { deleteBannerAction, saveBannerAction } from "@/lib/actions/admin/content";
import {
  formatEventDateIST,
  getPopupHiddenReason,
  isEventActiveForPopup,
  resolveActiveEventPopup,
  resolveEventPopupFromPair,
} from "@/lib/content/popup";
import type {
  BannerRow,
  EventRow,
  MediaRow,
  PopupFrequencyDb,
} from "@/types/database.types";
import type { EventPromoPopupData } from "@/types/event";

function toLocalDateTimeInput(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

interface PopupFormState {
  id?: string;
  event_id: string;
  title: string;
  description: string;
  image_url: string;
  cta_label: string;
  cta_url: string;
  starts_at: string;
  ends_at: string;
  display_order: number;
  display_frequency: PopupFrequencyDb;
  is_active: boolean;
}

const FREQUENCY_LABELS: Record<PopupFrequencyDb, string> = {
  once_per_session: "Once per browser session (Default)",
  once_per_day: "Once every 24 hours",
  every_visit: "Every homepage visit",
};

export function EventPopupManager({
  initialPopups,
  events,
  mediaItems,
  supabaseUrl,
}: {
  initialPopups: BannerRow[];
  events: EventRow[];
  mediaItems: MediaRow[];
  supabaseUrl: string;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<PopupFormState | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState<EventPromoPopupData | null>(null);
  const [previewLayout, setPreviewLayout] = useState<"auto" | "mobile">("auto");

  const eventsById = useMemo(
    () => new Map(events.map((ev) => [ev.id, ev])),
    [events]
  );

  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => {
      const aActive = isEventActiveForPopup(a) ? 0 : 1;
      const bActive = isEventActiveForPopup(b) ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;
      return new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime();
    });
  }, [events]);

  const activeUpcomingEvents = useMemo(
    () => sortedEvents.filter((ev) => isEventActiveForPopup(ev)),
    [sortedEvents]
  );

  const currentLivePopup = useMemo(
    () => resolveActiveEventPopup(initialPopups, events),
    [initialPopups, events]
  );

  function buildNewFormState(): PopupFormState {
    const defaultEvent = activeUpcomingEvents[0] ?? sortedEvents[0];
    return {
      event_id: defaultEvent?.id ?? "",
      title: defaultEvent?.title ?? "",
      description: defaultEvent?.short_description ?? "",
      image_url: defaultEvent?.cover_image_url ?? "",
      cta_label: defaultEvent
        ? defaultEvent.registration_url
          ? "Register Now"
          : "View Event"
        : "View Event",
      cta_url: defaultEvent
        ? defaultEvent.registration_url || `/events/${defaultEvent.slug}`
        : "",
      starts_at: "",
      ends_at: "",
      display_order: 0,
      display_frequency: "once_per_session",
      is_active: true,
    };
  }

  function handleSelectEvent(eventId: string, form: PopupFormState) {
    const ev = eventsById.get(eventId);
    if (!ev) {
      setEditing({ ...form, event_id: eventId });
      return;
    }

    const previousEv = form.event_id ? eventsById.get(form.event_id) : undefined;
    const shouldAutofillTitle =
      !form.title.trim() || (previousEv && form.title === previousEv.title);
    const shouldAutofillDesc =
      !form.description.trim() ||
      (previousEv && form.description === previousEv.short_description);
    const shouldAutofillImg =
      !form.image_url.trim() ||
      (previousEv && form.image_url === (previousEv.cover_image_url ?? ""));
    const shouldAutofillCta =
      !form.cta_url.trim() ||
      (previousEv &&
        (form.cta_url === `/events/${previousEv.slug}` ||
          form.cta_url === (previousEv.registration_url ?? "")));

    setEditing({
      ...form,
      event_id: eventId,
      title: shouldAutofillTitle ? ev.title : form.title,
      description: shouldAutofillDesc ? ev.short_description : form.description,
      image_url: shouldAutofillImg ? (ev.cover_image_url ?? "") : form.image_url,
      cta_label: shouldAutofillCta
        ? ev.registration_url
          ? "Register Now"
          : "View Event"
        : form.cta_label,
      cta_url: shouldAutofillCta
        ? ev.registration_url || `/events/${ev.slug}`
        : form.cta_url,
    });
  }

  function syncFromSelectedEvent() {
    if (!editing?.event_id) return;
    const ev = eventsById.get(editing.event_id);
    if (!ev) return;
    setEditing({
      ...editing,
      title: ev.title,
      description: ev.short_description,
      image_url: ev.cover_image_url ?? editing.image_url,
      cta_label: ev.registration_url ? "Register Now" : "View Event",
      cta_url: ev.registration_url || `/events/${ev.slug}`,
    });
    toast.success("Synced popup copy and defaults from selected event");
  }

  function openPreviewFromForm(form: PopupFormState) {
    const ev = form.event_id ? eventsById.get(form.event_id) : undefined;
    if (!ev) {
      toast.error("Select an event first to preview the popup.");
      return;
    }

    const mockBanner: BannerRow = {
      id: form.id ?? "preview-popup",
      title: form.title || ev.title,
      description: form.description || ev.short_description,
      image_url: form.image_url || null,
      cta_label: form.cta_label || null,
      cta_url: form.cta_url || null,
      placement: "homepage_popup",
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
      ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
      display_order: form.display_order,
      is_active: form.is_active,
      event_id: ev.id,
      display_frequency: form.display_frequency,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setPreviewData(resolveEventPopupFromPair(mockBanner, ev));
    setPreviewLayout("auto");
    setPreviewOpen(true);
  }

  function openPreviewFromRow(banner: BannerRow) {
    const ev = banner.event_id ? eventsById.get(banner.event_id) : undefined;
    if (!ev) {
      toast.error("This popup is not linked to an existing event.");
      return;
    }
    setPreviewData(resolveEventPopupFromPair(banner, ev));
    setPreviewLayout("auto");
    setPreviewOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (!editing.event_id) {
      toast.error("Please select an event for the promotional popup.");
      return;
    }

    setSaving(true);
    const res = await saveBannerAction({
      id: editing.id,
      placement: "homepage_popup",
      event_id: editing.event_id,
      title: editing.title,
      description: editing.description || null,
      image_url: editing.image_url || null,
      cta_label: editing.cta_label || null,
      cta_url: editing.cta_url || null,
      starts_at: editing.starts_at ? new Date(editing.starts_at).toISOString() : null,
      ends_at: editing.ends_at ? new Date(editing.ends_at).toISOString() : null,
      display_order: editing.display_order,
      display_frequency: editing.display_frequency,
      is_active: editing.is_active,
    });
    setSaving(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success("Promotional event popup saved");
    setEditing(null);
    router.refresh();
  }

  async function handleQuickToggle(banner: BannerRow) {
    if (!banner.event_id) {
      toast.error("Link an event before enabling this popup.");
      return;
    }
    const res = await saveBannerAction({
      id: banner.id,
      placement: "homepage_popup",
      event_id: banner.event_id,
      title: banner.title,
      description: banner.description,
      image_url: banner.image_url,
      cta_label: banner.cta_label,
      cta_url: banner.cta_url,
      starts_at: banner.starts_at,
      ends_at: banner.ends_at,
      display_order: banner.display_order,
      display_frequency: banner.display_frequency ?? "once_per_session",
      is_active: !banner.is_active,
    });
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(!banner.is_active ? "Popup enabled" : "Popup disabled");
    router.refresh();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this promotional popup configuration?")) return;
    const res = await deleteBannerAction(id);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Promotional popup deleted");
    router.refresh();
  }

  const selectedEvent = editing?.event_id
    ? eventsById.get(editing.event_id)
    : undefined;
  const selectedEventEligible = isEventActiveForPopup(selectedEvent);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-black">
            Homepage Event Promotional Popup
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Show an optional modal popup on the homepage featuring an upcoming published event. Automatically hides when disabled, scheduled outside dates, or when the linked event expires, is cancelled, archived, or unpublished.
          </p>
        </div>

        <AdminButton
          onClick={() => setEditing(buildNewFormState())}
          disabled={events.length === 0}
        >
          <Plus className="h-4 w-4" />
          Configure Event Popup
        </AdminButton>
      </div>

      {/* Live Homepage Status */}
      <AdminCard className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            {currentLivePopup ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            ) : (
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#460C27]" />
            )}
            <div>
              <p className="text-sm font-semibold text-black">
                {currentLivePopup
                  ? `Live on Homepage: ${currentLivePopup.title}`
                  : "No Promotional Popup Currently Active on Homepage"}
              </p>
              <p className="mt-0.5 text-xs text-neutral-600">
                {currentLivePopup
                  ? `Linked to "${currentLivePopup.eventTitle}" (${currentLivePopup.eventDate}) · Frequency: ${FREQUENCY_LABELS[currentLivePopup.frequency]}`
                  : activeUpcomingEvents.length === 0
                    ? "Create and publish an upcoming event in Events first, then enable a popup here."
                    : "Enable an existing popup or click Configure Event Popup to promote an upcoming event."}
              </p>
            </div>
          </div>

          {currentLivePopup && (
            <AdminButton
              size="sm"
              variant="outline"
              onClick={() => {
                setPreviewData(currentLivePopup);
                setPreviewLayout("auto");
                setPreviewOpen(true);
              }}
            >
              <Eye className="h-3.5 w-3.5" />
              Preview Live Popup
            </AdminButton>
          )}
        </div>
      </AdminCard>

      {editing && (
        <AdminCard className="p-6">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
              <h3 className="font-heading text-lg font-semibold text-black">
                {editing.id ? "Edit Event Popup" : "New Event Popup"}
              </h3>
              <div className="flex flex-wrap gap-2">
                {editing.event_id && (
                  <AdminButton
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={syncFromSelectedEvent}
                  >
                    Sync Copy from Event
                  </AdminButton>
                )}
                <AdminButton
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => openPreviewFromForm(editing)}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview Popup
                </AdminButton>
              </div>
            </div>

            {/* Event selector + Enable toggle */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2">
                <AdminLabel>Select Upcoming Event</AdminLabel>
                <AdminSelect
                  required
                  value={editing.event_id}
                  onChange={(e) => handleSelectEvent(e.target.value, editing)}
                >
                  <option value="">-- Choose an event --</option>
                  {sortedEvents.map((ev) => {
                    const eligible = isEventActiveForPopup(ev);
                    return (
                      <option key={ev.id} value={ev.id}>
                        {ev.title} — {formatEventDateIST(ev.starts_at)} (
                        {eligible
                          ? "Published · Upcoming"
                          : `${ev.publication_status} · ${ev.event_status}`}
                        )
                      </option>
                    );
                  })}
                </AdminSelect>
              </div>

              <div>
                <AdminLabel>Popup Frequency</AdminLabel>
                <AdminSelect
                  value={editing.display_frequency}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      display_frequency: e.target.value as PopupFrequencyDb,
                    })
                  }
                >
                  <option value="once_per_session">
                    Once per browser session (Default)
                  </option>
                  <option value="once_per_day">Once every 24 hours</option>
                  <option value="every_visit">Every homepage visit</option>
                </AdminSelect>
              </div>
            </div>

            {selectedEvent && !selectedEventEligible && (
              <div className="flex items-start gap-2.5 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <p className="font-semibold">
                    Selected event is not currently eligible for public display
                  </p>
                  <p className="mt-0.5">
                    Status: <strong>{selectedEvent.publication_status}</strong> /{" "}
                    <strong>{selectedEvent.event_status}</strong>. You can save and preview this popup now, and it will stay automatically hidden on the public homepage until the event is{" "}
                    <strong>Published</strong>, <strong>Upcoming</strong>, and not expired.
                  </p>
                </div>
              </div>
            )}

            {/* Title & Description */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <AdminLabel>Popup Title</AdminLabel>
                <AdminInput
                  required
                  placeholder="e.g. LYCK Design Showcase 2026"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>

              <div>
                <AdminLabel>Priority Order (lower shows first)</AdminLabel>
                <AdminInput
                  type="number"
                  min={0}
                  max={999}
                  value={editing.display_order}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      display_order: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <div>
              <AdminLabel>Short Promotional Description</AdminLabel>
              <AdminTextarea
                rows={2}
                maxLength={500}
                placeholder="Brief invitation or event highlight shown inside the popup..."
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
              />
            </div>

            {/* Promotional Image */}
            <div className="space-y-2">
              <MediaPickerField
                label="Promotional Image / Event Poster (Optional)"
                value={editing.image_url}
                onChange={(nextUrl) => setEditing({ ...editing, image_url: nextUrl })}
                mediaItems={mediaItems}
                supabaseUrl={supabaseUrl}
                altTextHint={editing.title || "Event promotional poster"}
              />
              {selectedEvent?.cover_image_url &&
                editing.image_url !== selectedEvent.cover_image_url && (
                  <AdminButton
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        image_url: selectedEvent.cover_image_url ?? "",
                      })
                    }
                  >
                    Use Selected Event Poster
                  </AdminButton>
                )}
            </div>

            {/* CTA Text & Destination */}
            <div className="space-y-3 rounded-md border border-black/10 bg-neutral-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
                  Call-to-Action Button (Optional)
                </p>
                {selectedEvent && (
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          cta_label: "View Event",
                          cta_url: `/events/${selectedEvent.slug}`,
                        })
                      }
                      className="rounded border border-black/15 bg-white px-2.5 py-1 text-xs font-medium text-[#460C27] hover:bg-[#F7E6D6]/50"
                    >
                      Use View Event
                    </button>
                    {selectedEvent.registration_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            cta_label: "Register Now",
                            cta_url: selectedEvent.registration_url ?? "",
                          })
                        }
                        className="rounded border border-black/15 bg-white px-2.5 py-1 text-xs font-medium text-[#460C27] hover:bg-[#F7E6D6]/50"
                      >
                        Use Register Now
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({ ...editing, cta_label: "", cta_url: "" })
                      }
                      className="rounded border border-black/15 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-100"
                    >
                      Hide CTA Button
                    </button>
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <AdminLabel>CTA Button Text</AdminLabel>
                  <AdminInput
                    placeholder="View Event or Register Now (leave blank to hide)"
                    value={editing.cta_label}
                    onChange={(e) =>
                      setEditing({ ...editing, cta_label: e.target.value })
                    }
                  />
                </div>
                <div>
                  <AdminLabel>CTA Destination URL</AdminLabel>
                  <AdminInput
                    placeholder="/events/event-slug or https://..."
                    value={editing.cta_url}
                    onChange={(e) =>
                      setEditing({ ...editing, cta_url: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            {/* Popup Start & Expiry Dates */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <AdminLabel>Popup Start Date & Time (Optional)</AdminLabel>
                <AdminInput
                  type="datetime-local"
                  value={editing.starts_at}
                  onChange={(e) =>
                    setEditing({ ...editing, starts_at: e.target.value })
                  }
                />
              </div>
              <div>
                <AdminLabel>Popup Expiry Date & Time (Optional)</AdminLabel>
                <AdminInput
                  type="datetime-local"
                  value={editing.ends_at}
                  onChange={(e) =>
                    setEditing({ ...editing, ends_at: e.target.value })
                  }
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm font-medium text-neutral-800">
              <input
                type="checkbox"
                checked={editing.is_active}
                onChange={(e) =>
                  setEditing({ ...editing, is_active: e.target.checked })
                }
              />
              Enable promotional popup on homepage
            </label>

            <div className="flex flex-wrap gap-2 pt-2">
              <AdminButton type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Promotional Popup"}
              </AdminButton>
              <AdminButton
                type="button"
                variant="secondary"
                onClick={() => openPreviewFromForm(editing)}
              >
                <Eye className="h-4 w-4" />
                Preview Before Publishing
              </AdminButton>
              <AdminButton
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
              >
                Cancel
              </AdminButton>
            </div>
          </form>
        </AdminCard>
      )}

      {/* Existing Popups Table */}
      <AdminCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/10 bg-neutral-50 text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Popup & Linked Event</th>
                <th className="px-4 py-3">Schedule</th>
                <th className="px-4 py-3">Frequency</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {initialPopups.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">
                    No promotional event popups configured yet.
                  </td>
                </tr>
              ) : (
                initialPopups.map((popup) => {
                  const linkedEvent = popup.event_id
                    ? eventsById.get(popup.event_id)
                    : undefined;
                  const hiddenReason = getPopupHiddenReason(popup, linkedEvent);
                  const isCurrentlyLive = currentLivePopup?.id === popup.id;

                  return (
                    <tr key={popup.id} className="hover:bg-neutral-50/70">
                      <td className="px-4 py-3">
                        <p className="font-medium text-black">{popup.title}</p>
                        <p className="text-xs text-neutral-500">
                          Event:{" "}
                          {linkedEvent
                            ? `${linkedEvent.title} (${linkedEvent.publication_status} / ${linkedEvent.event_status})`
                            : "Missing or deleted event"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral-600">
                        <p>
                          Start:{" "}
                          {popup.starts_at
                            ? formatEventDateIST(popup.starts_at)
                            : "Immediate"}
                        </p>
                        <p>
                          Expiry:{" "}
                          {popup.ends_at
                            ? formatEventDateIST(popup.ends_at)
                            : "Until event ends"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral-700">
                        {FREQUENCY_LABELS[
                          popup.display_frequency ?? "once_per_session"
                        ]}
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          <AdminBadge
                            variant={
                              isCurrentlyLive
                                ? "success"
                                : popup.is_active
                                  ? "warning"
                                  : "neutral"
                            }
                          >
                            {isCurrentlyLive
                              ? "Live"
                              : popup.is_active
                                ? "Hidden"
                                : "Disabled"}
                          </AdminBadge>
                          {hiddenReason && (
                            <p className="text-[11px] text-neutral-500">
                              {hiddenReason}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1">
                          <AdminButton
                            size="sm"
                            variant="outline"
                            onClick={() => openPreviewFromRow(popup)}
                            title="Preview popup"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Preview
                          </AdminButton>
                          <AdminButton
                            size="sm"
                            variant="outline"
                            onClick={() => handleQuickToggle(popup)}
                          >
                            {popup.is_active ? "Disable" : "Enable"}
                          </AdminButton>
                          <AdminButton
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setEditing({
                                id: popup.id,
                                event_id: popup.event_id ?? "",
                                title: popup.title,
                                description: popup.description ?? "",
                                image_url: popup.image_url ?? "",
                                cta_label: popup.cta_label ?? "",
                                cta_url: popup.cta_url ?? "",
                                starts_at: toLocalDateTimeInput(popup.starts_at),
                                ends_at: toLocalDateTimeInput(popup.ends_at),
                                display_order: popup.display_order,
                                display_frequency:
                                  popup.display_frequency ?? "once_per_session",
                                is_active: popup.is_active,
                              })
                            }
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            Edit
                          </AdminButton>
                          <AdminButton
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(popup.id)}
                            title="Delete popup"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-600" />
                          </AdminButton>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </AdminCard>

      {/* Preview Dialog + Responsive Switcher */}
      {previewOpen && previewData && (
        <>
          <div className="fixed bottom-4 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-black/90 px-3 py-1.5 text-xs text-white shadow-xl">
            <span className="px-1 font-medium text-[#F7E6D6]">Preview Viewport:</span>
            <button
              type="button"
              onClick={() => setPreviewLayout("auto")}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition-colors ${
                previewLayout === "auto"
                  ? "bg-[#460C27] text-white"
                  : "text-neutral-300 hover:text-white"
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              Desktop / Auto
            </button>
            <button
              type="button"
              onClick={() => setPreviewLayout("mobile")}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition-colors ${
                previewLayout === "mobile"
                  ? "bg-[#460C27] text-white"
                  : "text-neutral-300 hover:text-white"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Mobile (375px)
            </button>
          </div>
          <EventPromoPopupDialog
            popup={previewData}
            open={previewOpen}
            onClose={() => setPreviewOpen(false)}
            isPreview
            previewLayout={previewLayout}
          />
        </>
      )}
    </div>
  );
}
