import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./portal.module.css";

export type PortalRole = "student" | "branch" | "hq";

export interface NavItem {
  label: string;
  href: string;
  active?: boolean;
  badge?: string;
}

interface PortalShellProps {
  role: PortalRole;
  title: string;
  subtitle: string;
  navItems: NavItem[];
  children: ReactNode;
}

const PORTAL_SWITCHES: { role: PortalRole; label: string; href: string }[] = [
  { role: "student", label: "Student", href: "/student" },
  { role: "branch", label: "Branch", href: "/branch" },
  { role: "hq", label: "Head Office", href: "/hq" },
];

export function PortalShell({
  role,
  title,
  subtitle,
  navItems,
  children,
}: PortalShellProps) {
  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <img
            src="/images/ksdf-seal.png"
            alt="KSDF Seal"
            className={styles.seal}
          />
          <div>
            <div className={styles.brandTitle}>KSDF Portal</div>
            <div className={styles.brandSub}>Skill Development Foundation</div>
          </div>
        </div>

        <nav className={styles.nav} aria-label="Portal navigation">
          {navItems.map((item) => (
            <Link
              key={item.href + item.label}
              href={item.href}
              className={`${styles.navItem} ${item.active ? styles.navItemActive : ""}`}
            >
              <span>{item.label}</span>
              {item.badge ? (
                <span className={`${styles.badge} ${styles.badgeSaffron}`}>
                  {item.badge}
                </span>
              ) : null}
            </Link>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <Link href="/" className={styles.signOutLink}>
            Sign Out
          </Link>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div>
            <h1 className={styles.pageTitle}>{title}</h1>
            <p className={styles.pageSubtitle}>{subtitle}</p>
          </div>

          <div className={styles.portalSwitcher} aria-label="Role switcher">
            <span className={styles.switchLabel}>Portal:</span>
            {PORTAL_SWITCHES.map((item) => (
              <Link
                key={item.role}
                href={item.href}
                className={`${styles.switchPill} ${
                  item.role === role ? styles.switchPillActive : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </header>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
