"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PortalShell } from "@/components/portal/PortalShell";
import styles from "@/components/portal/portal.module.css";
import {
  StudentHomeTab,
  type AttendanceSummary,
  type DashboardEnrollment,
  type NextExamItem,
  type NotificationSummary,
  type UpcomingClassItem,
} from "@/components/portal/student/StudentHomeTab";
import {
  StudentProfileTab,
  type StudentProfileData,
} from "@/components/portal/student/StudentProfileTab";
import {
  StudentApplicationsTab,
  type RegistrationRow,
} from "@/components/portal/student/StudentApplicationsTab";
import { StudentLearningTab } from "@/components/portal/student/StudentLearningTab";
import {
  StudentScheduleTab,
  type ScheduleSessionRow,
} from "@/components/portal/student/StudentScheduleTab";
import {
  StudentAttendanceTab,
  type AttendanceRecordRow,
} from "@/components/portal/student/StudentAttendanceTab";
import {
  StudentExamsTab,
  type ExamRow,
} from "@/components/portal/student/StudentExamsTab";
import {
  StudentResultsTab,
  type ResultRow,
} from "@/components/portal/student/StudentResultsTab";
import {
  StudentCertificatesTab,
  type CertificateRow,
} from "@/components/portal/student/StudentCertificatesTab";
import {
  StudentNotificationsTab,
  type NotificationRow,
} from "@/components/portal/student/StudentNotificationsTab";
import { StudentSupportTab } from "@/components/portal/student/StudentSupportTab";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

const TABS = [
  { id: "home", label: "Home" },
  { id: "profile", label: "My Profile" },
  { id: "applications", label: "Applications" },
  { id: "learning", label: "My Learning" },
  { id: "schedule", label: "Schedule" },
  { id: "attendance", label: "Attendance" },
  { id: "exams", label: "Exams" },
  { id: "results", label: "Results" },
  { id: "certificates", label: "Certificates" },
  { id: "notifications", label: "Notifications" },
  { id: "help", label: "Help & Support" },
];

const TAB_IDS = new Set(TABS.map((t) => t.id));

const MOBILE_BAR = [
  { id: "home", label: "Home" },
  { id: "learning", label: "Learn" },
  { id: "schedule", label: "Schedule" },
  { id: "results", label: "Results" },
];

const EMPTY_ATTENDANCE: AttendanceSummary = {
  total: 0,
  present: 0,
  absent: 0,
  late: 0,
  excused: 0,
  attended: 0,
  percentage: null,
};

