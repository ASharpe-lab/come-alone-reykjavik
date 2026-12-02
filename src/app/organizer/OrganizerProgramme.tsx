"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState, type ComponentProps } from "react";
import EventDetails from "@/components/organisms/EventCard/EventDetails";
import eventDetailsData from "@/components/organisms/EventCard/eventDetailsData";
import { usePublishedEvents } from "@/components/organisms/EventsSection/usePublishedEvents";
import { useOrganizationProfile } from "@/lib/organizationProfile";
import { deletePublishedEvent, isOrganizerEvent, type PublishedEvent } from "@/lib/publishedEvents";
import { useToday } from "@/lib/useToday";
import { useVisitorEventCounts } from "@/lib/visitorEventPreferences";
import OrganizerEventActions from "./OrganizerEventActions";
import OrganizerMetrics from "./OrganizerMetrics";
import styles from "./OrganizerStudio.module.css";

type EventRow = {
  id: string;
  details: ComponentProps<typeof EventDetails>["event"];
  date: string;
  time?: string;
  attendance: number;
  status: "Upcoming" | "Past" | "Date unavailable";
};

const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

function publishedRow(event: PublishedEvent, organizerName: string, going: number, today: string): EventRow {
  const details = eventDetailsData(event);
  const startDate = new Date(`${event.startDate}T00:00:00Z`);
  const hasDate = !Number.isNaN(startDate.getTime());
  let status: EventRow["status"] = "Date unavailable";
  if (hasDate) status = startDate.toISOString().slice(0, 10) < today ? "Past" : "Upcoming";

  return {
    id: event.id,
    details: {
      ...details,
      id: undefined,
      metadata: [...details.metadata, { label: "Organizer", value: organizerName }, { label: "Going", value: String(going) }],
    },
    date: hasDate ? shortDate.format(startDate) : details.dateLabel,
    time: event.schedule.match(/\b\d{1,2}:\d{2}(?:[–-]\d{1,2}:\d{2})?\b/)?.[0],
    attendance: going,
    status,
  };
}

export default function OrganizerProgramme({ overview }: { overview?: { metricsFontClassName: string } }) {
  const headingId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const [deletingId, setDeletingId] = useState<string>();
  const [feedback, setFeedback] = useState("");
  const { profile, storageKey, signedIn } = useOrganizationProfile();
  const { events, loading } = usePublishedEvents();
  const today = useToday();
  const title = overview ? "Upcoming events" : "My events";
  const published = events.filter((event) => isOrganizerEvent(event, storageKey));
  const counts = useVisitorEventCounts(new Set(published.map((event) => event.id)));
  const rows = published.map((event) => publishedRow(event, profile.name, counts.goingByEvent.get(event.id) ?? 0, today));
  const visibleRows = overview ? rows.filter(({ status }) => status === "Upcoming") : rows;

  async function removeEvent(row: EventRow, card: HTMLDialogElement | null) {
    if (!signedIn || deletingId || !window.confirm(`Delete “${row.details.title}”?`)) return;

    card?.close();
    setDeletingId(row.id);
    setFeedback("");
    try {
      if (!await deletePublishedEvent(row.id, storageKey)) throw new Error("Event is no longer available.");

      setFeedback(`“${row.details.title}” was deleted.`);
      heading.current?.focus({ preventScroll: true });
    } catch {
      setFeedback("This event couldn’t be deleted. Please try again.");
    } finally {
      setDeletingId(undefined);
    }
  }

  function eventActions(row: EventRow) {
    return (
      <OrganizerEventActions
        title={row.details.title}
        disabled={deletingId !== undefined}
        onDelete={(card) => void removeEvent(row, card)}
      />
    );
  }

  return (
    <>
      {overview && (
        <OrganizerMetrics
          fontClassName={overview.metricsFontClassName}
          upcoming={visibleRows.length}
          going={counts.going}
          saved={counts.saved}
          loading={loading}
        />
      )}
      <section className={styles.programme} aria-labelledby={headingId}>
        <p className={styles.eyebrow}>Your program</p>
        <div className={styles.sectionHeader}>
          <h2 id={headingId} ref={heading} tabIndex={-1}>{title}</h2>
          {overview && (
            <Link href="/organizer/events" className={styles.viewAll}>
              View all events
              <Image src="/featured-events/details-arrow.svg" alt="" width={16} height={16} />
            </Link>
          )}
        </div>
        {feedback && <p className={styles.eventFeedback} role="status">{feedback}</p>}
        <div className={styles.tableRegion} role="region" aria-labelledby={headingId} tabIndex={0}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Event</th>
                <th scope="col">Date</th>
                <th scope="col">Attendance</th>
                <th scope="col">Status</th>
                {signedIn && <th scope="col">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((event) => (
                <tr key={event.id}>
                  <th scope="row">
                    <EventDetails
                      triggerClassName={styles.eventName}
                      event={event.details}
                      actions={signedIn ? <div className={styles.eventCardActions}>{eventActions(event)}</div> : undefined}
                    >
                      <Image src={event.details.image} alt="" width={72} height={62} />
                      <span>
                        {event.details.title}
                        <small>{[event.details.category, profile.name].filter(Boolean).join(" · ")}</small>
                      </span>
                    </EventDetails>
                  </th>
                  <td>{event.date}{event.time && <small>{event.time}</small>}</td>
                  <td className={styles.attendance}>{event.attendance}</td>
                  <td>
                    <span className={styles.status} data-upcoming={event.status === "Upcoming"}>{event.status}</span>
                  </td>
                  {signedIn && <td>{eventActions(event)}</td>}
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={signedIn ? 5 : 4}>
                    <p role="status">{loading ? "Loading events…" : overview ? "No upcoming events." : "No events yet."}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
