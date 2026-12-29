"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import styles from "../login/login.module.css";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmittedMessage(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Unable to process recovery request.");
        return;
      }
      setSubmittedMessage(
        data.message ??
          "If an active account matches that email, password reset instructions have been prepared."
      );
      setEmail("");
    } catch {
      setError("Network error while sending request. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.authShell} style={{ gridTemplateColumns: "1fr", maxWidth: "520px" }}>
          <section className={styles.formPanel} aria-labelledby="forgot-heading">
            <p className={styles.eyebrow}>Account Recovery</p>
            <h1 id="forgot-heading" className={styles.title}>
              Forgot your password?
            </h1>
            <p className={styles.subtitle}>
              Enter your registered KSDF email address to request a single-use password reset link.
            </p>

            {submittedMessage ? (
              <div className={styles.accountBox} role="status">
                <span className={styles.successBadge}>Request Received</span>
                <p style={{ margin: 0, fontSize: "14.5px", lineHeight: 1.55 }}>
                  {submittedMessage}
                </p>
                <Link href="/login" className={styles.portalJumpBtn}>
                  <span>Back to Sign in</span>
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
                  <label htmlFor="forgot-email" className={styles.label}>
                    Registered Email Address
                  </label>
                  <div className={styles.inputWrap}>
                    <span className={`material-symbols-outlined ${styles.inputIcon}`} aria-hidden="true">
                      mail
                    </span>
                    <input
                      id="forgot-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                      placeholder="you@ksdf.org"
                      className={styles.input}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !email.trim()}
                  className={styles.submitBtn}
                >
                  <span>{loading ? "Sending..." : "Request Reset Link"}</span>
                </button>
              </form>
            )}

            <p className={styles.helpNote}>
              <span>Remembered your password?</span>
              <Link href="/login" className={styles.helpLink}>
                ← Back to Sign in
              </Link>
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
