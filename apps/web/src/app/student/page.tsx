"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PortalShell } from "@/components/portal/PortalShell";
import styles from "@/components/portal/portal.module.css";
import { StudentHomeTab } from "@/components/portal/student/StudentHomeTab";
import {
  StudentApplicationsTab,
  type RegistrationRow,
} from "@/components/portal/student/StudentApplicationsTab";
import {
  StudentLearningTab,
  type EnrollmentRow,
} from "@/components/portal/student/StudentLearningTab";
import { StudentRecordsTab } from "@/components/portal/student/StudentRecordsTab";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4100";

const TABS = [
  { id: "home", label: "Home" },
  { id: "applications", label: "Applications" },
  { id: "learning", label: "My Learning" },
  { id: "schedule", label: "Schedule" },
  { id: "results", label: "Results" },
  { id: "certificates", label: "Certificates" },
];

export default function StudentPortalPage() {
  const [activeTab, setActiveTab] = useState("home");
  const [authRequired, setAuthRequired] = useState(false);
  const [apiOffline, setApiOffline] = useState(false);
  const [registrations, setRegistrations] = useState<RegistrationRow[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentRow[]>([]);
  const [courses, setCourses] = useState<Array<{ id: string; title: string }>>([]);
  const [branches, setBranches] = useState<Array<{ id: string; name: string }>>([]);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/student/dashboard`, {
        credentials: "include",
      });
      setApiOffline(false);
      if (res.status === 401) {
        setAuthRequired(true);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setAuthRequired(false);
        setRegistrations(data.registrations ?? []);
        setEnrollments(data.enrollments ?? []);
      }
    } catch {
      setApiOffline(true);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    fetch(`${API_BASE}/api/v1/public/courses`)
      .then((r) => (r.ok ? r.json() : { courses: [] }))
      .then((d) => setCourses(d.courses ?? []))
      .catch(() => {});
    fetch(`${API_BASE}/api/v1/public/centers`)
      .then((r) => (r.ok ? r.json() : { centers: [] }))
      .then((d) => setBranches(d.centers ?? []))
      .catch(() => {});
  }, [loadDashboard]);

  const nextActionText =
    enrollments.length > 0
      ? `Continue ${enrollments[0].course_title}`
      : registrations.length > 0
        ? `Application status: ${registrations[0].status}`
        : "Explore courses and apply";

  return (
    <PortalShell
      role="student"
      title="Student Portal"
      subtitle="Applications, learning, schedule, results & certificates"
      navItems={TABS.map((t) => ({ label: t.label, href: `#${t.id}`, active: activeTab === t.id }))}
    >
      {apiOffline && (
        <div className={styles.card} style={{ marginBottom: "1rem" }}>
          <strong>API server offline</strong> — Start <code>npm run dev:api</code> to load live data.
        </div>
      )}

      {authRequired && (
        <div className={styles.card} style={{ marginBottom: "1rem" }}>
          <strong>Sign in to load live data</strong> —{" "}
          <Link href="/login">Go to Sign in</Link>
        </div>
      )}

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={activeTab === tab.id ? styles.btnPrimary : styles.btnSecondary}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "home" && (
        <StudentHomeTab
          registrationsCount={registrations.length}
          enrollmentsCount={enrollments.length}
          nextActionText={nextActionText}
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === "applications" && (
        <StudentApplicationsTab
          registrations={registrations}
          courses={courses}
          branches={branches}
          apiBase={API_BASE}
          onRefresh={loadDashboard}
        />
      )}

      {activeTab === "learning" && (
        <StudentLearningTab enrollments={enrollments} />
      )}

      {activeTab === "schedule" && (
        <StudentRecordsTab
          title="Class Schedule"
          emptyText="No upcoming sessions scheduled yet."
          items={enrollments.map((e) => ({
            id: e.id,
            label: e.course_title,
            meta: `${e.branch_name} · ${e.batch_id ? "Batch assigned" : "Awaiting batch"}`,
          }))}
        />
      )}

      {activeTab === "results" && (
        <StudentRecordsTab
          title="Published Results"
          emptyText="No published exam results yet."
          items={[]}
        />
      )}

      {activeTab === "certificates" && (
        <StudentRecordsTab
          title="Certificates"
          emptyText="No issued certificates yet."
          items={[]}
        />
      )}
    </PortalShell>
  );
}
