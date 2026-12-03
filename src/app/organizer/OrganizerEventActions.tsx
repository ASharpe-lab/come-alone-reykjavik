"use client";

import Dropdown from "@/components/Dropdown/Dropdown";
import styles from "./OrganizerStudio.module.css";

export default function OrganizerEventActions({ title, disabled, onDelete }: {
  title: string;
  disabled: boolean;
  onDelete: (card: HTMLDialogElement | null) => void;
}) {
  return (
    <Dropdown
      label={`Actions for ${title}`}
      triggerClassName={styles.eventActionsTrigger}
      triggerContent={<span aria-hidden="true">•••</span>}
      disabled={disabled}
    >
      <button
        className={styles.deleteEvent}
        type="button"
        aria-label={`Delete ${title}`}
        onClick={(event) => onDelete(event.currentTarget.closest("dialog"))}
      >
        Delete
      </button>
    </Dropdown>
  );
}
