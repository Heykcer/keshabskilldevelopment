"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "../portal.module.css";

interface TicketMessage {
  id: string;
  sender_role: string;
  body: string;
  created_at: string;
}

interface SupportTicketRow {
  id: string;
  reference_no: string | null;
  category: string;
  routing: string;
  subject: string;
  body: string;
  status: string;
  resolution_notes: string | null;
  resolved_at: string | null;
  created_at: string;
  messages: TicketMessage[];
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

export function StudentSupportTab({
  apiBase,
  initialSubject,
  initialCategory,
}: {
  apiBase: string;
  initialSubject?: string;
  initialCategory?: string;
}) {
  const [routing, setRouting] = useState<"hq_only" | "branch">("hq_only");
  const [category, setCategory] = useState(initialCategory || "general");
  const [subject, setSubject] = useState(initialSubject || "");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [tickets, setTickets] = useState<SupportTicketRow[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [ticketsError, setTicketsError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyingId, setReplyingId] = useState<string | null>(null);

  useEffect(() => {
    if (initialSubject) setSubject(initialSubject);
    if (initialCategory) setCategory(initialCategory);
  }, [initialSubject, initialCategory]);

  const loadTickets = useCallback(async () => {
    setLoadingTickets(true);
    setTicketsError(null);
    try {
      const res = await fetch(`${apiBase}/api/v1/support/tickets`, {
        credentials: "include",
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setTicketsError(d.error ?? "Unable to load ticket history.");
        return;
      }
      const data = await res.json();
      setTickets(data.tickets ?? []);
    } catch {
      setTicketsError("Network error while loading ticket history.");
    } finally {
      setLoadingTickets(false);
    }
  }, [apiBase]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  async function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await fetch(`${apiBase}/api/v1/support/tickets`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ routing, category, subject, body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ kind: "err", text: data.error ?? "Unable to submit ticket." });
        return;
      }
      setSubject("");
      setBody("");
      setCategory("general");
      setStatus({
        kind: "ok",
        text: `Ticket submitted (Ref: ${data.ticket?.reference_no ?? "Created"}). ${
          routing === "hq_only"
            ? "Sent privately to Head Office."
            : "Sent to your training center."
        }`,
      });
      await loadTickets();
    } catch {
      setStatus({ kind: "err", text: "Network error while submitting ticket. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  async function submitReply(ticketId: string) {
    const draft = (replyDrafts[ticketId] ?? "").trim();
    if (draft.length < 2) return;
    setReplyingId(ticketId);
    try {
      const res = await fetch(`${apiBase}/api/v1/support/tickets/${ticketId}/messages`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: draft }),
      });
      if (res.ok) {
        setReplyDrafts((prev) => ({ ...prev, [ticketId]: "" }));
        await loadTickets();
      }
    } finally {
      setReplyingId(null);
    }
  }

  return (
    <div className={styles.stack}>
      <section className={styles.card}>
        <h3>Help &amp; Confidential Support</h3>
        <p className={styles.muted}>
          Complaints routed directly to Head Office stay private outside branch
          search and branch attachment access.
        </p>
        <form
          onSubmit={submitTicket}
          style={{ display: "grid", gap: "0.75rem", maxWidth: "540px" }}
        >
          <label htmlFor="support-routing" style={{ fontWeight: 600 }}>
            Send to
          </label>
          <select
            id="support-routing"
            className={styles.input}
            value={routing}
            onChange={(e) => setRouting(e.target.value as "hq_only" | "branch")}
          >
            <option value="hq_only">Direct to Head Office (Private)</option>
            <option value="branch">My Training Center</option>
          </select>

          <label htmlFor="support-category" style={{ fontWeight: 600 }}>
            Category
          </label>
          <select
            id="support-category"
            className={styles.input}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="general">General Enquiry</option>
            <option value="profile">Profile Correction</option>
            <option value="application">Application</option>
            <option value="schedule">Class Schedule</option>
            <option value="attendance">Attendance Discrepancy</option>
            <option value="exam">Exam Scheduling</option>
            <option value="result">Result Discrepancy / Review</option>
            <option value="certificate">Certificate Issue</option>
          </select>

          <label htmlFor="support-subject" style={{ fontWeight: 600 }}>
            Subject
          </label>
          <input
            id="support-subject"
            required
            minLength={3}
            maxLength={200}
            className={styles.input}
            placeholder="Brief summary of your issue"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />

          <label htmlFor="support-body" style={{ fontWeight: 600 }}>
            Description
          </label>
          <textarea
            id="support-body"
            required
            minLength={5}
            maxLength={3000}
            rows={4}
            className={styles.input}
            placeholder="Describe your issue in detail..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <button type="submit" className={styles.btnPrimary} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Ticket"}
          </button>
        </form>
        {status && (
          <p
            role={status.kind === "err" ? "alert" : "status"}
            style={{
              marginTop: "0.75rem",
              padding: "10px 14px",
              borderRadius: "8px",
              background: status.kind === "err" ? "#ffdad6" : "#cbffb8",
              color: status.kind === "err" ? "#93000a" : "#012200",
              fontSize: "14px",
            }}
          >
            {status.text}
          </p>
        )}
      </section>

