"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PortalShell } from "@/components/portal/PortalShell";
import styles from "@/components/portal/portal.module.css";
import {
  HqOverviewTab,
  type HqOverviewStats,
} from "@/components/portal/hq/HqOverviewTab";
import {
  HqCoursesTab,
  type HqCourseRow,
} from "@/components/portal/hq/HqCoursesTab";
import {
  HqBranchesTab,
  type HqBranchRow,
} from "@/components/portal/hq/HqBranchesTab";
import {
  HqAuditTab,
  type HqAuditRow,
} from "@/components/portal/hq/HqAuditTab";
import { HqNetworkTab } from "@/components/portal/hq/HqNetworkTab";
import { HqWorkforceTab } from "@/components/portal/hq/HqWorkforceTab";
import { HqCredentialsTab } from "@/components/portal/hq/HqCredentialsTab";
import { HqCmsTab } from "@/components/portal/hq/HqCmsTab";
import { HqCrmTab } from "@/components/portal/hq/HqCrmTab";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

const ALL_TABS = [
  { id: "overview", label: "Overview", roles: ["*"] },
  {
    id: "branches",
    label: "Branches & Students",
    roles: ["hq_admin", "admin", "hq_academic", "hq_academics", "hq_operations", "hq_auditor"],
  },
  {
    id: "network",
    label: "Network & Partners",
    roles: ["hq_admin", "admin", "hq_operations", "hq_auditor"],
  },
  {
    id: "crm",
    label: "CRM Leads",
    roles: ["hq_admin", "admin", "hq_operations", "hq_auditor"],
  },
  {
    id: "courses",
    label: "Courses & Curriculum",
    roles: ["hq_admin", "admin", "hq_academic", "hq_academics", "hq_auditor"],
  },
  {
    id: "workforce",
    label: "Workforce & RBAC",
    roles: ["hq_admin", "admin", "hq_workforce", "hq_hr", "hq_auditor"],
  },
  {
    id: "credentials",
    label: "Credentials",
    roles: ["hq_admin", "admin", "hq_credentials", "hq_exams", "hq_auditor"],
  },
  {
    id: "cms",
    label: "CMS",
    roles: ["hq_admin", "admin", "hq_cms", "hq_academics", "hq_auditor"],
  },
  {
    id: "audit",
    label: "Audit Log",
    roles: ["hq_admin", "admin", "hq_auditor"],
  },
] as const;

export default function HqPortalPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [apiOffline, setApiOffline] = useState(false);
  const [courses, setCourses] = useState<HqCourseRow[]>([]);
  const [branches, setBranches] = useState<HqBranchRow[]>([]);
  const [auditEvents, setAuditEvents] = useState<HqAuditRow[]>([]);
  const [stats, setStats] = useState<HqOverviewStats>({
    enrolled_students: 0,
    open_leads: 0,
    valid_certificates: 0,
    total_audit_events: 0,
  });

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/hq/dashboard`, {
        credentials: "include",
      });
      setApiOffline(false);
      if (res.status === 401 || res.status === 403) {
        setAuthRequired(true);
        if (res.status === 401) {
          window.location.replace("/hq/login");
        }
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setAuthRequired(false);
        setUserEmail(data.user?.email ?? "");
        setUserRoles(
          Array.isArray(data.roles)
            ? data.roles
            : (data.memberships ?? []).map((m: { role: string }) => m.role)
        );
        setCourses(data.courses ?? []);
        setBranches(data.branches ?? []);
        setAuditEvents(data.recentAuditEvents ?? []);
        if (data.stats) setStats(data.stats);
      }
    } catch {
      setApiOffline(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Real DB-derived tab visibility (no client-side role spoofing dropdown)
  const visibleTabs = useMemo(() => {
    if (userRoles.length === 0) return [ALL_TABS[0]];
    return ALL_TABS.filter((tab) => {
      const allowed: readonly string[] = tab.roles;
      return allowed.includes("*") || allowed.some((r) => userRoles.includes(r));
    });
  }, [userRoles]);

  const currentTab = visibleTabs.some((t) => t.id === activeTab)
    ? activeTab
    : "overview";

  const roleSummary =
    userRoles.length > 0
      ? userRoles
          .filter((r) => r.startsWith("hq_") || r === "admin")
          .map((r) =>
            r
              .split("_")
              .map((w) => (w === "hq" ? "HQ" : w.charAt(0).toUpperCase() + w.slice(1)))
              .join(" ")
          )
          .join(" · ")
      : "Verifying access";

  const rightRail = (
    <>
      <section className={styles.card}>
        <h3>Signed-In Account</h3>
        <p style={{ fontWeight: 600, margin: "0 0 0.25rem", wordBreak: "break-word" }}>
          {userEmail || "—"}
        </p>
        <p className={styles.muted} style={{ margin: 0 }}>
          {roleSummary}
        </p>
      </section>
      <section className={styles.card}>
        <h3>Governance</h3>
        <p className={styles.muted} style={{ margin: 0 }}>
          Access is derived strictly from your active database roles. All
          mutations are logged to the audit trail.
        </p>
      </section>
    </>
  );

  return (
    <PortalShell
      role="hq"
      title="Head Office Portal"
      subtitle={`Central Governance · ${roleSummary}`}
      navItems={visibleTabs.map((t) => ({
        label: t.label,
        href: `#${t.id}`,
        active: currentTab === t.id,
      }))}
      mobileBarItems={visibleTabs.slice(0, 4).map((t) => ({
        label: t.label.split(" ")[0],
        href: `#${t.id}`,
        active: currentTab === t.id,
      }))}
      onNavSelect={(href) => setActiveTab(href.replace(/^#/, ""))}
      rightRail={rightRail}
    >
      {apiOffline && (
        <div className={styles.card} style={{ marginBottom: "1rem" }}>
          <strong>Service temporarily unavailable</strong> — Unable to load live HQ data.
        </div>
      )}

      {authRequired && (
        <div className={styles.card} style={{ marginBottom: "1rem" }}>
          <strong>Sign in with an HQ account</strong> —{" "}
          <Link href="/hq/login">Go to HQ Sign in</Link>
        </div>
      )}

      {loading ? (
        <div className={styles.card}>
          <p className={styles.muted}>Loading Head Office console...</p>
        </div>
      ) : (
        <>
          {currentTab === "overview" && (
            <HqOverviewTab
              coursesCount={courses.length}
              branchesCount={branches.length}
              stats={stats}
              onNavigate={setActiveTab}
            />
          )}

          {currentTab === "branches" && (
            <HqBranchesTab
              apiBase={API_BASE}
              courses={courses}
              onRefresh={loadDashboard}
            />
          )}

          {currentTab === "network" && <HqNetworkTab apiBase={API_BASE} />}

          {currentTab === "crm" && (
            <HqCrmTab apiBase={API_BASE} branches={branches} />
          )}

          {currentTab === "courses" && (
            <HqCoursesTab
              branches={branches}
              apiBase={API_BASE}
              onRefresh={loadDashboard}
            />
          )}

          {currentTab === "workforce" && (
            <HqWorkforceTab apiBase={API_BASE} branches={branches} />
          )}

          {currentTab === "credentials" && (
            <HqCredentialsTab apiBase={API_BASE} />
          )}

          {currentTab === "cms" && (
            <HqCmsTab apiBase={API_BASE} onAuditRefresh={loadDashboard} />
          )}

          {currentTab === "audit" && (
            <HqAuditTab initialEvents={auditEvents} apiBase={API_BASE} />
          )}
        </>
      )}
    </PortalShell>
  );
}
