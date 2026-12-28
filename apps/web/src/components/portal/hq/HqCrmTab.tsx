"use client";

import { useCallback, useEffect, useState } from "react";
import type { HqBranchRow } from "./HqBranchesTab";
import styles from "../portal.module.css";

interface CrmLeadRow {
  id: string;
  contact_name: string;
  contact_phone: string | null;
  pipeline: string;
  stage: string;
  version: number;
  branch_id: string | null;
}

const STAGES = ["new", "contacted", "counseling", "applied", "enrolled", "closed"];

export function HqCrmTab({
  apiBase,
  branches,
}: {
  apiBase: string;
  branches: HqBranchRow[];
}) {
  const [leads, setLeads] = useState<CrmLeadRow[]>([]);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/api/v1/crm/leads`, {
        credentials: "include",
      });
      if (res.ok) {
        const d = await res.json();
        setLeads(d.leads ?? []);
      }
    } catch {
      setMessage("Unable to load CRM leads.");
    }
  }, [apiBase]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStage(lead: CrmLeadRow, stage: string) {
    setMessage("");
    const res = await fetch(`${apiBase}/api/v1/crm/leads/${lead.id}/transitions`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage, expectedVersion: lead.version }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(d.error ?? "Failed to update stage.");
      return;
    }
    setMessage(`Lead moved to ${stage}.`);
    load();
  }

  async function assignBranch(leadId: string, branchId: string) {
    setMessage("");
    const res = await fetch(`${apiBase}/api/v1/crm/leads/${leadId}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ branchId: branchId || null }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(d.error ?? "Failed to reassign branch.");
      return;
    }
    setMessage("Lead assigned to branch.");
    load();
  }

  return (
    <section className={styles.card}>
      <h3>Central CRM &amp; Lead Routing</h3>
      <p className={styles.muted}>
        Every submission from public <code>/inquire</code> lands here and routes
        to the selected center&apos;s Student CRM.
      </p>
      {message && (
        <p className={styles.muted} role="status" style={{ fontWeight: 600 }}>
          {message}
        </p>
      )}
      {leads.length === 0 ? (
        <p className={styles.muted}>No CRM leads recorded yet.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Contact</th>
                <th>Phone</th>
                <th>Pipeline</th>
                <th>Branch</th>
                <th>Stage</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id}>
                  <td>{l.contact_name}</td>
                  <td>{l.contact_phone ?? "—"}</td>
                  <td>
                    <span
                      className={`${styles.badge} ${
                        l.pipeline === "partner" ? styles.badgeSaffron : ""
                      }`}
                    >
                      {l.pipeline}
                    </span>
                  </td>
                  <td>
                    <select
                      aria-label={`Assign branch for ${l.contact_name}`}
                      className={styles.input}
                      style={{ minWidth: 160 }}
                      value={l.branch_id ?? ""}
                      onChange={(e) => assignBranch(l.id, e.target.value)}
                    >
                      <option value="">Unassigned</option>
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      aria-label={`Update stage for ${l.contact_name}`}
                      className={styles.input}
                      style={{ minWidth: 130 }}
                      value={l.stage}
                      onChange={(e) => updateStage(l, e.target.value)}
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
