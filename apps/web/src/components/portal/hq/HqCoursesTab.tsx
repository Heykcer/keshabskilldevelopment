"use client";

import { useCallback, useEffect, useState } from "react";
import type { HqBranchRow } from "./HqBranchesTab";
import styles from "../portal.module.css";

export interface HqCourseRow {
  id: string;
  slug: string;
  title: string;
  published: boolean;
}

interface DetailedCourseRow extends HqCourseRow {
  enrolled_count: number;
  edition_count: number;
  assigned_branches: Array<{
    branch_id: string;
    code: string;
    name: string;
    admission_open: boolean;
  }>;
}

interface EditionRow {
  id: string;
  edition: number;
  published_at: string | null;
  modules: Array<{ id: string; title: string; position: number }>;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function HqCoursesTab({
  branches,
  apiBase,
  onRefresh,
}: {
  branches: HqBranchRow[];
  apiBase: string;
  onRefresh: () => Promise<void>;
}) {
  const [courses, setCourses] = useState<DetailedCourseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [published, setPublished] = useState(true);
  const [selectedBranchIds, setSelectedBranchIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [editingCourse, setEditingCourse] = useState<DetailedCourseRow | null>(null);
  const [editBranchIds, setEditBranchIds] = useState<string[]>([]);
  const [editTitle, setEditTitle] = useState("");

  const [editionsCourse, setEditionsCourse] = useState<DetailedCourseRow | null>(null);
  const [editions, setEditions] = useState<EditionRow[]>([]);
  const [modulesInput, setModulesInput] = useState("");

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/api/v1/hq/courses`, {
        credentials: "include",
      });
      if (res.ok) {
        const d = await res.json();
        setCourses(d.courses ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  function toggleId(list: string[], id: string): string[] {
    return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const cleanTitle = title.trim();
    const cleanSlug = (slug || slugify(cleanTitle)).trim();
    if (!cleanTitle || !cleanSlug) {
      setFeedback({ type: "err", text: "Course title and slug are required." });
      return;
    }
    if (published && selectedBranchIds.length === 0) {
      setFeedback({
        type: "err",
        text: "Assign at least one branch before publishing this course.",
      });
      return;
    }

    const res = await fetch(`${apiBase}/api/v1/hq/courses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        title: cleanTitle,
        slug: cleanSlug,
        published,
        branchIds: selectedBranchIds,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error ?? "Could not create course." });
      return;
    }

    setTitle("");
    setSlug("");
    setSlugEdited(false);
    setSelectedBranchIds([]);
    setFeedback({ type: "ok", text: `Course "${cleanTitle}" created.` });
    await Promise.all([loadCourses(), onRefresh()]);
  }

  async function togglePublish(course: DetailedCourseRow) {
    setFeedback(null);
    const nextPublished = !course.published;
    if (nextPublished && course.assigned_branches.length === 0) {
      setFeedback({
        type: "err",
        text: `Assign "${course.title}" to at least one branch before publishing.`,
      });
      return;
    }
    const res = await fetch(`${apiBase}/api/v1/hq/courses/${course.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ published: nextPublished }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error ?? "Update failed." });
      return;
    }
    setFeedback({
      type: "ok",
      text: `"${course.title}" marked ${nextPublished ? "Published" : "Draft"}.`,
    });
    await Promise.all([loadCourses(), onRefresh()]);
  }

  function openManage(course: DetailedCourseRow) {
    setEditingCourse(course);
    setEditTitle(course.title);
    setEditBranchIds(course.assigned_branches.map((b) => b.branch_id));
    setEditionsCourse(null);
  }

  async function saveManage(e: React.FormEvent) {
    e.preventDefault();
    if (!editingCourse) return;
    setFeedback(null);
    const res = await fetch(`${apiBase}/api/v1/hq/courses/${editingCourse.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ title: editTitle.trim(), branchIds: editBranchIds }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error ?? "Failed to update course." });
      return;
    }
    setFeedback({ type: "ok", text: `Updated "${editTitle.trim()}" and branch assignments.` });
    setEditingCourse(null);
    await Promise.all([loadCourses(), onRefresh()]);
  }

  async function openEditions(course: DetailedCourseRow) {
    setEditionsCourse(course);
    setEditingCourse(null);
    setEditions([]);
    const res = await fetch(`${apiBase}/api/v1/hq/courses/${course.id}/editions`, {
      credentials: "include",
    });
    if (res.ok) {
      const d = await res.json();
      setEditions(d.editions ?? []);
    }
  }

  async function handleCreateEdition(e: React.FormEvent) {
    e.preventDefault();
    if (!editionsCourse) return;
    const modules = modulesInput
      .split("\n")
      .map((m) => m.trim())
      .filter(Boolean);
    if (modules.length === 0) {
      setFeedback({ type: "err", text: "Enter at least one module title (one per line)." });
      return;
    }
    const res = await fetch(`${apiBase}/api/v1/hq/courses/${editionsCourse.id}/editions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ modules, publish: true }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error ?? "Could not create curriculum edition." });
      return;
    }
    setModulesInput("");
    setFeedback({ type: "ok", text: `Created curriculum edition #${data.edition.edition}.` });
    await Promise.all([openEditions(editionsCourse), loadCourses()]);
  }

  return (
    <div className={styles.stack}>
      {feedback && (
        <div
          role={feedback.type === "err" ? "alert" : "status"}
          className={styles.card}
          style={{
            background: feedback.type === "err" ? "#ffdad6" : "#cbffb8",
            color: feedback.type === "err" ? "#93000a" : "#012200",
            fontWeight: 600,
          }}
        >
          {feedback.text}
        </div>
      )}

      <section className={styles.card}>
        <h3>Courses &amp; Assigned Branches</h3>
        {loading ? (
          <p className={styles.muted}>Loading courses...</p>
        ) : courses.length === 0 ? (
          <p className={styles.muted}>No courses found.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Assigned Branches</th>
                  <th>Students</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.title}</div>
                      <code className={styles.muted}>{c.slug}</code>
                    </td>
                    <td>
                      {c.assigned_branches.length === 0 ? (
                        <span className={`${styles.badge} ${styles.badgeSaffron}`}>
                          Unassigned
                        </span>
                      ) : (
                        <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                          {c.assigned_branches.map((b) => (
                            <span key={b.branch_id} className={styles.badge}>
                              {b.code}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td>{c.enrolled_count}</td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          c.published ? "" : styles.badgeSaffron
                        }`}
                      >
                        {c.published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          onClick={() => openManage(c)}
                        >
                          Assign / Edit
                        </button>
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          onClick={() => openEditions(c)}
                        >
                          Curriculum ({c.edition_count})
                        </button>
                        <button
                          type="button"
                          className={c.published ? styles.btnSecondary : styles.btnPrimary}
                          onClick={() => togglePublish(c)}
                        >
                          {c.published ? "Unpublish" : "Publish"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editingCourse && (
        <section className={styles.card}>
          <h3>Manage Course: {editingCourse.title}</h3>
          <form onSubmit={saveManage} style={{ display: "grid", gap: "0.75rem", maxWidth: "560px" }}>
            <div>
              <label htmlFor="edit-course-title" className={styles.muted} style={{ fontWeight: 600 }}>
                Course Title
              </label>
              <input
                id="edit-course-title"
                className={styles.input}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
              />
            </div>
            <div>
              <div className={styles.muted} style={{ fontWeight: 600, marginBottom: "0.4rem" }}>
                Assigned Branches ({editBranchIds.length} selected)
              </div>
              <div style={{ display: "grid", gap: "0.4rem" }}>
                {branches.map((b) => (
                  <label key={b.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <input
                      type="checkbox"
                      checked={editBranchIds.includes(b.id)}
                      onChange={() => setEditBranchIds((prev) => toggleId(prev, b.id))}
                    />
                    <span>
                      <strong>{b.code}</strong> — {b.name}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <button type="submit" className={styles.btnPrimary}>Save Changes</button>
              <button
                type="button"
                className={styles.btnSecondary}
                onClick={() => setEditingCourse(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {editionsCourse && (
        <section className={styles.card}>
          <h3>Curriculum Editions: {editionsCourse.title}</h3>
          {editions.length === 0 ? (
            <p className={styles.muted}>No curriculum editions created yet.</p>
          ) : (
            <div className={styles.stack}>
              {editions.map((ed) => (
                <div
                  key={ed.id}
                  style={{
                    border: "1px solid rgba(197, 198, 208, 0.7)",
                    borderRadius: 10,
                    padding: "0.75rem 1rem",
                  }}
                >
                  <strong>Edition #{ed.edition}</strong> ·{" "}
                  <span className={styles.muted}>{ed.modules.length} modules</span>
                  <ol style={{ margin: "0.5rem 0 0", paddingLeft: "1.25rem" }}>
                    {ed.modules.map((m) => (
                      <li key={m.id}>{m.title}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handleCreateEdition}
            style={{ display: "grid", gap: "0.65rem", marginTop: "1rem", maxWidth: "520px" }}
          >
            <label htmlFor="new-edition-modules" className={styles.muted} style={{ fontWeight: 600 }}>
              New Edition Modules (one title per line)
            </label>
            <textarea
              id="new-edition-modules"
              rows={4}
              className={styles.input}
              placeholder={"Introduction & Safety\nPractical Lab Work\nFinal Assessment"}
              value={modulesInput}
              onChange={(e) => setModulesInput(e.target.value)}
            />
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button type="submit" className={styles.btnPrimary}>Create Edition</button>
              <button
                type="button"
                className={styles.btnSecondary}
                onClick={() => setEditionsCourse(null)}
              >
                Close
              </button>
            </div>
          </form>
        </section>
      )}

      <section className={styles.card}>
        <h3>Create Course</h3>
        <form onSubmit={handleCreate} style={{ display: "grid", gap: "0.75rem", maxWidth: "520px" }}>
          <div>
            <label htmlFor="hq-course-title" className={styles.muted} style={{ fontWeight: 600 }}>
              Course Title
            </label>
            <input
              id="hq-course-title"
              className={styles.input}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugEdited) setSlug(slugify(e.target.value));
              }}
              placeholder="e.g. Solar Technician Essentials"
              required
            />
          </div>
          <div>
            <label htmlFor="hq-course-slug" className={styles.muted} style={{ fontWeight: 600 }}>
              URL Slug
            </label>
            <input
              id="hq-course-slug"
              className={styles.input}
              value={slug}
              onChange={(e) => {
                setSlugEdited(true);
                setSlug(e.target.value);
              }}
              placeholder="e.g. solar-technician-essentials"
              required
            />
          </div>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
              <span className={styles.muted} style={{ fontWeight: 600 }}>
                Assign to Branches {published ? "(Required)" : "(Optional for Draft)"}
              </span>
              {branches.length > 0 && (
                <button
                  type="button"
                  className={styles.btnSecondary}
                  style={{ minHeight: 32, padding: "4px 10px", fontSize: 12 }}
                  onClick={() =>
                    setSelectedBranchIds(
                      selectedBranchIds.length === branches.length
                        ? []
                        : branches.map((b) => b.id)
                    )
                  }
                >
                  {selectedBranchIds.length === branches.length ? "Clear All" : "Select All"}
                </button>
              )}
            </div>
            {branches.length === 0 ? (
              <p className={styles.muted}>Create a branch first before publishing a course.</p>
            ) : (
              <div style={{ display: "grid", gap: "0.4rem" }}>
                {branches.map((b) => (
                  <label key={b.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <input
                      type="checkbox"
                      checked={selectedBranchIds.includes(b.id)}
                      onChange={() => setSelectedBranchIds((prev) => toggleId(prev, b.id))}
                    />
                    <span>
                      <strong>{b.code}</strong> — {b.name}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            Publish immediately
          </label>
          <button type="submit" className={styles.btnPrimary}>
            Create Course
          </button>
        </form>
      </section>
    </div>
  );
}
