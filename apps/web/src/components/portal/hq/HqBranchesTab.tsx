"use client";

import { useCallback, useEffect, useState } from "react";
import type { HqCourseRow } from "./HqCoursesTab";
import styles from "../portal.module.css";

export interface HqBranchRow {
  id: string;
  code: string;
  name: string;
  active: boolean;
  admission_enabled: boolean;
}

interface BranchWithStats extends HqBranchRow {
  timezone: string;
  assigned_courses_count: number;
  enrolled_students_count: number;
  active_batches_count: number;
  open_leads_count: number;
  staff_count: number;
  assigned_courses: Array<{
    course_id: string;
    title: string;
    slug: string;
    admission_open: boolean;
  }>;
}

interface BranchStudentRow {
  enrollment_id: string;
  account_id: string;
  email: string;
  student_number: string | null;
  account_status: string;
  course_id: string;
  course_title: string;
  registration_status: string;
  enrolled_at: string;
  batch_id: string | null;
  placement_active: boolean | null;
  present_count: number;
  total_attendance_count: number;
  valid_certificates_count: number;
}

interface StudentDetailResponse {
  student: {
    enrollment_id: string;
    enrolled_at: string;
    branch_code: string;
    branch_name: string;
    course_title: string;
    email: string;
    student_number: string | null;
    account_status: string;
    registration_status: string;
    batch_id: string | null;
    placement_active: boolean | null;
  };
  attendanceSummary: Array<{ status: string; count: number }>;
  results: Array<{
    id: string;
    attempt_no: number;
    status: string;
    result_outcome: string;
    marks_obtained: number | null;
    maximum: number;
    is_absent: boolean;
  }>;
  certificates: Array<{
    id: string;
    award_type: string;
    verification_code: string;
    status: string;
    issued_at: string;
  }>;
}

