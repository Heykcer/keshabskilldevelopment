import styles from "../portal.module.css";

export function StudentRecordsTab({
  title,
  emptyText,
  items,
}: {
  title: string;
  emptyText: string;
  items: Array<{ id: string; label: string; meta: string }>;
}) {
  return (
    <section className={styles.card}>
      <h3>{title}</h3>
      {items.length === 0 ? (
        <p className={styles.muted}>{emptyText}</p>
      ) : (
        <div className={styles.stack}>
          {items.map((item) => (
            <div key={item.id} className={styles.kpiCard}>
              <strong>{item.label}</strong>
              <p className={styles.muted}>{item.meta}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
