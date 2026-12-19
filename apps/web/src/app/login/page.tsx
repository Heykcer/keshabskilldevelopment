"use client";

import { FormEvent, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import styles from "./login.module.css";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4100";

interface AuthAccount {
  id?: string;
  email?: string;
  full_name?: string;
  name?: string;
  role?: string;
  roles?: string[];
  [key: string]: unknown;
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [account, setAccount] = useState<AuthAccount | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const loginResponse = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      if (!loginResponse.ok) {
        let message = "Sign-in failed. Please check your credentials.";
        try {
          const errData = (await loginResponse.json()) as {
            error?: string;
            message?: string;
          };
          message = errData.message ?? errData.error ?? message;
        } catch {
          // Ignore JSON parse errors on error responses
        }
        throw new Error(message);
      }

      const meResponse = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
        method: "GET",
        credentials: "include",
      });

      if (!meResponse.ok) {
        throw new Error(
          "Signed in, but failed to load your account profile."
        );
      }

      const meData = (await meResponse.json()) as {
        user?: AuthAccount;
        data?: AuthAccount;
      } & AuthAccount;

      const resolvedAccount: AuthAccount =
        meData.user ?? meData.data ?? meData;

      setAccount(resolvedAccount);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while signing in."
      );
    } finally {
      setLoading(false);
    }
  }

  const displayName =
    account?.full_name ?? account?.name ?? account?.email ?? "Signed-in User";
  const displayRoles = Array.isArray(account?.roles)
    ? account.roles.join(", ")
    : account?.role;

  return (
    <div className={styles.page}>
      <Navbar />

      <main className={styles.main}>
        <section className={styles.card} aria-labelledby="login-heading">
          <p className={styles.eyebrow}>KSDF Portal</p>
          <h1 id="login-heading" className={styles.title}>
            {account ? "Signed in" : "Sign in to your account"}
          </h1>
          <p className={styles.subtitle}>
            {account
              ? "Your session is active."
              : "Access the Keshab Skill Development Foundation operations and learning portal."}
          </p>

          {account ? (
            <div className={styles.accountBox}>
              <span className={styles.successBadge}>Authenticated</span>
              <div className={styles.accountDetails}>
                <div className={styles.accountRow}>
                  <span className={styles.accountKey}>Account</span>
                  <span className={styles.accountValue}>{displayName}</span>
                </div>
                {account.email && (
                  <div className={styles.accountRow}>
                    <span className={styles.accountKey}>Email</span>
                    <span className={styles.accountValue}>{account.email}</span>
                  </div>
                )}
                {displayRoles && (
                  <div className={styles.accountRow}>
                    <span className={styles.accountKey}>Role</span>
                    <span className={styles.accountValue}>{displayRoles}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              {error && (
                <div className={styles.errorBox} role="alert">
                  {error}
                </div>
              )}

              <div className={styles.field}>
                <label htmlFor="email" className={styles.label}>
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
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

              <div className={styles.field}>
                <label htmlFor="password" className={styles.label}>
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  placeholder="Enter your password"
                  className={styles.input}
                />
              </div>

              <button
                type="submit"
                disabled={loading || !email || !password}
                className={styles.submitBtn}
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
