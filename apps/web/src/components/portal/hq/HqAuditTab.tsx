"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "../portal.module.css";

export interface HqAuditRow {
  id: string;
  actor_email?: string | null;
  action: string;
  target: string | null;
  target_ref?: string | null;
  at_time: string;
}

export function HqAuditTab({
  initialEvents,
  apiBase,
}: {
  initialEvents: HqAuditRow[];
  apiBase: string;
}) {
  const [events, setEvents] = useState<HqAuditRow[]>(initialEvents);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const loadAudit = useCallback(
    async (q: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ limit: "100" });
        if (q.trim()) params.set("q", q.trim());
        const res = await fetch(`${apiBase}/api/v1/hq/audit?${params.toString()}`, {
          credentials: "include",
        });
        if (res.ok) {
          const d = await res.json();
          setEvents(d.events ?? []);
        }
      } finally {
        setLoading(false);
      }
    },
    [apiBase]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAudit(query);
    }, 200);
    return () => clearTimeout(timer);
  }, [query, loadAudit]);

  return (
    <section className={styles.card}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
          flexWrap: "wrap",
          marginBottom: "0.75rem",
        }}
      >
        <h3 style={{ margin: 0 }}>Audit Events</h3>
        <input
          type="search"
          aria-label="Search audit events"
          className={styles.input}
          style={{ maxWidth: 280 }}
          placeholder="Search action, actor email, ref..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <p className={styles.muted}>Loading audit log...</p>
      ) : events.length === 0 ? (
        <p className={styles.muted}>No audit events recorded yet.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Actor</th>
                <th>Action</th>
                <th>Target</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td>{ev.actor_email ?? "System"}</td>
                  <td><code>{ev.action}</code></td>
                  <td>{ev.target_ref ?? (ev.target ? ev.target.slice(0, 8) : "—")}</td>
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
