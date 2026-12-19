"use client";

import { useState } from "react";
import styles from "../portal.module.css";

export interface HqBranchRow {
  id: string;
  code: string;
  name: string;
  active: boolean;
  admission_enabled: boolean;
}

const BRANCH_STUDENTS_PREVIEW: Record<string, Array<{ name: string; course: string; status: string }>> = {
  "JJP-01": [
    { name: "Ananya Das", course: "Spreadsheet Essentials", status: "Active" },
    { name: "Suresh Patel", course: "Basic Electrical & Wiring", status: "Pending" },
  ],
  "CTC-01": [
    { name: "Rakesh Mohanty", course: "Basic Electrical & Wiring", status: "Active" },
  ],
  "BBS-01": [
    { name: "Subhalaxmi Jena", course: "Retail & Customer Operations", status: "Active" },
  ],
};

export function HqBranchesTab({ branches }: { branches: HqBranchRow[] }) {
  const [selectedCode, setSelectedCode] = useState<string>(branches[0]?.code ?? "JJP-01");
  const selectedBranch = branches.find((b) => b.code === selectedCode) ?? branches[0];
  const students = BRANCH_STUDENTS_PREVIEW[selectedCode] ?? [];

  return (
    <div className={styles.stack}>
      <section className={styles.card}>
        <h3>Authorized Branches</h3>
        {branches.length === 0 ? (
          <p className={styles.muted}>No branches loaded.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Center Name</th>
                  <th>Admissions</th>
                  <th>Inspect</th>
                </tr>
              </thead>
              <tbody>
                {branches.map((b) => (
                  <tr key={b.id}>
                    <td><code>{b.code}</code></td>
                    <td>{b.name}</td>
                    <td>
                      <span className={styles.badge}>
                        {b.admission_enabled ? "Open" : "Paused"}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={styles.btnSecondary}
                        onClick={() => setSelectedCode(b.code)}
                      >
                        View Students
                      </button>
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
          <h3>
            Branch Details: {selectedBranch.name} ({selectedBranch.code})
          </h3>
          <p className={styles.muted}>
            Status: {selectedBranch.active ? "Active" : "Inactive"} · Admissions:{" "}
            {selectedBranch.admission_enabled ? "Enabled" : "Disabled"}
          </p>
          {students.length === 0 ? (
            <p className={styles.muted}>No enrolled students recorded for this branch yet.</p>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.name}>
                      <td>{s.name}</td>
                      <td>{s.course}</td>
                      <td><span className={styles.badge}>{s.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
