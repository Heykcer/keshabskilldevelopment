"use client";

import { useCallback, useEffect, useState } from "react";
import type { HqBranchRow } from "./HqBranchesTab";
import styles from "../portal.module.css";

interface EmployeeRow {
  id: string;
  email: string;
  role: string;
  branch_id: string | null;
  membership_status: string;
  valid_until: string | null;
}

const BRANCH_SCOPED_ROLES = new Set([
  "branch_admin",
  "branch_manager",
  "counselor",
  "coordinator",
  "teacher",
  "instructor",
]);

export function HqWorkforceTab({
  apiBase,
  branches,
}: {
  apiBase: string;
  branches: HqBranchRow[];
}) {
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [filterText, setFilterText] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("hq_academics");
  const [branchId, setBranchId] = useState("");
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

  const isBranchRole = BRANCH_SCOPED_ROLES.has(role);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    if (isBranchRole && !branchId) {
      setMessage("Select a branch for branch-scoped staff roles.");
      return;
    }

    const res = await fetch(`${apiBase}/api/v1/workforce/employees`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        role,
        branchId: isBranchRole ? branchId : null,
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

  async function handleSuspend(id: string, empEmail: string) {
    if (!window.confirm(`Revoke access for ${empEmail}?`)) return;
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
    setMessage("Active membership revoked immediately.");
    load();
  }

  const branchNameById = new Map(branches.map((b) => [b.id, `${b.code} · ${b.name}`]));
  const filtered = employees.filter((emp) => {
    const q = filterText.trim().toLowerCase();
    if (!q) return true;
    return emp.email.toLowerCase().includes(q) || emp.role.toLowerCase().includes(q);
  });

  return (
    <div className={styles.stack}>
      <section className={styles.card}>
        <h3>Assign Scoped Staff</h3>
        <form
          onSubmit={handleCreate}
          style={{ display: "grid", gap: "0.75rem", maxWidth: "480px" }}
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
              <optgroup label="Head Office Roles">
                <option value="hq_admin">HQ Admin</option>
                <option value="hq_academics">HQ Academics</option>
                <option value="hq_exams">HQ Exams</option>
                <option value="hq_credentials">HQ Credentials</option>
                <option value="hq_operations">HQ Operations</option>
                <option value="hq_cms">HQ CMS Editor</option>
                <option value="hq_workforce">HQ Workforce</option>
                <option value="hq_auditor">HQ Auditor</option>
              </optgroup>
              <optgroup label="Branch Roles">
                <option value="branch_admin">Branch Admin</option>
                <option value="branch_manager">Branch Manager</option>
                <option value="counselor">Counselor</option>
                <option value="coordinator">Coordinator</option>
                <option value="teacher">Teacher</option>
                <option value="instructor">Instructor</option>
              </optgroup>
            </select>
          </div>
          {isBranchRole && (
            <div style={{ display: "grid", gap: "0.35rem" }}>
              <label htmlFor="wf-staff-branch" className={styles.muted} style={{ fontWeight: 600 }}>
                Assigned Branch
              </label>
              <select
                id="wf-staff-branch"
                className={styles.input}
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                required
              >
                <option value="">Select branch...</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.code} — {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <button type="submit" className={styles.btnPrimary}>
            Assign Role
          </button>
        </form>
        {message && (
          <p className={styles.muted} style={{ marginTop: "0.75rem", fontWeight: 600 }} role="status">
            {message}
          </p>
        )}
      </section>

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
          <h3 style={{ margin: 0 }}>Directory &amp; Active Grants</h3>
          <input
            type="search"
            aria-label="Filter staff"
            className={styles.input}
            style={{ maxWidth: 240 }}
            placeholder="Filter email or role..."
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
          />
        </div>
        {filtered.length === 0 ? (
          <p className={styles.muted}>No employee memberships found.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Scope</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((emp) => (
                  <tr key={`${emp.id}-${emp.role}-${emp.branch_id ?? "hq"}`}>
                    <td>{emp.email}</td>
                    <td><code>{emp.role}</code></td>
                    <td>
                      {emp.branch_id
                        ? branchNameById.get(emp.branch_id) ?? emp.branch_id.slice(0, 8)
                        : "Head Office"}
                    </td>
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
                          onClick={() => handleSuspend(emp.id, emp.email)}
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
