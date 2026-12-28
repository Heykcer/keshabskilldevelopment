"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "@/components/home/homepage.module.css";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/courses", label: "Courses" },
  { href: "/centers", label: "Training Centers" },
  { href: "/inquire", label: "Admissions" },
  { href: "/inquire", label: "Contact" },
  { href: "/login", label: "Student Portal" },
];

export function Navbar() {
  const pathname = usePathname();
  const isHeroHeader =
    pathname === "/" ||
    pathname === "/about" ||
    pathname === "/courses" ||
    pathname === "/centers" ||
    pathname === "/inquire";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const solid = !isHeroHeader || scrolled;

  return (
    <header
      id="site-header"
      className={`${styles.header} ${solid ? styles.headerScrolled : ""}`}
    >
      <div className={styles.headerInner}>
        <Link href="/" className={styles.brandLink}>
          <img
            src="/images/stitch/company-original-logo-1df8b0.jpg"
            alt="Keshab Skill Development Foundation Official Logo"
            className={styles.brandLogo}
          />
          <div className={styles.brandTextCol}>
            <span
              className={`${styles.brandTitle} ${
                solid ? styles.brandTitleScrolled : ""
              }`}
            >
              <span className={styles.brandTitleDesktop}>Keshab Skill Development</span>
              <span className={styles.brandTitleMobile}>Keshab Skill Dev.</span>
            </span>
            <span
              className={`${styles.brandSub} ${
                solid ? styles.brandSubScrolled : ""
              }`}
            >
              Empower · Educate · Evolve
            </span>
          </div>
        </Link>

        <nav aria-label="Primary Navigation" className={styles.navLinks}>
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.label === "Home"
                ? pathname === "/"
                : item.label !== "Contact" && pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`${styles.navLink} ${
                  solid ? styles.navLinkScrolled : ""
                } ${
                  isActive
                    ? solid
                      ? styles.navLinkActiveScrolled
                      : styles.navLinkActive
                    : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.navActions}>
          <Link href="/inquire" className={styles.navApplyBtn}>
            Apply Now
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={styles.mobileMenuBtn}
          >
            <span
              className={`material-symbols-outlined ${styles.mobileMenuIcon} ${
                mobileOpen ? styles.mobileMenuIconOpen : ""
              }`}
              style={{ fontSize: 20 }}
              aria-hidden="true"
            >
              {mobileOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      <div
        className={`${styles.mobileBackdrop} ${
          mobileOpen ? styles.mobileBackdropOpen : ""
        }`}
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
      />

      <nav
        id="mobile-nav-drawer"
        aria-label="Mobile Navigation"
        aria-hidden={!mobileOpen}
        className={`${styles.mobileDrawer} ${
          mobileOpen ? styles.mobileDrawerOpen : ""
        }`}
      >
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            tabIndex={mobileOpen ? 0 : -1}
            onClick={() => setMobileOpen(false)}
            className={`${styles.mobileDrawerLink} ${
              pathname === item.href && item.label !== "Contact"
                ? styles.mobileDrawerLinkActive
                : ""
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
