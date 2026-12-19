"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import styles from "@/components/home/homepage.module.css";

export default function VerifyPage() {
  const [code, setCode] = useState("");
  const [checked, setChecked] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setChecked(true);
  }

  return (
    <div className={styles.page}>
      <Navbar />
      <main>
        <section className={styles.section}>
          <div className={styles.container} style={{ maxWidth: "680px" }}>
            <div className={styles.sectionHeader}>
              <div>
                <h2>Verify a Certificate</h2>
                <p>
                  Enter the verification code printed on a KSDF completion
                  certificate.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className={styles.card}>
              <label htmlFor="cert-code" style={{ fontWeight: 600 }}>
                Certificate Verification Code
              </label>
              <input
                id="cert-code"
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setChecked(false);
                }}
                placeholder="e.g. KSDF-2026-0001"
                style={{
                  padding: "0.75rem 1rem",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "1rem",
                }}
              />
              <button type="submit" className={styles.btnPrimary}>
                Verify Certificate
              </button>

              {checked && (
                <p style={{ marginTop: "0.5rem", color: "#0f2744" }}>
                  No issued certificate found for <strong>{code.trim()}</strong>.
                  Public certificate lookup activates once HQ enables live
                  credential issuance.
                </p>
              )}
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
