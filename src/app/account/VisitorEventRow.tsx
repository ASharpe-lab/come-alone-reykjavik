"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import Dropdown from "@/components/Dropdown/Dropdown";
import type { EventCardData } from "@/components/organisms/EventCard/EventCard";
import { EventDetailsDialog, openEventDetails } from "@/components/organisms/EventCard/EventDetails";
import eventDetailsData from "@/components/organisms/EventCard/eventDetailsData";
import { useVisitorEventPreference, type EventPreference } from "@/lib/visitorEventPreferences";
import styles from "./VisitorAccount.module.css";

export default function VisitorEventRow({ event, preference, onRemove }: {
  event: EventCardData;
  preference: EventPreference;
  onRemove: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogId = useId();
  const [error, setError] = useState("");
  const { changeSelection } = useVisitorEventPreference(preference, event.id);
  const list = preference === "saved" ? "Saved" : "Going";

  function removeFromList() {
    try {
      changeSelection(false);
      onRemove();
    } catch {
      setError(`Couldn’t remove this event from ${list}. Try again.`);
    }
  }

  return (
    <li className={styles.eventRow}>
      <p className={styles.date}><span>{event.day}</span>{event.weekday}</p>
      <div className={styles.thumbnail}>
        <Image src={event.image} alt="" fill sizes="(max-width: 640px) 66px, 170px" />
      </div>
      <div className={styles.eventInfo}>
        <p className={styles.category}>{event.category}</p>
        <h3>
          <button
            className={styles.eventTitle}
            type="button"
            aria-haspopup="dialog"
            aria-controls={dialogId}
            onClick={(click) => {
              click.currentTarget.focus({ preventScroll: true });
              openEventDetails(dialog.current);
            }}
          >
            {event.title}
          </button>
        </h3>
        <p><Image src="/visitor-account/clock.svg" alt="" width={15} height={15} /> {event.schedule.split(", ").at(-1)}</p>
        <p><Image src="/visitor-account/location.svg" alt="" width={15} height={15} /> {event.venue}</p>
      </div>
      <div className={styles.eventActions}>
        <Dropdown
          label={`Actions for ${event.title}`}
          triggerClassName={styles.eventAction}
          triggerContent={<span aria-hidden="true">•••</span>}
          menuWidth={168}
          anchored
        >
          <button
            className={styles.eventMenuItem}
            type="button"
            aria-haspopup="dialog"
            aria-controls={dialogId}
            onClick={() => openEventDetails(dialog.current)}
          >
            See details
          </button>
          <button className={styles.eventMenuItem} type="button" onClick={removeFromList}>Remove from {list}</button>
        </Dropdown>
        {error && <p className={styles.eventActionError} role="alert">{error}</p>}
      </div>
      <EventDetailsDialog ref={dialog} id={dialogId} event={eventDetailsData(event)} allowPaidGoing />
    </li>
  );
}
