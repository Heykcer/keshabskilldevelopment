"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { PortalShell } from "../../components/portal/PortalShell";
import styles from "../../components/portal/portal.module.css";

interface Branch {
  id: string;
  code: string;
  name: string;
  active: boolean;
  admission_enabled: boolean;
  created_at: string;
}

interface Course {
  id: string;
  slug: string;
  title: string;
  published: boolean;
  created_at: string;
}

interface AuditEvent {
  id: string;
  actor: string;
  action: string;
  target: string;
  at_time: string;
}

interface HqDashboardData {
  branches: Branch[];
  courses: Course[];
  recentAuditEvents: AuditEvent[];
}

const NAV_ITEMS = [
  { label: "Overview", href: "/hq", active: true },
  { label: "Course Publishing", href: "/hq#publishing" },
  { label: "Branches", href: "/hq#branches" },
  { label: "Partner Applications", href: "/hq#partners", badge: "3" },
  { label: "Staff & RBAC", href: "/hq#rbac" },
  { label: "Audit Events", href: "/hq#audit" },
  { label: "CMS Revisions", href: "/hq#cms" },
];

export default function HeadOfficePortalPage() {
  const [dashboard, setDashboard] = useState<HqDashboardData | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [loading, setLoading] = useState(true);

  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [published, setPublished] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const apiBase =
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4100";

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/api/v1/hq/dashboard`, {
        credentials: "include",
      });
      if (res.status === 401) {
        setAuthRequired(true);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as HqDashboardData;
        setDashboard(data);
        setAuthRequired(false);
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

  async function handleCreateCourse(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${apiBase}/api/v1/hq/courses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          slug: slug.trim(),
          title: title.trim(),
          published,
        }),
      });

      if (res.status === 201) {
        setSlug("");
        setTitle("");
        setPublished(false);
        setFormSuccess("Course created successfully.");
        await loadDashboard();
        return;
      }

      if (res.status === 409) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setFormError(data?.error ?? "Course slug already exists.");
        return;
      }

      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setFormError(data?.error ?? `Failed to create course (${res.status}).`);
    } catch {
      setFormError("Network error while creating course.");
    } finally {
      setSubmitting(false);
    }
  }

  const branches = dashboard?.branches ?? [];
  const courses = dashboard?.courses ?? [];
  const recentAuditEvents = dashboard?.recentAuditEvents ?? [];
  const publishedCount = courses.filter((c) => c.published).length;
  const activeBranchesCount = branches.filter((b) => b.active).length;

  return (
    <PortalShell
      role="hq"
      title="Head Office (HQ) Portal"
      subtitle="Course & edition publishing, partner applications, staff RBAC, audit events & CMS revisions"
      navItems={NAV_ITEMS}
    >
      {authRequired && (
        <div className={styles.card}>
          <p style={{ margin: 0, fontWeight: 600 }}>
            Sign in to load live data
          </p>
        </div>
      )}
      {!loading && dashboard && (
        <div className={styles.card}>
          <p style={{ margin: 0, fontWeight: 600 }}>
            Live HQ dashboard connected
          </p>
        </div>
      )}
      <section className={styles.kpiGrid}>
        <div className={styles.card}>
          <div className={styles.kpiLabel}>Published Courses</div>
          <div className={styles.kpiValue}>
            {dashboard ? publishedCount : "14"}
          </div>
          <div className={styles.kpiHint}>
            {dashboard
              ? `${courses.length} total courses`
              : "Across 6 active branches"}
          </div>
        </div>
        <div className={styles.card}>
          <div className={styles.kpiLabel}>Active Branches</div>
          <div className={styles.kpiValue}>
            {dashboard ? activeBranchesCount : "6"}
          </div>
          <div className={styles.kpiHint}>
            {dashboard
              ? `${branches.length} total branches`
              : "Pending HQ compliance review"}
          </div>
        </div>
        <div className={styles.card}>
          <div className={styles.kpiLabel}>Active Staff &amp; Roles</div>
          <div className={styles.kpiValue}>48</div>
          <div className={styles.kpiHint}>5 RBAC role tiers enforced</div>
        </div>
        <div className={styles.card}>
          <div className={styles.kpiLabel}>Audit Events</div>
          <div className={styles.kpiValue}>
            {dashboard ? recentAuditEvents.length : "129"}
          </div>
          <div className={styles.kpiHint}>
            {dashboard ? "Recent HQ activity" : "0 critical policy alerts"}
          </div>
        </div>
      </section>

      <section id="publishing" className={styles.card}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Course &amp; Edition Publishing</h2>
        </div>

        <form
          onSubmit={handleCreateCourse}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "0.75rem",
            alignItems: "end",
            marginBottom: "1rem",
            padding: "0.75rem",
            borderRadius: "8px",
            border: "1px solid rgba(15, 23, 42, 0.1)",
          }}
        >
          <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem", fontSize: "0.875rem" }}>
            <span>Course Slug</span>
            <input
              type="text"
              required
              pattern="[a-z0-9-]{2,120}"
              placeholder="e.g. full-stack-web"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              style={{
                padding: "0.5rem 0.625rem",
                borderRadius: "6px",
                border: "1px solid rgba(15, 23, 42, 0.2)",
              }}
            />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem", fontSize: "0.875rem" }}>
            <span>Course Title</span>
            <input
              type="text"
              required
              minLength={2}
              maxLength={200}
              placeholder="e.g. Full-Stack Web Development"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                padding: "0.5rem 0.625rem",
                borderRadius: "6px",
                border: "1px solid rgba(15, 23, 42, 0.2)",
              }}
            />
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", paddingBottom: "0.5rem" }}>
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            <span>Published</span>
          </label>
          <div>
            <button
              type="submit"
              className={styles.buttonPrimary}
              disabled={submitting}
            >
              {submitting ? "Creating..." : "Create Course"}
            </button>
          </div>
        </form>

        {formError && (
          <p style={{ color: "#b91c1c", margin: "0 0 0.75rem", fontSize: "0.875rem", fontWeight: 600 }}>
            {formError}
          </p>
        )}
        {formSuccess && (
          <p style={{ color: "#047857", margin: "0 0 0.75rem", fontSize: "0.875rem", fontWeight: 600 }}>
            {formSuccess}
          </p>
        )}

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Course</th>
                <th>Slug</th>
                <th>Created</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {dashboard ? (
                courses.length > 0 ? (
                  courses.map((course) => (
                    <tr key={course.id}>
                      <td>{course.title}</td>
                      <td>{course.slug}</td>
                      <td>{new Date(course.created_at).toLocaleDateString()}</td>
                      <td>
                        <span
                          className={`${styles.badge} ${
                            course.published
                              ? styles.badgeEmerald
                              : styles.badgeSaffron
                          }`}
                        >
                          {course.published ? "Published" : "Draft"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4}>No courses found.</td>
                  </tr>
                )
              ) : (
                <>
                  <tr>
                    <td>Full-Stack Web Development</td>
                    <td>full-stack-web-development</td>
                    <td>2026-Q2</td>
                    <td>
                      <span className={`${styles.badge} ${styles.badgeEmerald}`}>
                        Published
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td>Cloud &amp; DevOps Foundations</td>
                    <td>cloud-devops-foundations</td>
                    <td>2026-Q3</td>
                    <td>
                      <span className={`${styles.badge} ${styles.badgeSaffron}`}>
                        Draft
                      </span>
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section id="branches" className={styles.card}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Branches</h2>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Admissions</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {dashboard ? (
                branches.length > 0 ? (
                  branches.map((branch) => (
                    <tr key={branch.id}>
                      <td>{branch.code}</td>
                      <td>{branch.name}</td>
                      <td>{branch.admission_enabled ? "Open" : "Closed"}</td>
                      <td>
                        <span
                          className={`${styles.badge} ${
                            branch.active
                              ? styles.badgeEmerald
                              : styles.badgeSaffron
                          }`}
                        >
                          {branch.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4}>No branches found.</td>
                  </tr>
                )
              ) : (
                <tr>
                  <td>DHK-01</td>
                  <td>Dhaka Central</td>
                  <td>Open</td>
                  <td>
                    <span className={`${styles.badge} ${styles.badgeEmerald}`}>
                      Active
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className={styles.gridTwo}>
        <section id="partners" className={styles.card}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Partner Applications</h2>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Organization</th>
                  <th>District</th>
                  <th>Stage</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Sylhet Technical Trust</td>
                  <td>Sylhet</td>
                  <td>
                    <span className={`${styles.badge} ${styles.badgeSaffron}`}>
                      Site Inspection
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>Rajshahi Youth Skill Hub</td>
                  <td>Rajshahi</td>
                  <td>
                    <span className={`${styles.badge} ${styles.badgeNavy}`}>
                      MOU Review
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="rbac" className={styles.card}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Staff &amp; RBAC Overview</h2>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Assigned</th>
                  <th>Scope</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>HQ Admin</td>
                  <td>4</td>
                  <td>Global</td>
                </tr>
                <tr>
                  <td>Branch Manager</td>
                  <td>6</td>
                  <td>Branch-scoped</td>
                </tr>
                <tr>
                  <td>Instructor</td>
                  <td>38</td>
                  <td>Batch-scoped</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className={styles.gridTwo}>
        <section id="audit" className={styles.card}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Recent Audit Events</h2>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Actor</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {dashboard ? (
                  recentAuditEvents.length > 0 ? (
                    recentAuditEvents.map((event) => (
                      <tr key={event.id}>
                        <td>
                          {event.action} ({event.target})
                        </td>
                        <td>{event.actor}</td>
                        <td>{new Date(event.at_time).toLocaleString()}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3}>No recent audit events.</td>
                    </tr>
                  )
                ) : (
                  <>
                    <tr>
                      <td>edition.published (2026-Q2)</td>
                      <td>hq.admin@ksdf.org</td>
                      <td>2026-04-04 09:14</td>
                    </tr>
                    <tr>
                      <td>rbac.role_updated (Branch Manager)</td>
                      <td>ops.lead@ksdf.org</td>
                      <td>2026-04-03 17:42</td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section id="cms" className={styles.card}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>CMS Revisions</h2>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Page</th>
                  <th>Revision</th>
                  <th>State</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>/admissions</td>
                  <td>rev-42</td>
                  <td>
                    <span className={`${styles.badge} ${styles.badgeEmerald}`}>
                      Live
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>/courses/web-dev</td>
                  <td>rev-19</td>
                  <td>
                    <span className={`${styles.badge} ${styles.badgeSaffron}`}>
                      Scheduled
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </PortalShell>
  );
}
