"use client";

import { useCallback, useEffect, useState } from "react";
import { PortalShell } from "../../components/portal/PortalShell";
import styles from "../../components/portal/portal.module.css";

interface BranchItem {
  id: string;
  code: string;
  name: string;
  active: boolean;
  admission_enabled: boolean;
  timezone: string;
}

interface BatchItem {
  id: string;
  branch_id: string;
  course_id: string;
  course_title: string;
  capacity: number;
  active: boolean;
  created_at: string;
}

interface PendingRegistration {
  id: string;
  account_id: string;
  course_id: string;
  course_title: string;
  branch_id: string;
  status: string;
  created_at: string;
}

interface BranchDashboardData {
  branches: BranchItem[];
  batches: BatchItem[];
  pendingRegistrations: PendingRegistration[];
}

interface FeedbackState {
  type: "success" | "error";
  message: string;
}

export default function BranchPortalPage() {
  const [dashboard, setDashboard] = useState<BranchDashboardData | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [loading, setLoading] = useState(true);

  const [selectedBatches, setSelectedBatches] = useState<Record<string, string>>({});
  const [admittingId, setAdmittingId] = useState<string | null>(null);
  const [admitFeedback, setAdmitFeedback] = useState<FeedbackState | null>(null);

  const [branchId, setBranchId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [capacity, setCapacity] = useState("30");
  const [creatingBatch, setCreatingBatch] = useState(false);
  const [batchFeedback, setBatchFeedback] = useState<FeedbackState | null>(null);

  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4100";

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/api/v1/branch/dashboard`, {
        credentials: "include",
      });
      if (res.status === 401) {
        setAuthRequired(true);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as BranchDashboardData;
        setDashboard(data);
        setAuthRequired(false);
        if (data.branches.length > 0) {
          setBranchId((prev) => prev || data.branches[0].id);
        }
      }
    } catch {
      // Keep fallback UI on network error
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleAdmit = async (reg: PendingRegistration) => {
    const matchingBatches = (dashboard?.batches ?? []).filter(
      (b) => b.branch_id === reg.branch_id && b.course_id === reg.course_id
    );
    const fallbackBatch = matchingBatches[0] ?? dashboard?.batches[0];
    const batchId = selectedBatches[reg.id] ?? fallbackBatch?.id;

    if (!batchId) {
      setAdmitFeedback({
        type: "error",
        message: "No batch available. Create a batch first before admitting.",
      });
      return;
    }

    setAdmittingId(reg.id);
    setAdmitFeedback(null);

    try {
      const res = await fetch(`${apiBase}/api/v1/admissions/admit`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationId: reg.id,
          batchId,
          requestKey: crypto.randomUUID(),
        }),
      });

      if (res.status === 201) {
        setAdmitFeedback({
          type: "success",
          message: `Admitted registration ${reg.id.slice(0, 8)} into batch.`,
        });
        await loadDashboard();
        return;
      }

      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.status === 409) {
        setAdmitFeedback({
          type: "error",
          message: body.error ?? "Capacity conflict: selected batch is already full.",
        });
        return;
      }

      setAdmitFeedback({
        type: "error",
        message: body.error ?? `Admission failed (${res.status}).`,
      });
    } catch {
      setAdmitFeedback({
        type: "error",
        message: "Network error while admitting registration.",
      });
    } finally {
      setAdmittingId(null);
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchId || !courseId.trim()) {
      setBatchFeedback({
        type: "error",
        message: "Branch and Course ID are required.",
      });
      return;
    }

    setCreatingBatch(true);
    setBatchFeedback(null);

    try {
      const res = await fetch(`${apiBase}/api/v1/branch/batches`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchId,
          courseId: courseId.trim(),
          capacity: Number(capacity),
        }),
      });

      if (res.status === 201) {
        setCourseId("");
        setCapacity("30");
        setBatchFeedback({
          type: "success",
          message: "Batch created successfully.",
        });
        await loadDashboard();
        return;
      }

      const body = (await res.json().catch(() => ({}))) as { error?: string };
      setBatchFeedback({
        type: "error",
        message: body.error ?? `Failed to create batch (${res.status}).`,
      });
    } catch {
      setBatchFeedback({
        type: "error",
        message: "Network error while creating batch.",
      });
    } finally {
      setCreatingBatch(false);
    }
  };

  const pendingCount = dashboard?.pendingRegistrations.length ?? 0;
  const batches = dashboard?.batches ?? [];
  const branches = dashboard?.branches ?? [];
  const totalCapacity = batches.reduce((sum, b) => sum + b.capacity, 0);

  const navItems = [
    { label: "Overview", href: "/branch", active: true },
    {
      label: "Admissions Queue",
      href: "/branch#admissions",
      badge: dashboard ? String(pendingCount) : undefined,
    },
    { label: "Batch Capacity", href: "/branch#batches" },
    { label: "Teacher Attendance", href: "/branch#teachers" },
    { label: "Transfer Requests", href: "/branch#transfers", badge: "2" },
  ];

  const subtitle =
    branches.length > 0
      ? `${branches.map((b) => b.name).join(", ")} · Admissions queue, batch capacity & operations`
      : "Dhaka Central · Admissions queue, batch capacity, teacher attendance & transfer requests";

  return (
    <PortalShell
      role="branch"
      title="Branch Portal"
      subtitle={subtitle}
      navItems={navItems}
    >
      {authRequired && (
        <div className={styles.card}>
          <p style={{ margin: 0, fontWeight: 600 }}>
            Sign in to load live branch dashboard data.
          </p>
        </div>
      )}

      <section className={styles.kpiGrid}>
        <div className={styles.card}>
          <div className={styles.kpiLabel}>Admissions Queue</div>
          <div className={styles.kpiValue}>{dashboard ? pendingCount : "—"}</div>
          <div className={styles.kpiHint}>Pending admissions</div>
        </div>
        <div className={styles.card}>
          <div className={styles.kpiLabel}>Active Batches</div>
          <div className={styles.kpiValue}>{dashboard ? batches.length : "—"}</div>
          <div className={styles.kpiHint}>
            {dashboard ? `${totalCapacity} total seats` : "Loading capacity"}
          </div>
        </div>
        <div className={styles.card}>
          <div className={styles.kpiLabel}>Authorized Branches</div>
          <div className={styles.kpiValue}>{dashboard ? branches.length : "—"}</div>
          <div className={styles.kpiHint}>Active branch scope</div>
        </div>
        <div className={styles.card}>
          <div className={styles.kpiLabel}>Transfer Requests</div>
          <div className={styles.kpiValue}>2</div>
          <div className={styles.kpiHint}>Awaiting branch sign-off</div>
        </div>
      </section>

      <section id="admissions" className={styles.card}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Admissions Queue</h2>
        </div>

        {admitFeedback && (
          <p
            style={{
              margin: "0 0 12px",
              padding: "8px 12px",
              borderRadius: "6px",
              fontSize: "0.875rem",
              fontWeight: 500,
              background:
                admitFeedback.type === "success" ? "#ecfdf5" : "#fef2f2",
              color: admitFeedback.type === "success" ? "#065f46" : "#991b1b",
            }}
          >
            {admitFeedback.message}
          </p>
        )}

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Registration</th>
                <th>Course</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Batch</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6}>Loading pending registrations...</td>
                </tr>
              ) : (dashboard?.pendingRegistrations.length ?? 0) === 0 ? (
                <tr>
                  <td colSpan={6}>No pending registrations.</td>
                </tr>
              ) : (
                dashboard!.pendingRegistrations.map((reg) => {
                  const matchingBatches = batches.filter(
                    (b) =>
                      b.branch_id === reg.branch_id &&
                      b.course_id === reg.course_id
                  );
                  const batchOptions =
                    matchingBatches.length > 0 ? matchingBatches : batches;
                  const currentBatchId =
                    selectedBatches[reg.id] ?? batchOptions[0]?.id ?? "";

                  return (
                    <tr key={reg.id}>
                      <td>{reg.id.slice(0, 8)}</td>
                      <td>{reg.course_title}</td>
                      <td>{new Date(reg.created_at).toLocaleDateString()}</td>
                      <td>
                        <span className={`${styles.badge} ${styles.badgeSaffron}`}>
                          {reg.status}
                        </span>
                      </td>
                      <td>
                        <select
                          value={currentBatchId}
                          onChange={(e) =>
                            setSelectedBatches((prev) => ({
                              ...prev,
                              [reg.id]: e.target.value,
                            }))
                          }
                          disabled={batchOptions.length === 0}
                        >
                          {batchOptions.length === 0 ? (
                            <option value="">No batches</option>
                          ) : (
                            batchOptions.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.course_title} (Cap {b.capacity})
                              </option>
                            ))
                          )}
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={styles.buttonPrimary}
                          disabled={admittingId === reg.id || !currentBatchId}
                          onClick={() => void handleAdmit(reg)}
                        >
                          {admittingId === reg.id ? "Admitting..." : "Admit"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className={styles.gridTwo}>
        <section id="batches" className={styles.card}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Batch Capacity</h2>
          </div>

          <form
            onSubmit={(e) => void handleCreateBatch(e)}
            style={{
              display: "grid",
              gap: "8px",
              marginBottom: "16px",
              paddingBottom: "16px",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 90px auto", gap: "8px" }}>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                required
              >
                <option value="">Select Branch</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.code})
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Course UUID"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                required
              />
              <input
                type="number"
                min={1}
                placeholder="Cap"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                required
              />
              <button
                type="submit"
                className={styles.buttonPrimary}
                disabled={creatingBatch}
              >
                {creatingBatch ? "Creating..." : "Create Batch"}
              </button>
            </div>
            {batchFeedback && (
              <p
                style={{
                  margin: 0,
                  fontSize: "0.875rem",
                  color: batchFeedback.type === "success" ? "#065f46" : "#991b1b",
                }}
              >
                {batchFeedback.message}
              </p>
            )}
          </form>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Capacity</th>
                  <th>State</th>
                </tr>
              </thead>
              <tbody>
                {batches.length === 0 ? (
                  <tr>
                    <td colSpan={3}>No batches found.</td>
                  </tr>
                ) : (
                  batches.map((b) => (
                    <tr key={b.id}>
                      <td>{b.course_title}</td>
                      <td>{b.capacity}</td>
                      <td>
                        <span
                          className={`${styles.badge} ${
                            b.active ? styles.badgeEmerald : styles.badgeMuted
                          }`}
                        >
                          {b.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section id="teachers" className={styles.card}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Teacher Attendance</h2>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Instructor</th>
                  <th>Assigned Batch</th>
                  <th>Today</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Tariq Mahmud</td>
                  <td>WEB-2026-B1</td>
                  <td>
                    <span className={`${styles.badge} ${styles.badgeEmerald}`}>
                      Checked In
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>Farhana Yasmin</td>
                  <td>SOLAR-2026-B2</td>
                  <td>
                    <span className={`${styles.badge} ${styles.badgeMuted}`}>
                      On Leave
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section id="transfers" className={styles.card}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Transfer Requests</h2>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Student</th>
                <th>From → To</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>TRF-2026-019</td>
                <td>Mehedi Hasan</td>
                <td>Dhaka Central → Sylhet</td>
                <td>Relocation</td>
                <td>
                  <span className={`${styles.badge} ${styles.badgeSaffron}`}>
                    Pending Approval
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </PortalShell>
  );
}
