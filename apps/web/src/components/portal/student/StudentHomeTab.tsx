import styles from "../portal.module.css";

export interface DashboardEnrollment {
  id: string;
  course_id: string;
  course_title: string;
  course_description: string | null;
  branch_id: string;
  branch_name: string;
  batch_id: string | null;
  enrolled_at: string;
  status: string;
}

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attended: number;
  percentage: number | null;
}

export interface UpcomingClassItem {
  id: string;
  session_date: string | null;
  start_time: string | null;
  end_time: string | null;
  room: string | null;
  status: string;
  course_title: string;
  branch_name: string;
  batch_id: string | null;
  trainer_name: string | null;
}

export interface NextExamItem {
  id: string;
  title: string;
  exam_date: string | null;
  start_time: string | null;
  end_time: string | null;
  venue: string | null;
  exam_status: string;
  course_title: string;
}

export interface NotificationSummary {
  id: string;
  category: string;
  title: string;
  body: string;
  link_tab: string | null;
  created_at: string;
  is_read: boolean;
}

interface StudentHomeTabProps {
  studentName: string | null;
  studentNumber: string | null;
  studentEmail: string;
  activeEnrollment: DashboardEnrollment | null;
  registrationsCount: number;
  enrollmentsCount: number;
  validCertificatesCount: number;
  attendanceSummary: AttendanceSummary;
  upcomingClasses: UpcomingClassItem[];
  nextExam: NextExamItem | null;
  recentNotifications: NotificationSummary[];
  unreadNotificationsCount: number;
  onNavigate: (tab: string) => void;
}

