import styles from "./OrganizerStudio.module.css";

export default function OrganizerMetrics({ fontClassName, upcoming, going, saved, loading }: {
  fontClassName: string;
  upcoming: number;
  going: number;
  saved: number;
  loading: boolean;
}) {
  const metrics = [
    { label: "Upcoming events", value: upcoming, note: "Published from today onward" },
    { label: "Total attendees", value: going, note: "Going responses in this browser" },
    { label: "Interested", value: saved, note: "Saves in this browser" },
  ];

  return (
    <dl className={`${styles.metrics} ${fontClassName}`} aria-busy={loading}>
      {metrics.map(({ label, value, note }) => (
        <div className={styles.metric} key={label}>
          <dt>{label}</dt>
          <dd className={styles.metricValue}>{loading ? "—" : value}</dd>
          <dd className={styles.metricNote}>{note}</dd>
        </div>
      ))}
    </dl>
  );
}
