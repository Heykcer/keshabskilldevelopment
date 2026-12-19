"use client";

import { useState } from "react";
import styles from "../portal.module.css";

export interface HqCourseRow {
  id: string;
  slug: string;
  title: string;
  published: boolean;
}

export function HqCoursesTab({
  courses,
  apiBase,
  onRefresh,
}: {
  courses: HqCourseRow[];
  apiBase: string;
  onRefresh: () => Promise<void>;
}) {
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [published, setPublished] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!slug.trim() || !title.trim()) return;
    setFeedback(null);
    const res = await fetch(`${apiBase}/api/v1/hq/courses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ slug: slug.trim(), title: title.trim(), published }),
    });
    if (res.status === 201) {
      setSlug("");
      setTitle("");
      setFeedback("Course created.");
      await onRefresh();
    } else if (res.status === 409) {
      setFeedback("A course with that slug already exists.");
    } else {
      const data = await res.json().catch(() => ({}));
      setFeedback(data.error ?? "Could not create course.");
    }
  }

  return (
    <div className={styles.stack}>
      <section className={styles.card}>
        <h3>Managed Courses</h3>
        {courses.length === 0 ? (
          <p className={styles.muted}>No courses found.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Slug</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td>{c.title}</td>
                    <td><code>{c.slug}</code></td>
                    <td><span className={styles.badge}>{c.published ? "Published" : "Draft"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={styles.card}>
        <h3>Create Course</h3>
        {feedback && <p className={styles.muted}>{feedback}</p>}
        <form onSubmit={handleCreate} style={{ display: "grid", gap: "0.75rem", maxWidth: "440px" }}>
          <label htmlFor="hq-course-title" style={{ fontWeight: 600 }}>Course Title</label>
          <input
            id="hq-course-title"
            className={styles.input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Tally & Accounting Basics"
          />
          <label htmlFor="hq-course-slug" style={{ fontWeight: 600 }}>Slug</label>
          <input
            id="hq-course-slug"
            className={styles.input}
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="e.g. tally-accounting-basics"
          />
          <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            Publish immediately
          </label>
          <button type="submit" className={styles.btnPrimary}>Create Course</button>
        </form>
      </section>
    </div>
  );
}
