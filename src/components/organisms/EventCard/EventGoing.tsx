"use client";

import { useState, type MouseEvent } from "react";
import formStyles from "@/components/Popup/FormPopup.module.css";
import { useGoingLogin } from "@/components/organisms/VisitorLogin/GoingLoginProvider";
import { useVisitorEventPreference } from "@/lib/visitorEventPreferences";
import styles from "./EventCard.module.css";

type EventGoingProps = {
  eventId: string;
  title: string;
  isFree: boolean;
};

export default function EventGoing({ eventId, title, isFree }: EventGoingProps) {
  const requestLogin = useGoingLogin();
  const { selected, signedIn, changeSelection } = useVisitorEventPreference("going", eventId);
  const added = selected && signedIn;
  const [error, setError] = useState("");
  const label = added ? "Going" : "Add to Going";
  const freeLabel = added ? "Going · Free" : "I’m going · Free";

  function update(event: MouseEvent<HTMLButtonElement>) {
    if (!signedIn) {
      if (!requestLogin) {
        setError("Open the visitor login to add this event to Going.");
        return;
      }
      event.currentTarget.closest("dialog")?.close();
      requestLogin({ id: eventId, title });
      return;
    }
    if (added) return;

    try {
      changeSelection(true);
      setError("");
    } catch {
      setError("Unable to update Going in this browser.");
    }
  }

  return (
    <div className={styles.goingAction}>
      <button className={formStyles.submit} type="button" aria-disabled={added || undefined} onClick={update}>
        {isFree ? freeLabel : label}
      </button>
      <p className={styles.goingStatus} role="status">{error || (added ? "Added to Going." : "")}</p>
    </div>
  );
}