export function HqBranchesTab({
  apiBase,
  courses,
  onRefresh,
}: {
  apiBase: string;
  courses: HqCourseRow[];
  onRefresh: () => Promise<void>;
}) {
  const [branches, setBranches] = useState<BranchWithStats[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [students, setStudents] = useState<BranchStudentRow[]>([]);
  const [studentQuery, setStudentQuery] = useState("");
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentDetail, setStudentDetail] = useState<StudentDetailResponse | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newTimezone, setNewTimezone] = useState("Asia/Kolkata");
  const [newCourseIds, setNewCourseIds] = useState<string[]>([]);

  const loadBranches = useCallback(async () => {
    const res = await fetch(`${apiBase}/api/v1/hq/branches`, {
      credentials: "include",
    });
    if (res.ok) {
      const d = await res.json();
      const rows = (d.branches ?? []) as BranchWithStats[];
      setBranches(rows);
      setSelectedId((prev) => prev || rows[0]?.id || "");
    }
  }, [apiBase]);

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  const loadStudents = useCallback(
    async (branchId: string, q: string) => {
      if (!branchId) return;
      setLoadingStudents(true);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set("q", q.trim());
        const res = await fetch(
          `${apiBase}/api/v1/hq/branches/${branchId}/students?${params.toString()}`,
          { credentials: "include" }
        );
        if (res.ok) {
          const d = await res.json();
          setStudents(d.students ?? []);
        }
      } finally {
        setLoadingStudents(false);
      }
    },
    [apiBase]
  );

  useEffect(() => {
    if (selectedId) {
      setStudentDetail(null);
      loadStudents(selectedId, studentQuery);
    }
  }, [selectedId, studentQuery, loadStudents]);

  async function handleCreateBranch(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch(`${apiBase}/api/v1/hq/branches`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        code: newCode.trim().toUpperCase(),
        name: newName.trim(),
        timezone: newTimezone.trim() || "Asia/Kolkata",
        active: true,
        admissionEnabled: true,
        courseIds: newCourseIds,
      }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback({ type: "err", text: d.error ?? "Failed to create branch." });
      return;
    }
    setNewCode("");
    setNewName("");
    setNewCourseIds([]);
    setFeedback({ type: "ok", text: `Branch "${d.branch.name}" created.` });
    await Promise.all([loadBranches(), onRefresh()]);
    setSelectedId(d.branch.id);
  }

  async function patchBranch(
    branch: BranchWithStats,
    patch: { active?: boolean; admissionEnabled?: boolean }
  ) {
    setFeedback(null);
    const res = await fetch(`${apiBase}/api/v1/hq/branches/${branch.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(patch),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback({ type: "err", text: d.error ?? "Failed to update branch." });
      return;
    }
    setFeedback({ type: "ok", text: `Updated branch ${branch.code}.` });
    await Promise.all([loadBranches(), onRefresh()]);
  }

  async function openStudentDetail(enrollmentId: string) {
    if (!selectedId) return;
    const res = await fetch(
      `${apiBase}/api/v1/hq/branches/${selectedId}/students/${enrollmentId}`,
      { credentials: "include" }
    );
    if (res.ok) {
      const d = (await res.json()) as StudentDetailResponse;
      setStudentDetail(d);
    }
  }

  const selectedBranch = branches.find((b) => b.id === selectedId) ?? branches[0];

  return (
    <div className={styles.stack}>
      {feedback && (
        <div
          role={feedback.type === "err" ? "alert" : "status"}
          className={styles.card}
          style={{
            background: feedback.type === "err" ? "#ffdad6" : "#cbffb8",
            color: feedback.type === "err" ? "#93000a" : "#012200",
            fontWeight: 600,
          }}
        >
          {feedback.text}
        </div>
      )}

      <section className={styles.card}>
        <h3>Authorized Branches &amp; Live Stats</h3>
        {branches.length === 0 ? (
          <p className={styles.muted}>No branches found.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Branch</th>
                  <th>Courses</th>
                  <th>Students</th>
                  <th>Batches</th>
                  <th>Leads</th>
                  <th>Staff</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {branches.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{b.name}</div>
                      <code className={styles.muted}>{b.code}</code>
                    </td>
                    <td>{b.assigned_courses_count}</td>
                    <td>{b.enrolled_students_count}</td>
                    <td>{b.active_batches_count}</td>
                    <td>{b.open_leads_count}</td>
                    <td>{b.staff_count}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                        <span
                          className={`${styles.badge} ${
                            b.active ? "" : styles.badgeSaffron
                          }`}
                        >
                          {b.active ? "Active" : "Inactive"}
                        </span>
                        <span
                          className={`${styles.badge} ${
                            b.admission_enabled ? "" : styles.badgeSaffron
                          }`}
                        >
                          {b.admission_enabled ? "Admissions Open" : "Paused"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className={
                            selectedBranch?.id === b.id
                              ? styles.btnPrimary
                              : styles.btnSecondary
                          }
                          onClick={() => setSelectedId(b.id)}
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          onClick={() =>
                            patchBranch(b, { admissionEnabled: !b.admission_enabled })
                          }
                        >
                          {b.admission_enabled ? "Pause Adm." : "Open Adm."}
                        </button>
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          onClick={() => patchBranch(b, { active: !b.active })}
                        >
                          {b.active ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedBranch && (
        <section className={styles.card}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "1rem",
              flexWrap: "wrap",
              alignItems: "center",
              marginBottom: "0.75rem",
            }}
          >
            <div>
              <h3 style={{ marginBottom: 4 }}>
                {selectedBranch.name} ({selectedBranch.code})
              </h3>
              <p className={styles.muted} style={{ margin: 0 }}>
                Assigned Courses:{" "}
                {selectedBranch.assigned_courses.length === 0
                  ? "None assigned yet"
                  : selectedBranch.assigned_courses.map((c) => c.title).join(", ")}
              </p>
            </div>
            <input
              type="search"
              aria-label="Search students"
              className={styles.input}
              style={{ maxWidth: 260 }}
              placeholder="Search email, student ID, course..."
              value={studentQuery}
              onChange={(e) => setStudentQuery(e.target.value)}
            />
          </div>

          {loadingStudents ? (
            <p className={styles.muted}>Loading enrolled students...</p>
          ) : students.length === 0 ? (
            <p className={styles.muted}>
              No enrolled students found for this branch.
            </p>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Email</th>
                    <th>Course</th>
                    <th>Placement</th>
                    <th>Attendance</th>
                    <th>Certificates</th>
                    <th>Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.enrollment_id}>
                      <td>
                        <code>{s.student_number ?? "Pending"}</code>
                      </td>
                      <td>{s.email}</td>
                      <td>{s.course_title}</td>
                      <td>
                        <span className={styles.badge}>
                          {s.batch_id
                            ? s.placement_active
                              ? "Placed"
                              : "Inactive"
                            : "Awaiting Batch"}
                        </span>
                      </td>
                      <td>
                        {s.total_attendance_count > 0
                          ? `${s.present_count}/${s.total_attendance_count}`
                          : "—"}
                      </td>
                      <td>{s.valid_certificates_count}</td>
                      <td>
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          onClick={() => openStudentDetail(s.enrollment_id)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {studentDetail && (
        <section className={styles.card}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
              flexWrap: "wrap",
            }}
          >
            <h3 style={{ margin: 0 }}>
              Student Record: {studentDetail.student.email}
            </h3>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={() => setStudentDetail(null)}
            >
              Close
            </button>
          </div>
          <p className={styles.muted}>
            Student ID: <strong>{studentDetail.student.student_number ?? "Pending"}</strong> ·
            Branch: <strong>{studentDetail.student.branch_name}</strong> ·
            Course: <strong>{studentDetail.student.course_title}</strong> ·
            Status: <strong>{studentDetail.student.registration_status}</strong>
          </p>

          <div className={styles.kpiGrid} style={{ marginTop: "0.75rem" }}>
            <div className={styles.kpiCard}>
              <div className={styles.kpiLabel}>Attendance Records</div>
              <div className={styles.kpiValue}>
                {studentDetail.attendanceSummary.reduce((acc, r) => acc + r.count, 0)}
              </div>
            </div>
            <div className={styles.kpiCard}>
              <div className={styles.kpiLabel}>Exam Attempts</div>
              <div className={styles.kpiValue}>{studentDetail.results.length}</div>
            </div>
            <div className={styles.kpiCard}>
              <div className={styles.kpiLabel}>Certificates</div>
              <div className={styles.kpiValue}>{studentDetail.certificates.length}</div>
            </div>
          </div>

          {studentDetail.certificates.length > 0 && (
            <div style={{ marginTop: "1rem" }}>
              <h4 style={{ marginBottom: "0.5rem" }}>Certificates</h4>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Award</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentDetail.certificates.map((cert) => (
                      <tr key={cert.id}>
                        <td><code>{cert.verification_code}</code></td>
                        <td>{cert.award_type}</td>
                        <td><span className={styles.badge}>{cert.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      <section className={styles.card}>
        <h3>Create Branch</h3>
        <form
          onSubmit={handleCreateBranch}
          style={{ display: "grid", gap: "0.75rem", maxWidth: "520px" }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "0.75rem" }}>
            <div>
              <label htmlFor="br-code" className={styles.muted} style={{ fontWeight: 600 }}>
                Branch Code
              </label>
              <input
                id="br-code"
                className={styles.input}
                placeholder="e.g. RKL-01"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="br-name" className={styles.muted} style={{ fontWeight: 600 }}>
                Center Name
              </label>
              <input
                id="br-name"
                className={styles.input}
                placeholder="e.g. KSDF Rourkela Skill Hub"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="br-tz" className={styles.muted} style={{ fontWeight: 600 }}>
              Timezone
            </label>
            <input
              id="br-tz"
              className={styles.input}
              value={newTimezone}
              onChange={(e) => setNewTimezone(e.target.value)}
            />
          </div>
          {courses.length > 0 && (
            <div>
              <div className={styles.muted} style={{ fontWeight: 600, marginBottom: "0.4rem" }}>
                Initial Assigned Courses (Optional)
              </div>
              <div style={{ display: "grid", gap: "0.35rem" }}>
                {courses.map((c) => (
                  <label key={c.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <input
                      type="checkbox"
                      checked={newCourseIds.includes(c.id)}
                      onChange={() =>
                        setNewCourseIds((prev) =>
                          prev.includes(c.id)
                            ? prev.filter((id) => id !== c.id)
                            : [...prev, c.id]
                        )
                      }
                    />
                    <span>{c.title}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          <button type="submit" className={styles.btnPrimary}>
            Create Branch
          </button>
        </form>
      </section>
    </div>
  );
}
