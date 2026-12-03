import type { DemoProfile } from "../VisitorLogin/demoSession";
import styles from "./AccountIdentity.module.css";

export default function AccountIdentity({ profile: { username, email }, compact = false }: {
  profile: DemoProfile;
  compact?: boolean;
}) {
  const initials = username.trim().split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join("").toUpperCase();

  return (
    <span className={compact ? `${styles.identity} ${styles.compact}` : styles.identity}>
      <span className={styles.avatar} aria-hidden="true">{initials}</span>
      <span className={styles.details}>
        {username}
        {email && <small>{email}</small>}
      </span>
    </span>
  );
}