      <section className={styles.card}>
        <h3>My Support Tickets</h3>
        {loadingTickets ? (
          <p className={styles.muted}>Loading ticket history...</p>
        ) : ticketsError ? (
          <div role="alert">
            <p className={styles.muted}>{ticketsError}</p>
            <button type="button" className={styles.btnSecondary} onClick={loadTickets}>
              Retry
            </button>
          </div>
        ) : tickets.length === 0 ? (
          <p className={styles.muted}>No support tickets submitted yet.</p>
        ) : (
          <div className={styles.stack}>
            {tickets.map((t) => (
              <article key={t.id} className={styles.kpiCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                  <div>
                    <code style={{ fontFamily: "Source Code Pro, monospace", fontSize: "12px", color: "#964900", marginRight: "0.5rem" }}>
                      {t.reference_no ?? t.id.slice(0, 8).toUpperCase()}
                    </code>
                    <strong>{t.subject}</strong>
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                    <span className={styles.badge}>{t.category}</span>
                    <span className={`${styles.badge} ${t.status === "open" ? styles.badgeSaffron : ""}`}>
                      {t.status}
                    </span>
                  </div>
                </div>
                <p className={styles.muted} style={{ margin: "0.35rem 0 0", fontSize: "13px" }}>
                  Submitted: {formatDateTime(t.created_at)} · Routed to:{" "}
                  {t.routing === "hq_only" ? "Head Office (Private)" : "Training Center"}
                </p>
                <p className={styles.muted} style={{ margin: "0.4rem 0 0" }}>
                  {t.body}
                </p>
                {t.resolution_notes && (
                  <p style={{ margin: "0.4rem 0 0", padding: "8px 12px", borderRadius: "8px", background: "#cbffb8", color: "#012200", fontSize: "13.5px" }}>
                    <strong>Resolution:</strong> {t.resolution_notes}
                  </p>
                )}

                <div style={{ marginTop: "0.75rem" }}>
                  <button
                    type="button"
                    className={styles.btnSecondary}
                    onClick={() => setExpandedId(expandedId === t.id ? null : t.id)}
                  >
                    {expandedId === t.id
                      ? "Hide Conversation"
                      : `View Conversation (${t.messages?.length ?? 0})`}
                  </button>
                </div>

                {expandedId === t.id && (
                  <div style={{ marginTop: "0.75rem", paddingTop: "0.75rem", borderTop: "1px solid rgba(197,198,208,0.6)", display: "grid", gap: "0.6rem" }}>
                    {(t.messages ?? []).map((m) => (
                      <div key={m.id} style={{ padding: "8px 12px", borderRadius: "8px", background: m.sender_role === "student" ? "#fbf2e7" : "#eef2ff" }}>
                        <strong style={{ fontSize: "12px", textTransform: "uppercase", color: "#0b1f4d" }}>
                          {m.sender_role} · {formatDateTime(m.created_at)}
                        </strong>
                        <p style={{ margin: "0.2rem 0 0", fontSize: "14px" }}>{m.body}</p>
                      </div>
                    ))}
                    {t.status !== "closed" && (
                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.25rem" }}>
                        <input
                          type="text"
                          aria-label="Reply message"
                          className={styles.input}
                          style={{ flex: 1, minWidth: "200px" }}
                          placeholder="Add a follow-up message..."
                          value={replyDrafts[t.id] ?? ""}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))
                          }
                        />
                        <button
                          type="button"
                          className={styles.btnPrimary}
                          disabled={replyingId === t.id || (replyDrafts[t.id] ?? "").trim().length < 2}
                          onClick={() => submitReply(t.id)}
                        >
                          {replyingId === t.id ? "Sending..." : "Reply"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