function formatDate(d: string | null): string {
  if (!d) return "Date TBA";
  const parsed = new Date(d.includes("T") ? d : `${d}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return d;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function StudentHomeTab({
  studentName,
  studentNumber,
  studentEmail,
  activeEnrollment,
  registrationsCount,
  enrollmentsCount,
  validCertificatesCount,
  attendanceSummary,
  upcomingClasses,
  nextExam,
  recentNotifications,
  unreadNotificationsCount,
  onNavigate,
}: StudentHomeTabProps) {
  const displayName = studentName?.trim() || studentEmail;

  return (
    <div className={styles.stack}>
      <section className={styles.heroBanner}>
        <span className={styles.heroBadge}>
          {studentNumber ? `Student ID: ${studentNumber}` : "KSDF Learner"}
        </span>
        <h2 className={styles.heroTitle}>Welcome, {displayName}</h2>
        <p className={styles.heroDesc}>
          {activeEnrollment
            ? `${activeEnrollment.course_title} · ${activeEnrollment.branch_name} · ${
                activeEnrollment.batch_id
                  ? `Batch ${activeEnrollment.batch_id.slice(0, 8)}`
                  : "Batch pending"
              } · ${activeEnrollment.status === "active" ? "Active" : "Awaiting Batch"}`
            : registrationsCount > 0
              ? `You have ${registrationsCount} application${registrationsCount === 1 ? "" : "s"} in progress.`
              : "Explore published courses and submit your application to get started."}
        </p>
        <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.25rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className={styles.btnAccent}
            onClick={() => onNavigate(activeEnrollment ? "schedule" : "applications")}
          >
            <span>{activeEnrollment ? "View Schedule" : "Track Applications"}</span>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
              arrow_forward
            </span>
          </button>
          <button
            type="button"
            className={styles.btnGhostLight}
            onClick={() => onNavigate(activeEnrollment ? "learning" : "profile")}
          >
            {activeEnrollment ? "My Learning" : "My Profile"}
          </button>
        </div>
      </section>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Attendance</div>
          <div className={styles.kpiValue}>
            {attendanceSummary.percentage !== null
              ? `${attendanceSummary.percentage}%`
              : "—"}
          </div>
          <p className={styles.muted} style={{ margin: "0.35rem 0 0" }}>
            {attendanceSummary.total > 0
              ? `Present: ${attendanceSummary.present + attendanceSummary.late} · Absent: ${attendanceSummary.absent}`
              : "No attendance recorded yet"}
          </p>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Active Enrollments</div>
          <div className={styles.kpiValue}>{enrollmentsCount}</div>
          <p className={styles.muted} style={{ margin: "0.35rem 0 0" }}>
            Applications: {registrationsCount}
          </p>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Valid Certificates</div>
          <div className={styles.kpiValue}>{validCertificatesCount}</div>
          <p className={styles.muted} style={{ margin: "0.35rem 0 0" }}>
            Unread Alerts: {unreadNotificationsCount}
          </p>
        </div>
      </div>

      {activeEnrollment && (
        <section className={styles.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
            <h3 style={{ margin: 0 }}>Course Overview</h3>
            <span className={styles.badge}>
              {activeEnrollment.status === "active" ? "Active" : "Awaiting Batch"}
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginTop: "1rem" }}>
            <div>
              <div className={styles.kpiLabel}>Course</div>
              <strong>{activeEnrollment.course_title}</strong>
            </div>
            <div>
              <div className={styles.kpiLabel}>Centre</div>
              <strong>{activeEnrollment.branch_name}</strong>
            </div>
            <div>
              <div className={styles.kpiLabel}>Batch</div>
              <strong>
                {activeEnrollment.batch_id
                  ? activeEnrollment.batch_id.slice(0, 8).toUpperCase()
                  : "Pending Assignment"}
              </strong>
            </div>
          </div>
        </section>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "20px" }}>
        <section className={styles.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <h3 style={{ margin: 0 }}>Upcoming Classes</h3>
            <button type="button" className={styles.btnSecondary} onClick={() => onNavigate("schedule")}>
              View All
            </button>
          </div>
          {upcomingClasses.length === 0 ? (
            <p className={styles.muted} style={{ margin: 0 }}>
              No upcoming classes scheduled yet.
            </p>
          ) : (
            <div className={styles.stack} style={{ gap: "0.75rem" }}>
              {upcomingClasses.slice(0, 3).map((cls) => (
                <div key={cls.id} style={{ borderBottom: "1px solid rgba(197,198,208,0.5)", paddingBottom: "0.6rem" }}>
                  <strong>{cls.course_title}</strong>
                  <p className={styles.muted} style={{ margin: "0.2rem 0 0", fontSize: "0.85rem" }}>
                    {[
                      formatDate(cls.session_date),
                      cls.start_time
                        ? `${cls.start_time}${cls.end_time ? `–${cls.end_time}` : ""}`
                        : "",
                      cls.room ? `Room ${cls.room}` : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className={styles.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <h3 style={{ margin: 0 }}>Next Exam</h3>
            <button type="button" className={styles.btnSecondary} onClick={() => onNavigate("exams")}>
              Exams
            </button>
          </div>
          {nextExam ? (
            <div>
              <strong>{nextExam.title}</strong>
              <p className={styles.muted} style={{ margin: "0.3rem 0" }}>
                {nextExam.course_title} · {formatDate(nextExam.exam_date)}
                {nextExam.start_time ? ` · ${nextExam.start_time}` : ""}
              </p>
              <span className={`${styles.badge} ${styles.badgeSaffron}`}>
                {nextExam.exam_status}
              </span>
            </div>
          ) : (
            <p className={styles.muted} style={{ margin: 0 }}>
              No upcoming exam scheduled yet.
            </p>
          )}
        </section>
      </div>

      <section className={styles.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
          <h3 style={{ margin: 0 }}>
            Recent Notifications{" "}
            {unreadNotificationsCount > 0 ? (
              <span className={`${styles.badge} ${styles.badgeSaffron}`} style={{ marginLeft: "0.4rem" }}>
                {unreadNotificationsCount} unread
              </span>
            ) : null}
          </h3>
          <button type="button" className={styles.btnSecondary} onClick={() => onNavigate("notifications")}>
            View All Notifications
          </button>
        </div>
        {recentNotifications.length === 0 ? (
          <p className={styles.muted} style={{ margin: 0 }}>
            No notifications yet.
          </p>
        ) : (
          <div className={styles.stack} style={{ gap: "0.75rem" }}>
            {recentNotifications.slice(0, 3).map((n) => (
              <div key={n.id} style={{ borderBottom: "1px solid rgba(197,198,208,0.5)", paddingBottom: "0.6rem" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
                  <strong>{n.title}</strong>
                  <span className={`${styles.badge} ${n.is_read ? "" : styles.badgeSaffron}`}>
                    {n.is_read ? "Read" : "Unread"}
                  </span>
                </div>
                <p className={styles.muted} style={{ margin: "0.2rem 0 0", fontSize: "0.85rem" }}>
                  {n.body}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
