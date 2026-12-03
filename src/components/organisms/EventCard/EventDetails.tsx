"use client";

import Image from "next/image";
import { useId, useRef, type ReactNode, type Ref } from "react";
import Popup from "@/components/Popup/Popup";
import EventGoing from "./EventGoing";
import EventWeather from "./EventWeather";
import styles from "./EventCard.module.css";

type EventDetailsData = {
  id?: string;
  title: string;
  image: string;
  imageAlt?: string;
  dateLabel: string;
  startDate?: string;
  schedule?: string;
  venue?: string;
  category?: string;
  metadata: { label: string; value: string; icon?: string }[];
  tags?: string[];
  price?: string;
  description?: string;
};

type EventDetailsProps = {
  event: EventDetailsData;
  triggerClassName?: string;
  triggerLabel?: string;
  actions?: ReactNode;
  children?: ReactNode;
};

export function openEventDetails(dialog: HTMLDialogElement | null) {
  dialog?.showModal();
  dialog?.querySelector("h2")?.focus({ preventScroll: true });
}

export default function EventDetails({ event, triggerClassName, triggerLabel, actions, children }: EventDetailsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogId = useId();

  return (
    <>
      <button
        className={triggerClassName ? `${styles.detailsTrigger} ${triggerClassName}` : styles.detailsTrigger}
        type="button"
        aria-label={triggerLabel ?? `See details for ${event.title}`}
        aria-haspopup="dialog"
        aria-controls={dialogId}
        onClick={(click) => {
          click.currentTarget.focus({ preventScroll: true });
          openEventDetails(dialogRef.current);
        }}
      >
        {children ?? (
          <>
            See details
            <Image src="/featured-events/details-arrow.svg" alt="" width={16} height={16} />
          </>
        )}
      </button>
      <EventDetailsDialog id={dialogId} ref={dialogRef} event={event} actions={actions} />
    </>
  );
}

export function EventDetailsDialog({ id, event, actions, allowPaidGoing = false, ref }: {
  id: string;
  event: EventDetailsData;
  actions?: ReactNode;
  allowPaidGoing?: boolean;
  ref: Ref<HTMLDialogElement>;
}) {
  const titleId = `${id}-title`;
  const isFree = event.price?.trim().toLowerCase() === "free";

  return (
    <Popup
      className={styles.detailsDialog}
      closeLabel={`Close details for ${event.title}`}
      ref={ref}
      id={id}
      aria-labelledby={titleId}
    >
      <div className={styles.detailsLayout}>
        <div className={styles.detailsPhoto}>
          <Image src={event.image} alt={event.imageAlt ?? ""} fill sizes="(max-width: 640px) 100vw, 400px" />
          {event.category && <p className={styles.detailsCategory}>{event.category}</p>}
        </div>
        <div className={styles.detailsContent}>
          <p className={styles.detailsDate}>{event.dateLabel}</p>
          <h2 className={styles.detailsTitle} id={titleId} tabIndex={-1}>{event.title}</h2>
          <dl className={styles.detailsMetadata}>
            {event.metadata.map(({ label, value, icon }) => (
              <div key={label}>
                <dt>
                  {icon && <Image src={icon} alt="" width={20} height={20} />}
                  {label}
                </dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {event.description && <p className={styles.detailsDescription}>{event.description}</p>}
          {event.schedule && <EventWeather date={event.startDate} schedule={event.schedule} venue={event.venue} />}
          {event.tags && event.tags.length > 0 && (
            <ul className={styles.tags} aria-label="Event tags">
              {event.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          )}
          {event.price && (!isFree || !event.id) && <p className={styles.detailsPrice}><span>Entry</span> {event.price}</p>}
          {event.id && (isFree || allowPaidGoing) && (
            <EventGoing eventId={event.id} title={event.title} isFree={isFree} />
          )}
          {actions}
        </div>
      </div>
    </Popup>
  );
}