export default function StudentPortalPage() {
  const [activeTab, setActiveTabState] = useState("home");
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [apiOffline, setApiOffline] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [studentMeta, setStudentMeta] = useState<{
    email: string;
    full_name: string | null;
    student_number: string | null;
  }>({ email: "", full_name: null, student_number: null });
  const [roles, setRoles] = useState<string[]>([]);
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<string>("");

  const [registrations, setRegistrations] = useState<RegistrationRow[]>([]);
  const [enrollments, setEnrollments] = useState<DashboardEnrollment[]>([]);
  const [notices, setNotices] = useState<Array<{ id: string; title: string; body: string }>>([]);
  const [attendanceSummary, setAttendanceSummary] = useState<AttendanceSummary>(EMPTY_ATTENDANCE);
  const [upcomingClasses, setUpcomingClasses] = useState<UpcomingClassItem[]>([]);
  const [nextExam, setNextExam] = useState<NextExamItem | null>(null);
  const [recentNotifications, setRecentNotifications] = useState<NotificationSummary[]>([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  const [validCertificatesCount, setValidCertificatesCount] = useState(0);

  const [profile, setProfile] = useState<StudentProfileData | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [scheduleUpcoming, setScheduleUpcoming] = useState<ScheduleSessionRow[]>([]);
  const [schedulePrevious, setSchedulePrevious] = useState<ScheduleSessionRow[]>([]);
  const [scheduleError, setScheduleError] = useState<string | null>(null);

  const [attendanceDetailSummary, setAttendanceDetailSummary] = useState<AttendanceSummary>(EMPTY_ATTENDANCE);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecordRow[]>([]);
  const [attendanceError, setAttendanceError] = useState<string | null>(null);

  const [examsUpcoming, setExamsUpcoming] = useState<ExamRow[]>([]);
  const [examsCompleted, setExamsCompleted] = useState<ExamRow[]>([]);
  const [examsError, setExamsError] = useState<string | null>(null);

  const [results, setResults] = useState<ResultRow[]>([]);
  const [resultsError, setResultsError] = useState<string | null>(null);

  const [certificates, setCertificates] = useState<CertificateRow[]>([]);
  const [certificatesError, setCertificatesError] = useState<string | null>(null);

  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [notificationsError, setNotificationsError] = useState<string | null>(null);

  const [courses, setCourses] = useState<Array<{ id: string; title: string }>>([]);
  const [branches, setBranches] = useState<Array<{ id: string; name: string }>>([]);

  const [supportPrefill, setSupportPrefill] = useState<{ subject?: string; category?: string }>({});

  // Sync tab selection from URL hash on mount & back/forward
  useEffect(() => {
    const syncFromHash = () => {
      const hashTab = window.location.hash.replace(/^#/, "");
      if (TAB_IDS.has(hashTab)) setActiveTabState(hashTab);
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const setActiveTab = useCallback((tab: string) => {
    if (!TAB_IDS.has(tab)) return;
    setActiveTabState(tab);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${tab}`);
    }
  }, []);

  const openSupportWithPrefill = useCallback(
    (subject: string, category: string) => {
      setSupportPrefill({ subject, category });
      setActiveTab("help");
    },
    [setActiveTab]
  );

  const loadAll = useCallback(async (enrollmentOverride?: string) => {
    const enrId = enrollmentOverride ?? selectedEnrollmentId;
    const enrQuery = enrId ? `?enrollmentId=${encodeURIComponent(enrId)}` : "";

    try {
      const res = await fetch(`${API_BASE}/api/v1/student/dashboard${enrQuery}`, {
        credentials: "include",
      });
      setApiOffline(false);
      setLoadError(null);

      if (res.status === 401) {
        setAuthRequired(true);
        window.location.replace("/login?next=/student");
        return;
      }
      if (res.status === 403) {
        setLoadError("This account does not have student access to the Student Portal.");
        return;
      }
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setLoadError(d.error ?? "Unable to load student portal data right now.");
        return;
      }

      const data = await res.json();
      setAuthRequired(false);
      setStudentMeta({
        email: data.student?.email ?? "",
        full_name: data.student?.full_name ?? null,
        student_number: data.student?.student_number ?? null,
      });
      setRoles(data.roles ?? []);
      setRegistrations(data.registrations ?? []);
      setEnrollments(data.enrollments ?? []);
      setNotices(data.notices ?? []);
      setAttendanceSummary(data.attendanceSummary ?? EMPTY_ATTENDANCE);
      setUpcomingClasses(data.upcomingClasses ?? []);
      setNextExam(data.nextExam ?? null);
      setRecentNotifications(data.recentNotifications ?? []);
      setUnreadNotificationsCount(data.unreadNotificationsCount ?? 0);
      setValidCertificatesCount(data.validCertificatesCount ?? 0);

      const resolvedEnrId = data.selectedEnrollmentId ?? "";
      if (!enrId && resolvedEnrId) {
        setSelectedEnrollmentId(resolvedEnrId);
      }

      const detailQuery = (enrId || resolvedEnrId)
        ? `?enrollmentId=${encodeURIComponent(enrId || resolvedEnrId)}`
        : "";

      const [
        profileRes,
        schedRes,
        attRes,
        examRes,
        resultRes,
        certRes,
        notifRes,
      ] = await Promise.all([
        fetch(`${API_BASE}/api/v1/student/me/profile`, { credentials: "include" }).catch(() => null),
        fetch(`${API_BASE}/api/v1/student/me/schedule${detailQuery}`, { credentials: "include" }).catch(() => null),
        fetch(`${API_BASE}/api/v1/student/me/attendance${detailQuery}`, { credentials: "include" }).catch(() => null),
        fetch(`${API_BASE}/api/v1/student/me/exams${detailQuery}`, { credentials: "include" }).catch(() => null),
        fetch(`${API_BASE}/api/v1/student/me/results${detailQuery}`, { credentials: "include" }).catch(() => null),
        fetch(`${API_BASE}/api/v1/student/me/certificates`, { credentials: "include" }).catch(() => null),
        fetch(`${API_BASE}/api/v1/student/me/notifications`, { credentials: "include" }).catch(() => null),
      ]);

      if (profileRes?.ok) {
        const d = await profileRes.json();
        setProfile(d.profile ?? null);
        setProfileError(null);
      } else {
        setProfileError("Unable to load your profile right now.");
      }

      if (schedRes?.ok) {
        const d = await schedRes.json();
        setScheduleUpcoming(d.upcoming ?? []);
        setSchedulePrevious(d.previous ?? []);
        setScheduleError(null);
      } else {
        setScheduleError("Unable to load your class schedule right now.");
      }

      if (attRes?.ok) {
        const d = await attRes.json();
        setAttendanceDetailSummary(d.summary ?? EMPTY_ATTENDANCE);
        setAttendanceRecords(d.attendance ?? []);
        setAttendanceError(null);
      } else {
        setAttendanceError("Unable to load your attendance records right now.");
      }

      if (examRes?.ok) {
        const d = await examRes.json();
        setExamsUpcoming(d.upcoming ?? []);
        setExamsCompleted(d.completed ?? []);
        setExamsError(null);
      } else {
        setExamsError("Unable to load your exams right now.");
      }

      if (resultRes?.ok) {
        const d = await resultRes.json();
        setResults(d.results ?? []);
        setResultsError(null);
      } else {
        setResultsError("Unable to load your exam results right now.");
      }

      if (certRes?.ok) {
        const d = await certRes.json();
        setCertificates(d.certificates ?? []);
        setCertificatesError(null);
      } else {
        setCertificatesError("Unable to load your certificates right now.");
      }

      if (notifRes?.ok) {
        const d = await notifRes.json();
        setNotifications(d.notifications ?? []);
        setUnreadNotificationsCount(d.unreadCount ?? 0);
        setNotificationsError(null);
      } else {
        setNotificationsError("Unable to load notifications right now.");
      }
    } catch {
      setApiOffline(true);
    } finally {
      setLoading(false);
    }
  }, [selectedEnrollmentId]);

  useEffect(() => {
    void loadAll("");
    fetch(`${API_BASE}/api/v1/public/courses`)
      .then((r) => (r.ok ? r.json() : { courses: [] }))
      .then((d) => setCourses(d.courses ?? []))
      .catch(() => {});
    fetch(`${API_BASE}/api/v1/public/centers`)
      .then((r) => (r.ok ? r.json() : { centers: [] }))
      .then((d) => setBranches(d.centers ?? []))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleEnrollmentChange(nextId: string) {
    setSelectedEnrollmentId(nextId);
    await loadAll(nextId);
  }

  const activeEnrollment =
    enrollments.find((e) => e.id === selectedEnrollmentId) ?? enrollments[0] ?? null;

  const hasBranchRole = roles.some((r) =>
    ["branch_admin", "branch_manager", "counselor", "coordinator", "teacher", "instructor", "hq_admin", "admin"].includes(r)
  );

  const headerExtra =
    enrollments.length > 1 ? (
      <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
        <label
          htmlFor="student-enrollment-select"
          className={styles.switchLabel}
          style={{ marginRight: 0 }}
        >
          Enrollment
        </label>
        <select
          id="student-enrollment-select"
          className={styles.input}
          style={{ minHeight: "38px", padding: "6px 32px 6px 12px", width: "auto", fontSize: "13px" }}
          value={selectedEnrollmentId}
          onChange={(e) => void handleEnrollmentChange(e.target.value)}
        >
          {enrollments.map((e) => (
            <option key={e.id} value={e.id}>
              {e.course_title} ({e.branch_name})
            </option>
          ))}
        </select>
      </div>
    ) : null;

  const rightRail = (
    <>
      <section className={styles.card}>
        <h3>Upcoming Dates</h3>
        {upcomingClasses.length > 0 ? (
          <div className={styles.stack} style={{ gap: "0.6rem" }}>
            {upcomingClasses.slice(0, 3).map((cls) => (
              <div key={cls.id}>
                <strong style={{ fontSize: "0.9rem" }}>{cls.course_title}</strong>
                <p className={styles.muted} style={{ margin: "0.15rem 0 0", fontSize: "0.82rem" }}>
                  {[cls.session_date, cls.start_time, cls.room ? `Room ${cls.room}` : ""]
                    .filter(Boolean)
                    .join(" · ") || cls.branch_name}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className={styles.muted}>
            {enrollments.length > 0
              ? "Next class session will appear here once scheduled by your center."
              : "No upcoming class dates until your seat is confirmed."}
          </p>
        )}
      </section>
      <section className={styles.card}>
        <h3>Notices</h3>
        {notices.length > 0 ? (
          <div className={styles.stack} style={{ gap: "0.6rem" }}>
            {notices.slice(0, 3).map((n) => (
              <div key={n.id}>
                <strong style={{ fontSize: "0.9rem" }}>{n.title}</strong>
                <p className={styles.muted} style={{ margin: "0.15rem 0 0", fontSize: "0.82rem" }}>
                  {n.body}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className={styles.muted}>
            Approval alone does not reserve a seat. Your center will confirm a
            batch and seat.
          </p>
        )}
      </section>
    </>
  );

  return (
    <PortalShell
      role="student"
      title="Student Portal"
      subtitle="Applications, learning, schedule, results & certificates"
      showPortalSwitcher={hasBranchRole}
      headerExtra={headerExtra}
      navItems={TABS.map((t) => ({
        label: t.label,
        href: `#${t.id}`,
        active: activeTab === t.id,
        badge:
          t.id === "notifications" && unreadNotificationsCount > 0
            ? String(unreadNotificationsCount)
            : undefined,
      }))}
      mobileBarItems={MOBILE_BAR.map((m) => ({
        label: m.label,
        href: `#${m.id}`,
        active: activeTab === m.id,
      }))}
      onNavSelect={(href) => setActiveTab(href.replace(/^#/, ""))}
      rightRail={rightRail}
    >
      {apiOffline && (
        <div className={styles.card} style={{ marginBottom: "1rem" }} role="alert">
          <strong>Unable to reach the server</strong> — Please check your connection and{" "}
          <button
            type="button"
            className={styles.btnSecondary}
            onClick={() => void loadAll()}
            style={{ marginLeft: "0.5rem" }}
          >
            Retry
          </button>
        </div>
      )}

      {loadError && !apiOffline && (
        <div className={styles.card} style={{ marginBottom: "1rem" }} role="alert">
          <strong>Could not load Student Portal</strong> — {loadError}{" "}
          <button
            type="button"
            className={styles.btnSecondary}
            onClick={() => void loadAll()}
            style={{ marginLeft: "0.5rem" }}
          >
            Retry
          </button>
        </div>
      )}

      {authRequired && (
        <div className={styles.card} style={{ marginBottom: "1rem" }}>
          <strong>Sign in to load live data</strong> —{" "}
          <Link href="/login">Go to Sign in</Link>
        </div>
      )}

      {loading ? (
        <div className={styles.card}>
          <p className={styles.muted}>Loading Student Portal...</p>
        </div>
      ) : apiOffline || loadError || authRequired ? null : (
        <>
          {activeTab === "home" && (
            <StudentHomeTab
              studentName={studentMeta.full_name}
              studentNumber={studentMeta.student_number}
              studentEmail={studentMeta.email}
              activeEnrollment={activeEnrollment}
              registrationsCount={registrations.length}
              enrollmentsCount={enrollments.length}
              validCertificatesCount={validCertificatesCount}
              attendanceSummary={attendanceSummary}
              upcomingClasses={upcomingClasses}
              nextExam={nextExam}
              recentNotifications={recentNotifications}
              unreadNotificationsCount={unreadNotificationsCount}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === "profile" && (
            <StudentProfileTab
              profile={profile}
              error={profileError}
              onContactSupport={openSupportWithPrefill}
            />
          )}

          {activeTab === "applications" && (
            <StudentApplicationsTab
              registrations={registrations}
              courses={courses}
              branches={branches}
              apiBase={API_BASE}
              onRefresh={() => loadAll()}
            />
          )}

          {activeTab === "learning" && (
            <StudentLearningTab enrollments={enrollments} />
          )}

          {activeTab === "schedule" && (
            <StudentScheduleTab
              upcoming={scheduleUpcoming}
              previous={schedulePrevious}
              error={scheduleError}
              onRetry={() => void loadAll()}
            />
          )}

          {activeTab === "attendance" && (
            <StudentAttendanceTab
              summary={attendanceDetailSummary}
              records={attendanceRecords}
              error={attendanceError}
              onRetry={() => void loadAll()}
              onReportDiscrepancy={openSupportWithPrefill}
            />
          )}

          {activeTab === "exams" && (
            <StudentExamsTab
              upcoming={examsUpcoming}
              completed={examsCompleted}
              error={examsError}
              onRetry={() => void loadAll()}
            />
          )}

          {activeTab === "results" && (
            <StudentResultsTab
              results={results}
              error={resultsError}
              onRetry={() => void loadAll()}
              onReportDiscrepancy={openSupportWithPrefill}
            />
          )}

          {activeTab === "certificates" && (
            <StudentCertificatesTab
              certificates={certificates}
              apiBase={API_BASE}
              error={certificatesError}
              onRetry={() => void loadAll()}
            />
          )}

          {activeTab === "notifications" && (
            <StudentNotificationsTab
              notifications={notifications}
              unreadCount={unreadNotificationsCount}
              apiBase={API_BASE}
              error={notificationsError}
              onRefresh={() => loadAll()}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === "help" && (
            <StudentSupportTab
              apiBase={API_BASE}
              initialSubject={supportPrefill.subject}
              initialCategory={supportPrefill.category}
            />
          )}
        </>
      )}
    </PortalShell>
  );
}
