import styles from "../portal.module.css";

export interface HqAuditRow {
  id: string;
  actor: string | null;
  action: string;
  target: string;
  at_time: string;
}

export function HqAuditTab({ events }: { events: HqAuditRow[] }) {
  return (
    <section className={styles.card}>
      <h3>Audit Events</h3>
      {events.length === 0 ? (
        <p className={styles.muted}>No audit events recorded yet.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Action</th>
                <th>Target</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td><code>{ev.action}</code></td>
                  <td>{ev.target.slice(0, 8)}</td>
                  <td>{new Date(ev.at_time).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
