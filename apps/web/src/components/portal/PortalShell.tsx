"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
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
  onNavSelect?: (href: string) => void;
  rightRail?: ReactNode;
  mobileBarItems?: NavItem[];
  showPortalSwitcher?: boolean;
  headerExtra?: ReactNode;
  children: ReactNode;
}

const PORTAL_SWITCHES: { role: PortalRole; label: string; href: string }[] = [
  { role: "student", label: "Student", href: "/student" },
  { role: "branch", label: "Branch", href: "/branch" },
];

function getNavIcon(href: string): string {
  const key = href.replace("#", "").toLowerCase();
  if (key === "home" || key === "today" || key === "overview") return "dashboard";
  if (key === "applications" || key === "admissions") return "assignment";
  if (key === "learning" || key === "courses") return "menu_book";
  if (key === "schedule" || key === "batches") return "calendar_month";
  if (key === "attendance" || key === "classroom") return "fact_check";
  if (key === "exams") return "quiz";
  if (key === "results") return "analytics";
  if (key === "certificates" || key === "credentials") return "verified";
  if (key === "profile") return "person";
  if (key === "notifications") return "notifications";
  if (key === "help") return "help";
  if (key === "crm") return "groups";
  if (key === "staff" || key === "workforce") return "badge";
  if (key === "branches") return "apartment";
  if (key === "network") return "hub";
  if (key === "cms") return "web";
  if (key === "audit") return "history";
  return "chevron_right";
}

