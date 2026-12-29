import styles from "../portal.module.css";

export interface StudentProfileData {
  id: string;
  student_number: string | null;
  full_name: string | null;
  email: string;
  phone: string | null;
  date_of_birth: string | null;
  address: string | null;
  status: string;
  created_at: string;
}

interface StudentProfileTabProps {
  profile: StudentProfileData | null;
  error: string | null;
  onContactSupport: (subject: string, category: string) => void;
}

function formatDate(d: string | null): string {
  if (!d) return "Not provided";
  const parsed = new Date(d.includes("T") ? d : `${d}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return d;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function StudentProfileTab({
  profile,
  error,
  onContactSupport,
}: StudentProfileTabProps) {
  if (error) {
    return (
      <section className={styles.card} role="alert">
        <h3>My Profile</h3>
        <p className={styles.muted}>{error}</p>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className={styles.card}>
        <h3>My Profile</h3>
        <p className={styles.muted}>Loading your profile...</p>
      </section>
    );
  }

  const fields = [
    { label: "Student ID", value: profile.student_number ?? "Pending assignment" },
    { label: "Full Name", value: profile.full_name ?? "Not provided" },
    { label: "Email Address", value: profile.email },
    { label: "Mobile Number", value: profile.phone ?? "Not provided" },
    { label: "Date of Birth", value: formatDate(profile.date_of_birth) },
    { label: "Address", value: profile.address ?? "Not provided" },
    { label: "Account Status", value: profile.status.toUpperCase() },
    { label: "Member Since", value: formatDate(profile.created_at) },
  ];

  return (
    <div className={styles.stack}>
      <section className={styles.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
          <div>
            <h3 style={{ margin: 0 }}>My Profile (Read-Only)</h3>
            <p className={styles.muted} style={{ margin: "0.25rem 0 0" }}>
              Your official learner record is managed by authorized KSDF staff.
            </p>
          </div>
          <span className={styles.badge}>{profile.status}</span>
        </div>

        <dl
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "1rem",
            margin: 0,
          }}
        >
          {fields.map((f) => (
            <div key={f.label} className={styles.kpiCard} style={{ padding: "14px 16px" }}>
              <dt className={styles.kpiLabel}>{f.label}</dt>
              <dd style={{ margin: 0, fontWeight: 600, color: "#0b1f4d", wordBreak: "break-word" }}>
                {f.value}
              </dd>
            </div>
          ))}
        </dl>

        <div style={{ marginTop: "1.25rem", paddingTop: "1rem", borderTop: "1px solid rgba(197,198,208,0.6)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
          <p className={styles.muted} style={{ margin: 0 }}>
            If any detail above is incorrect, please contact KSDF Support for a verified update.
          </p>
          <button
            type="button"
            className={styles.btnSecondary}
            onClick={() =>
              onContactSupport("Profile Information Correction Request", "profile")
            }
          >
            Contact Support
          </button>
        </div>
      </section>
    </div>
  );
}
