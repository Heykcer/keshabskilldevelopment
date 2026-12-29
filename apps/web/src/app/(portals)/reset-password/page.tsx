"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import styles from "../login/login.module.css";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token || token.length < 20) {
      setTokenValid(false);
      setValidating(false);
      return;
    }
    fetch(`${API_BASE_URL}/api/v1/auth/reset-password?token=${encodeURIComponent(token)}`)
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        setTokenValid(r.ok && d.valid === true);
      })
      .catch(() => setTokenValid(false))
      .finally(() => setValidating(false));
  }, [token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Unable to reset password.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error while resetting password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={styles.formPanel} aria-labelledby="reset-heading">
      <p className={styles.eyebrow}>Account Recovery</p>
      <h1 id="reset-heading" className={styles.title}>
        Set a new password
      </h1>

      {validating ? (
        <p className={styles.subtitle}>Validating your reset link...</p>
      ) : done ? (
        <div className={styles.accountBox} role="status">
          <span className={styles.successBadge}>Password Updated</span>
          <p style={{ margin: 0, fontSize: "14.5px" }}>
            Your password has been updated and previous sessions were signed out.
          </p>
          <Link href="/login" className={styles.portalJumpBtn}>
            <span>Sign in with new password</span>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>
      ) : !tokenValid ? (
        <div className={styles.accountBox} role="alert">
          <div className={styles.errorBox}>
            <span>This password reset link is invalid, expired, or already used.</span>
          </div>
          <Link href="/forgot-password" className={styles.portalJumpBtn}>
            <span>Request a new reset link</span>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {error && (
            <div className={styles.errorBox} role="alert">
              <span>{error}</span>
            </div>
          )}

          <div className={styles.field}>
            <label htmlFor="reset-password" className={styles.label}>
              New Password (min 8 characters)
            </label>
            <div className={styles.inputWrap}>
              <span className={`material-symbols-outlined ${styles.inputIcon}`} aria-hidden="true">
                lock
              </span>
              <input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="reset-confirm" className={styles.label}>
              Confirm New Password
            </label>
            <div className={styles.inputWrap}>
              <span className={`material-symbols-outlined ${styles.inputIcon}`} aria-hidden="true">
                lock
              </span>
              <input
                id="reset-confirm"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                className={styles.input}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !password || !confirmPassword}
            className={styles.submitBtn}
          >
            <span>{loading ? "Updating..." : "Update Password"}</span>
          </button>
        </form>
      )}
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.authShell} style={{ gridTemplateColumns: "1fr", maxWidth: "520px" }}>
          <Suspense fallback={<section className={styles.formPanel}><p>Loading...</p></section>}>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
