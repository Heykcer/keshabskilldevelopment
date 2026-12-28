"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "../portal.module.css";

interface EmployeeRow {
  id: string;
  email: string;
  role: string;
  branch_id: string | null;
  membership_status: string;
  valid_until: string | null;
}

export function HqWorkforceTab({ apiBase }: { apiBase: string }) {
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("hq_academics");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/api/v1/workforce/employees`, {
        credentials: "include",
      });
      if (res.ok) {
        const d = await res.json();
        setEmployees(d.employees ?? []);
      }
    } catch {
      setMessage("Unable to load employee directory.");
    }
  }, [apiBase]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const res = await fetch(`${apiBase}/api/v1/workforce/employees`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        role,
        ...(password.trim() ? { password: password.trim() } : {}),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(data.error ?? "Failed to assign employee.");
      return;
    }
    setEmail("");
    setPassword("");
    setMessage("Employee assignment created and audited.");
    load();
  }

  async function handleSuspend(id: string) {
    setMessage("");
    const res = await fetch(`${apiBase}/api/v1/workforce/employees/${id}/suspend`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Revoked via HQ Workforce tab" }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(data.error ?? "Failed to suspend employee.");
      return;
    }
    setMessage("Active memberships revoked immediately.");
    load();
  }

  return (
    <div className={styles.stack}>
      <section className={styles.card}>
        <h3>Assign Scoped Staff</h3>
        <form
          onSubmit={handleCreate}
          style={{ display: "grid", gap: "0.75rem", maxWidth: "460px" }}
        >
          <div style={{ display: "grid", gap: "0.35rem" }}>
            <label htmlFor="wf-staff-email" className={styles.muted} style={{ fontWeight: 600 }}>
              Staff Email
            </label>
            <input
              id="wf-staff-email"
              name="email"
              type="email"
              required
              placeholder="staff@ksdf.org"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div style={{ display: "grid", gap: "0.35rem" }}>
            <label htmlFor="wf-staff-password" className={styles.muted} style={{ fontWeight: 600 }}>
              Initial / Reset Password (8+ chars, optional for existing users)
            </label>
            <input
              id="wf-staff-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              placeholder="Set password for new user or reset"
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div style={{ display: "grid", gap: "0.35rem" }}>
            <label htmlFor="wf-staff-role" className={styles.muted} style={{ fontWeight: 600 }}>
              Assigned Role
            </label>
            <select
              id="wf-staff-role"
              name="role"
              className={styles.input}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="hq_academics">HQ Academics</option>
              <option value="hq_exams">HQ Exams</option>
              <option value="hq_credentials">HQ Credentials</option>
              <option value="hq_operations">HQ Operations</option>
              <option value="hq_hr">HQ HR</option>
              <option value="hq_auditor">HQ Auditor</option>
            </select>
          </div>
          <button type="submit" className={styles.btnPrimary}>
            Assign Role
          </button>
        </form>
        {message && (
          <p className={styles.muted} style={{ marginTop: "0.75rem" }} role="status">
            {message}
          </p>
        )}
      </section>

      <section className={styles.card}>
        <h3>Directory &amp; Active Grants</h3>
        {employees.length === 0 ? (
          <p className={styles.muted}>No employee memberships found.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={`${emp.id}-${emp.role}-${emp.branch_id ?? "hq"}`}>
                    <td>{emp.email}</td>
                    <td><code>{emp.role}</code></td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          emp.membership_status !== "active" ? styles.badgeSaffron : ""
                        }`}
                      >
                        {emp.membership_status}
                      </span>
                    </td>
                    <td>
                      {emp.membership_status === "active" && (
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          onClick={() => handleSuspend(emp.id)}
                        >
                          Revoke
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

