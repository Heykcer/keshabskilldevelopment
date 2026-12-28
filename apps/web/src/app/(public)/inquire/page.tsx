"use client";

import { useRef, useState, type FormEvent } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GoldenHeroBand } from "@/components/public/GoldenHeroBand";
import { MotionReveal } from "@/components/home/MotionReveal";
import { COURSES, type DistrictName } from "@/data/publicCatalog";
import homeStyles from "@/components/home/homepage.module.css";
import styles from "@/components/public/innerPages.module.css";

type EnquiryType = "Student" | "Partner";

interface FormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
}

const CENTER_OPTIONS: Array<{ label: string; district: DistrictName }> = [
  { label: "Jajpur — Bidapada Flagship Center", district: "Jajpur" },
  { label: "Cuttack — Link Road Skill Hub", district: "Cuttack" },
  { label: "Bhubaneswar — Saheed Nagar Center", district: "Bhubaneswar" },
];

const QUALIFICATIONS = [
  "10th Pass / Matriculation",
  "12th Pass / +2",
  "ITI / Diploma",
  "Graduate / Pursuing Degree",
];

export default function InquirePage() {
  const fullNameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [enquiryType, setEnquiryType] = useState<EnquiryType>("Student");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [qualification, setQualification] = useState(QUALIFICATIONS[1]);
  const [district, setDistrict] = useState<DistrictName>("Jajpur");
  const [interest, setInterest] = useState(COURSES[0].title);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = "Please enter your full name (at least 2 characters).";
    }
    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 10 || digitsOnly.length > 12) {
      next.phone = "Please enter a valid 10-digit mobile number.";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (validationErrors.fullName) {
        fullNameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        fullNameRef.current?.focus({ preventScroll: true });
      } else if (validationErrors.phone) {
        phoneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        phoneRef.current?.focus({ preventScroll: true });
      } else if (validationErrors.email) {
        emailRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        emailRef.current?.focus({ preventScroll: true });
      }
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "";
      const response = await fetch(`${apiBase}/api/v1/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryType,
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          qualification,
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

  return (
    <div className={homeStyles.page}>
      <Navbar />
      <main className={homeStyles.main}>
        <GoldenHeroBand
          kicker="Admissions & Student Counseling"
          title={
            <>
              Start Your Skill Journey{" "}
              <span className={styles.saffron}>Today.</span>
            </>
          }
          lead="Submit your admission enquiry online. Our campus coordinator will call you within one working day to confirm batch availability and schedule a lab visit."
          aside={
            <div className={styles.heroCallCard}>
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 32, color: "#f58220" }}
                aria-hidden="true"
              >
                call
              </span>
              <div>
                <span className={styles.labelMonoTight} style={{ color: "#f58220" }}>
                  Admissions Helpline
                </span>
                <p
                  className={styles.titleMd}
                  style={{
                    color: "#ffffff",
                    marginTop: 2,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  +91 6728 240 112
                </p>
                <p className={styles.bodySm} style={{ color: "#dbe1ff" }}>
                  Mon–Sat · 9:00 AM – 6:00 PM
                </p>
              </div>
            </div>
          }
        />

        <section className={styles.sectionSurface}>
          <div className={`${styles.container} ${styles.inquireGrid}`}>
            {/* Left: Admission Enquiry Form */}
            <MotionReveal variant="up" className={styles.formCard}>
              <div className={styles.formHeader}>
                <span className={styles.labelMono} style={{ color: "#964900" }}>
                  {enquiryType === "Partner" ? "Partnership Desk" : "Application Form"}
                </span>
                <h2 className={styles.headlineLg}>
                  {enquiryType === "Partner"
                    ? "Partnership Enquiry"
                    : "Admission Enquiry"}
                </h2>
                <p className={styles.bodyMd} style={{ color: "#45464f" }}>
                  {enquiryType === "Partner"
                    ? "Tell us about your organization, training center proposal, or hiring collaboration."
                    : "Fill in your details below. No application fee is charged for counseling or campus visits."}
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className={styles.formGrid}>
                <div className={`${styles.formField} ${styles.formFieldFull}`}>
                  <span className={styles.formLabel}>I am inquiring as a</span>
                  <div className={styles.toggleRow} role="group" aria-label="Enquiry type">
                    {(["Student", "Partner"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={enquiryType === t}
                        onClick={() => {
                          setEnquiryType(t);
                          setQualification(
                            t === "Partner"
                              ? "Training Partner / Institute"
                              : QUALIFICATIONS[1]
                          );
                        }}
                        className={`${styles.toggleBtn} ${
                          enquiryType === t ? styles.toggleBtnActive : ""
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.formField}>
                  <label htmlFor="full-name" className={styles.formLabel}>
                    Full Name
                  </label>
                  <input
                    ref={fullNameRef}
                    id="full-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Subham Mohanty"
                    className={styles.formControl}
                  />
                  {errors.fullName ? (
                    <p className={styles.formError}>{errors.fullName}</p>
                  ) : null}
                </div>

                <div className={styles.formField}>
                  <label htmlFor="phone" className={styles.formLabel}>
                    Mobile Number
                  </label>
                  <input
                    ref={phoneRef}
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98610 00000"
                    className={styles.formControl}
                  />
                  {errors.phone ? (
                    <p className={styles.formError}>{errors.phone}</p>
                  ) : null}
                </div>

                <div className={styles.formField}>
                  <label htmlFor="email" className={styles.formLabel}>
                    Email Address (Optional)
                  </label>
                  <input
                    ref={emailRef}
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={styles.formControl}
                  />
                  {errors.email ? (
                    <p className={styles.formError}>{errors.email}</p>
                  ) : null}
                </div>

                <div className={styles.formField}>
                  <label htmlFor="education" className={styles.formLabel}>
                    {enquiryType === "Partner"
                      ? "Organization Type"
                      : "Highest Qualification"}
                  </label>
                  <select
                    id="education"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className={styles.formControl}
                  >
                    {(enquiryType === "Partner"
                      ? [
                          "Training Partner / Institute",
                          "Employer / MSME Recruiter",
                          "CSR / NGO Foundation",
                          "School / College",
                        ]
                      : QUALIFICATIONS
                    ).map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formField}>
                  <label htmlFor="course" className={styles.formLabel}>
                    {enquiryType === "Partner"
                      ? "Collaboration Track"
                      : "Preferred Course"}
                  </label>
                  <select
                    id="course"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className={styles.formControl}
                  >
                    {COURSES.map((c) => (
                      <option key={c.slug} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formField}>
                  <label htmlFor="center" className={styles.formLabel}>
                    Preferred Training Center
                  </label>
                  <select
                    id="center"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value as DistrictName)}
                    className={styles.formControl}
                  >
                    {CENTER_OPTIONS.map((c) => (
                      <option key={c.district} value={c.district}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={`${styles.formField} ${styles.formFieldFull}`}>
                  <label htmlFor="notes" className={styles.formLabel}>
                    {enquiryType === "Partner"
                      ? "Proposal Details or Questions"
                      : "Preferred Batch Timing or Questions"}
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Morning or afternoon batch preference, or any questions for our counselors..."
                    className={styles.formControl}
                    style={{ minHeight: 96, resize: "vertical" }}
                  />
                </div>

                {submitError ? (
                  <div className={styles.errorAlert} role="alert">
                    {submitError}
                  </div>
                ) : null}

                <div className={styles.formSubmitRow}>
                  <span className={styles.bodySm} style={{ color: "#45464f" }}>
                    Response within 24 working hours.
                  </span>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={styles.btnNavy}
                    style={{ padding: "14px 32px" }}
                  >
                    <span>
                      {isSubmitting
                        ? "Submitting..."
                        : enquiryType === "Partner"
                        ? "Submit Partnership Enquiry"
                        : "Submit Admission Enquiry"}
                    </span>
                    <span
                      className={`material-symbols-outlined ${styles.arrowIcon}`}
                      style={{ fontSize: 18 }}
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </button>
                </div>
              </form>

              {submitted ? (
                <div className={styles.successAlert} role="status">
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: 24, color: "#056e00" }}
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <div>
                    <h3
                      className={styles.titleMd}
                      style={{ color: "#012200" }}
                    >
                      Enquiry Recorded
                    </h3>
                    <p
                      className={styles.bodyMd}
                      style={{ color: "#012200", marginTop: 4 }}
                    >
                      Thank you, {fullName.trim()}! Our admissions desk will
                      contact {phone.trim()} shortly to confirm your counseling
                      slot.
                    </p>
                  </div>
                </div>
              ) : null}
            </MotionReveal>

            {/* Right: Simple 3-Step Enrollment & Flagship Campus */}
            <div className={styles.sideCol}>
              <MotionReveal variant="up" delayMs={70} className={styles.stepsCard}>
                <span className={styles.labelMono} style={{ color: "#964900" }}>
                  What Happens Next
                </span>
                <h2 className={styles.headlineMd}>Simple 3-Step Enrollment</h2>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                    paddingTop: 8,
                  }}
                >
                  <div className={styles.stepItem}>
                    <span
                      className={styles.stepCircle}
                      style={{ background: "#0b1f4d", color: "#ffffff" }}
                    >
                      01
                    </span>
                    <div>
                      <h3 className={styles.titleMd}>Counseling Call</h3>
                      <p className={styles.bodySm} style={{ color: "#45464f" }}>
                        We match your goals and schedule to the right skill
                        track and batch.
                      </p>
                    </div>
                  </div>
                  <div className={styles.stepItem}>
                    <span
                      className={styles.stepCircle}
                      style={{ background: "#f58220", color: "#0b1f4d" }}
                    >
                      02
                    </span>
                    <div>
                      <h3 className={styles.titleMd}>Campus &amp; Lab Tour</h3>
                      <p className={styles.bodySm} style={{ color: "#45464f" }}>
                        Inspect our computer workstations, IoT benches, and
                        solar rigs in person.
                      </p>
                    </div>
                  </div>
                  <div className={styles.stepItem}>
                    <span
                      className={styles.stepCircle}
                      style={{ background: "#056e00", color: "#ffffff" }}
                    >
                      03
                    </span>
                    <div>
                      <h3 className={styles.titleMd}>Batch Registration</h3>
                      <p className={styles.bodySm} style={{ color: "#45464f" }}>
                        Bring Aadhaar ID and marksheet copies to confirm your
                        seat.
                      </p>
                    </div>
                  </div>
                </div>
              </MotionReveal>

              <MotionReveal
                variant="scale"
                delayMs={130}
                className={styles.campusMiniCard}
              >
                <img
                  src="/images/stitch/center_jajpur_campus.jpg"
                  alt="KSDF Bidapada Flagship Campus in Jajpur, Odisha"
                  className={styles.campusMiniImg}
                />
                <div className={styles.campusMiniBody}>
                  <span
                    className={styles.labelMonoTight}
                    style={{ color: "#056e00" }}
                  >
                    Flagship Campus
                  </span>
                  <h3 className={styles.headlineSm}>KSDF Bidapada, Jajpur</h3>
                  <p className={styles.bodySm} style={{ color: "#45464f" }}>
                    At-Bidapada, PO-Sayedpur, PS-Binjharpur, Jajpur, Odisha
                    755027
                  </p>
                  <p
                    className={styles.labelMonoTight}
                    style={{ color: "#0b1f4d", paddingTop: 4 }}
                  >
                    +91 6728 240 112 · info@keshabskill.org
                  </p>
                </div>
              </MotionReveal>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