export function PortalShell({
  role,
  title,
  subtitle,
  navItems,
  onNavSelect,
  rightRail,
  mobileBarItems,
  showPortalSwitcher = true,
  headerExtra,
  children,
}: PortalShellProps) {
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sheetOpen]);

  async function handleSignOut() {
    const endpoint =
      role === "hq" ? "/api/v1/auth/hq/logout" : "/api/v1/auth/logout";
    const destination = role === "hq" ? "/hq/login" : "/login";
    try {
      await fetch(endpoint, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Redirect regardless so user exits cleanly
    }
    window.location.href = destination;
  }

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link href="/" className={styles.brand}>
          <img
            src="/images/stitch/company-original-logo-1df8b0.jpg"
            alt="KSDF Seal"
            className={styles.brandSeal}
          />
          <div>
            <div className={styles.brandTitle}>KSDF Portal</div>
            <div className={styles.brandSub}>Empower · Educate · Evolve</div>
          </div>
        </Link>

        <nav className={styles.nav} aria-label="Portal navigation">
          {navItems.map((item) => {
            const icon = getNavIcon(item.href);
            return onNavSelect ? (
              <button
                key={item.href + item.label}
                type="button"
                onClick={() => onNavSelect(item.href)}
                className={`${styles.navItem} ${
                  item.active ? styles.navItemActive : ""
                }`}
              >
                <span className={styles.navItemLeft}>
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 19 }}
                    aria-hidden="true"
                  >
                    {icon}
                  </span>
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span className={`${styles.badge} ${styles.badgeSaffron}`}>
                    {item.badge}
                  </span>
                ) : null}
              </button>
            ) : (
              <Link
                key={item.href + item.label}
                href={item.href}
                className={`${styles.navItem} ${
                  item.active ? styles.navItemActive : ""
                }`}
              >
                <span className={styles.navItemLeft}>
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 19 }}
                    aria-hidden="true"
                  >
                    {icon}
                  </span>
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span className={`${styles.badge} ${styles.badgeSaffron}`}>
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <Link href="/" className={styles.signOutLink}>
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 18 }}
              aria-hidden="true"
            >
              public
            </span>
            <span>Public Website</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className={styles.signOutLink}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 18 }}
              aria-hidden="true"
            >
              logout
            </span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div>
            <h1 className={styles.pageTitle}>{title}</h1>
            <p className={styles.pageSubtitle}>{subtitle}</p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            {headerExtra}
            {role === "hq" ? (
              <span className={`${styles.badge} ${styles.badgeSaffron}`}>
                HQ Isolated Session
              </span>
            ) : showPortalSwitcher ? (
              <div className={styles.portalSwitcher} aria-label="Role switcher">
                <span className={styles.switchLabel}>Portal</span>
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
            ) : null}
          </div>
        </header>

        <main className={styles.content}>
          {rightRail ? (
            <div className={styles.contentGrid}>
              <div>{children}</div>
              <aside className={styles.rightRail} aria-label="Upcoming dates and notices">{rightRail}</aside>
            </div>
          ) : (
            children
          )}
        </main>

        {mobileBarItems && onNavSelect ? (
          <>
            <nav
              className={styles.mobileBottomBar}
              aria-label="Mobile navigation"
            >
              {mobileBarItems.slice(0, 4).map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    setSheetOpen(false);
                    onNavSelect(item.href);
                  }}
                  className={`${styles.mobileBarBtn} ${
                    item.active ? styles.mobileBarBtnActive : ""
                  }`}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 20 }}
                    aria-hidden="true"
                  >
                    {getNavIcon(item.href)}
                  </span>
                  <span>{item.label}</span>
                </button>
              ))}
              <button
                type="button"
                aria-expanded={sheetOpen}
                aria-controls="portal-mobile-sheet"
                onClick={() => setSheetOpen((prev) => !prev)}
                className={`${styles.mobileBarBtn} ${
                  sheetOpen ? styles.mobileBarBtnActive : ""
                }`}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 20 }}
                  aria-hidden="true"
                >
                  menu
                </span>
                <span>More</span>
              </button>
            </nav>

            <div
              className={`${styles.mobileSheetBackdrop} ${
                sheetOpen ? styles.mobileSheetBackdropOpen : ""
              }`}
              aria-hidden="true"
              onClick={() => setSheetOpen(false)}
            />

            <div
              id="portal-mobile-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="All portal sections"
              aria-hidden={!sheetOpen}
              className={`${styles.mobileSheet} ${
                sheetOpen ? styles.mobileSheetOpen : ""
              }`}
            >
              <div className={styles.mobileSheetHeader}>
                <span className={styles.mobileSheetTitle}>{title}</span>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setSheetOpen(false)}
                  className={styles.mobileSheetClose}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 20 }}
                    aria-hidden="true"
                  >
                    close
                  </span>
                </button>
              </div>
              <div className={styles.mobileSheetList}>
                {navItems.map((item) => (
                  <button
                    key={`sheet-${item.href}-${item.label}`}
                    type="button"
                    tabIndex={sheetOpen ? 0 : -1}
                    onClick={() => {
                      onNavSelect(item.href);
                      setSheetOpen(false);
                    }}
                    className={`${styles.navItem} ${
                      item.active ? styles.navItemActive : ""
                    }`}
                  >
                    <span className={styles.navItemLeft}>
                      <span
                        className="material-symbols-outlined"
                        style={{ fontSize: 19 }}
                        aria-hidden="true"
                      >
                        {getNavIcon(item.href)}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span className={`${styles.badge} ${styles.badgeSaffron}`}>
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                ))}
                <div className={styles.sidebarFooter}>
                  <Link
                    href="/"
                    tabIndex={sheetOpen ? 0 : -1}
                    onClick={() => setSheetOpen(false)}
                    className={styles.signOutLink}
                  >
                    <span
                      className="material-symbols-outlined"
                      style={{ fontSize: 18 }}
                      aria-hidden="true"
                    >
                      public
                    </span>
                    <span>Public Website</span>
                  </Link>
                  <button
                    type="button"
                    tabIndex={sheetOpen ? 0 : -1}
                    onClick={handleSignOut}
                    className={styles.signOutLink}
                  >
                    <span
                      className="material-symbols-outlined"
                      style={{ fontSize: 18 }}
                      aria-hidden="true"
                    >
                      logout
                    </span>
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
