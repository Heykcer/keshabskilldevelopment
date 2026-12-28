"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./hqLogin.module.css";

export default function HqLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/v1/auth/hq/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        throw new Error(data?.error ?? "Head Office sign-in failed.");
      }

      router.replace("/hq");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.accentTop} aria-hidden="true" />

      <section className={styles.card} aria-labelledby="hq-login-heading">
        <div className={styles.cardHeader}>
          <div className={styles.brandRow}>
            <img
              src="/images/stitch/company-original-logo-1df8b0.jpg"
              alt="KSDF Official Logo"
              className={styles.logo}
            />
            <div>
              <div className={styles.brandName}>KSDF Head Office</div>
              <div className={styles.brandSub}>Central Governance Console</div>
            </div>
          </div>

          <span className={styles.restrictedBadge}>
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 13 }}
              aria-hidden="true"
            >
              shield
            </span>
            Restricted · HQ Accounts Only
          </span>

          <div>
            <h1 id="hq-login-heading" className={styles.title}>
              Administrator Sign In
            </h1>
            <p className={styles.subtitle}>
              Isolated HQ session with full audit logging. Student and branch
              accounts are not permitted here.
            </p>
          </div>
        </div>

        <div className={styles.cardBody}>
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            {error && (
              <div className={styles.errorBox} role="alert">
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 18, flexShrink: 0 }}
                  aria-hidden="true"
                >
                  error
                </span>
                <span>{error}</span>
              </div>
            )}

            <div className={styles.field}>
              <label htmlFor="hq-email" className={styles.label}>
                HQ Email Address
              </label>
              <div className={styles.inputWrap}>
                <span
                  className={`material-symbols-outlined ${styles.inputIcon}`}
                  aria-hidden="true"
                >
                  mail
                </span>
                <input
                  id="hq-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  placeholder="email@example.com"
                  className={styles.input}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="hq-password" className={styles.label}>
                Password
              </label>
              <div className={styles.inputWrap}>
                <span
                  className={`material-symbols-outlined ${styles.inputIcon}`}
                  aria-hidden="true"
                >
                  lock
                </span>
                <input
                  id="hq-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  placeholder="Enter HQ password"
                  className={`${styles.input} ${styles.inputWithToggle}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className={styles.toggleBtn}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 20 }}
                    aria-hidden="true"
                  >
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !email || !password}
              className={styles.submitBtn}
            >
              <span>{loading ? "Verifying..." : "Sign in to Head Office"}</span>
              {!loading && (
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: 18 }}
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              )}
            </button>
          </form>

          <div className={styles.footerRow}>
            <span>All access attempts are audited.</span>
            <Link href="/" className={styles.backLink}>
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 16 }}
                aria-hidden="true"
              >
                arrow_back
              </span>
              Public Site
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
