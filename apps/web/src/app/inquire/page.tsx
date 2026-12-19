"use client";

import { useState, type FormEvent } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { COURSES, type DistrictName } from "@/data/publicCatalog";
import styles from "./inquire.module.css";

type EnquiryType = "Student" | "Partner";

interface FormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  interest?: string;
}

const DISTRICTS: DistrictName[] = ["Jajpur", "Cuttack", "Bhubaneswar"];

export default function InquirePage() {
  const [enquiryType, setEnquiryType] = useState<EnquiryType>("Student");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState<DistrictName>("Jajpur");
  const [interest, setInterest] = useState(COURSES[0].title);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function validate(): FormErrors {
    const nextErrors: FormErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter your full name (at least 2 characters).";
    }
    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 10 || digitsOnly.length > 12) {
      nextErrors.phone = "Please enter a valid 10-digit phone number.";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!interest.trim()) {
      nextErrors.interest = "Please select a program or partnership area.";
    }
    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4100";
      const response = await fetch(`${apiBase}/api/v1/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryType,
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          district,
          interest,
          message: message.trim(),
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "Unable to submit enquiry right now.");
      }

      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Unable to submit enquiry right now."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    setFullName("");
    setPhone("");
    setEmail("");
    setMessage("");
    setErrors({});
    setSubmitted(false);
  }

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.container}>
            <span className={styles.eyebrow}>Admissions &amp; Partnerships</span>
            <h1 className={styles.title}>Inquire With KSDF</h1>
            <p className={styles.subtitle}>
              Whether you are a student looking for upcoming batch dates or an
              organization exploring training partnerships, our team will
              respond within one working day.
            </p>
          </div>
        </section>

        <section className={styles.formSection}>
          <div className={`${styles.container} ${styles.layoutGrid}`}>
            <div className={styles.card}>
              {submitted ? (
                <div className={styles.successBox}>
                  <span className={styles.successBadge}>Enquiry Received</span>
                  <h2 className={styles.successTitle}>
                    Thank you, {fullName.trim()}!
                  </h2>
                  <p className={styles.successText}>
                    Your {enquiryType.toLowerCase()} enquiry for{" "}
                    <strong>{interest}</strong> ({district} center) has been
                    recorded. A KSDF counselor will reach out to{" "}
                    <strong>{phone.trim()}</strong> shortly.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className={styles.resetBtn}
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              ) : (
                <form className={styles.form} onSubmit={handleSubmit} noValidate>
                  <div className={styles.field}>
                    <span className={styles.label}>I am inquiring as a</span>
                    <div className={styles.typeToggle}>
                      <button
                        type="button"
                        className={`${styles.typeBtn} ${
                          enquiryType === "Student" ? styles.typeBtnActive : ""
                        }`}
                        onClick={() => {
                          setEnquiryType("Student");
                          setInterest(COURSES[0].title);
                        }}
                      >
                        Student / Applicant
                      </button>
                      <button
                        type="button"
                        className={`${styles.typeBtn} ${
                          enquiryType === "Partner" ? styles.typeBtnActive : ""
                        }`}
                        onClick={() => {
                          setEnquiryType("Partner");
                          setInterest("CSR / Institutional Partnership");
                        }}
                      >
                        Partner / Employer
                      </button>
                    </div>
                  </div>

                  <div className={styles.row}>
                    <div className={styles.field}>
                      <label htmlFor="fullName" className={styles.label}>
                        Full Name *
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        className={styles.input}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Subham Mohanty"
                      />
                      {errors.fullName && (
                        <p className={styles.errorText}>{errors.fullName}</p>
                      )}
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="phone" className={styles.label}>
                        Phone Number *
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        className={styles.input}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. 9876543210"
                      />
                      {errors.phone && (
                        <p className={styles.errorText}>{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className={styles.row}>
                    <div className={styles.field}>
                      <label htmlFor="email" className={styles.label}>
                        Email Address (Optional)
                      </label>
                      <input
                        id="email"
                        type="email"
                        className={styles.input}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                      />
                      {errors.email && (
                        <p className={styles.errorText}>{errors.email}</p>
                      )}
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="district" className={styles.label}>
                        Preferred Center District
                      </label>
                      <select
                        id="district"
                        className={styles.select}
                        value={district}
                        onChange={(e) =>
                          setDistrict(e.target.value as DistrictName)
                        }
                      >
                        {DISTRICTS.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="interest" className={styles.label}>
                      {enquiryType === "Student"
                        ? "Program of Interest *"
                        : "Partnership Area *"}
                    </label>
                    {enquiryType === "Student" ? (
                      <select
                        id="interest"
                        className={styles.select}
                        value={interest}
                        onChange={(e) => setInterest(e.target.value)}
                      >
                        {COURSES.map((course) => (
                          <option key={course.slug} value={course.title}>
                            {course.title} ({course.category})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <select
                        id="interest"
                        className={styles.select}
                        value={interest}
                        onChange={(e) => setInterest(e.target.value)}
                      >
                        <option value="CSR / Institutional Partnership">
                          CSR / Institutional Partnership
                        </option>
                        <option value="Campus Hiring & Placements">
                          Campus Hiring &amp; Placements
                        </option>
                        <option value="Equipment / Lab Sponsorship">
                          Equipment / Lab Sponsorship
                        </option>
                      </select>
                    )}
                    {errors.interest && (
                      <p className={styles.errorText}>{errors.interest}</p>
                    )}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="message" className={styles.label}>
                      Questions or Notes (Optional)
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      className={styles.textarea}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your preferred batch timing, educational background, or partnership goals."
                    />
                  </div>

                  {submitError && (
                    <p className={styles.errorText}>{submitError}</p>
                  )}

                  <button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Submitting..." : "Submit Enquiry"}
                  </button>
                </form>
              )}
            </div>

            <aside className={styles.infoCard}>
              <h2 className={styles.infoTitle}>What Happens Next?</h2>
              <p className={styles.infoText}>
                Our admissions and partnerships desk reviews every enquiry
                personally.
              </p>
              <ul className={styles.infoList}>
                <li>
                  <strong>Counseling Call:</strong> A center coordinator
                  confirms eligibility and upcoming batch dates.
                </li>
                <li>
                  <strong>Center Visit:</strong> You can tour the lab facilities
                  in Jajpur, Cuttack, or Bhubaneswar.
                </li>
                <li>
                  <strong>Enrollment:</strong> Complete document verification
                  and reserve your seat.
                </li>
              </ul>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
