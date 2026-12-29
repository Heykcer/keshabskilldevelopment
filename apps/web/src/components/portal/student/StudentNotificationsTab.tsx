"use client";

import { useState } from "react";
import styles from "../portal.module.css";

export interface NotificationRow {
  id: string;
  category: string;
  title: string;
  body: string;
  link_tab: string | null;
  created_at: string;
  is_read: boolean;
  read_at: string | null;
  course_title?: string | null;
  branch_name?: string | null;
}

function formatDateTime(d: string): string {
  const parsed = new Date(d);
  if (Number.isNaN(parsed.getTime())) return d;
  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function StudentNotificationsTab({
  notifications,
  unreadCount,
  apiBase,
  error,
  onRefresh,
  onNavigate,
}: {
  notifications: NotificationRow[];
  unreadCount: number;
  apiBase: string;
  error: string | null;
  onRefresh: () => Promise<void>;
  onNavigate: (tab: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const visible =
    filter === "all"
      ? notifications
      : filter === "unread"
        ? notifications.filter((n) => !n.is_read)
        : notifications.filter((n) => n.is_read);

  async function markRead(id: string) {
    setActionError(null);
    setMarkingId(id);
    try {
      const res = await fetch(
        `${apiBase}/api/v1/student/me/notifications/${id}/read`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setActionError(d.error ?? "Unable to mark notification as read.");
        return;
      }
      await onRefresh();
    } catch {
      setActionError("Network error while updating notification.");
    } finally {
      setMarkingId(null);
    }
  }

  return (
    <section className={styles.card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        <h3 style={{ margin: 0 }}>
          Notifications{" "}
          {unreadCount > 0 ? (
            <span className={`${styles.badge} ${styles.badgeSaffron}`} style={{ marginLeft: "0.35rem" }}>
              {unreadCount} unread
            </span>
          ) : null}
        </h3>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {(["all", "unread", "read"] as const).map((f) => (
            <button
              key={f}
              type="button"
              className={filter === f ? styles.btnPrimary : styles.btnSecondary}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {actionError && (
        <p role="alert" style={{ color: "#93000a", fontSize: "14px" }}>
          {actionError}
        </p>
      )}

      {error ? (
        <div role="alert">
          <p className={styles.muted}>{error}</p>
          <button type="button" className={styles.btnSecondary} onClick={onRefresh}>
            Retry
          </button>
        </div>
      ) : visible.length === 0 ? (
        <p className={styles.muted}>No notifications in this view.</p>
      ) : (
        <div className={styles.stack}>
          {visible.map((n) => (
            <article key={n.id} className={styles.kpiCard}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <strong>{n.title}</strong>
                <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                  <span className={styles.badge}>{n.category}</span>
                  <span className={`${styles.badge} ${n.is_read ? "" : styles.badgeSaffron}`}>
                    {n.is_read ? "Read" : "Unread"}
                  </span>
                </div>
              </div>
              <p className={styles.muted} style={{ margin: "0.4rem 0 0" }}>
                {n.body}
              </p>
              <p className={styles.muted} style={{ margin: "0.3rem 0 0", fontSize: "12.5px" }}>
                {formatDateTime(n.created_at)}
                {n.course_title ? ` · ${n.course_title}` : ""}
                {n.branch_name ? ` · ${n.branch_name}` : ""}
              </p>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.75rem" }}>
                {!n.is_read && (
                  <button
                    type="button"
                    className={styles.btnSecondary}
                    disabled={markingId === n.id}
                    onClick={() => markRead(n.id)}
                  >
                    {markingId === n.id ? "Updating..." : "Mark as Read"}
                  </button>
                )}
                {n.link_tab && (
                  <button
                    type="button"
                    className={styles.btnPrimary}
                    onClick={() => {
                      if (!n.is_read) void markRead(n.id);
                      onNavigate(n.link_tab as string);
                    }}
                  >
                    Open Module
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
