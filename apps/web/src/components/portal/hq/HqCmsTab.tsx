"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CMS_DEFAULTS,
  CMS_PAGE_META,
  CMS_SLUGS,
  type CmsPageContent,
  type CmsSlug,
} from "@/lib/cmsSchema";
import styles from "../portal.module.css";

interface RevisionRow {
  revision: number;
  status: string;
  sections: CmsPageContent;
  reviewer_email: string | null;
  published_at: string | null;
  created_at: string;
}

export function HqCmsTab({
  apiBase,
  onAuditRefresh,
}: {
  apiBase: string;
  onAuditRefresh?: () => void;
}) {
  const [slug, setSlug] = useState<CmsSlug>("home");
  const [content, setContent] = useState<CmsPageContent>(CMS_DEFAULTS.home);
  const [publishedRevision, setPublishedRevision] = useState<number | null>(null);
  const [revisions, setRevisions] = useState<RevisionRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadPage = useCallback(
    async (targetSlug: CmsSlug) => {
      setError("");
      try {
        const res = await fetch(
          `${apiBase}/api/v1/cms/pages/${targetSlug}/revisions`,
          { credentials: "include" }
        );
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          setError(d.error ?? "Unable to load CMS page.");
          return;
        }
        const data = (await res.json()) as {
          publishedRevision: number | null;
          defaults: CmsPageContent;
          revisions: RevisionRow[];
        };
        setPublishedRevision(data.publishedRevision);
        setRevisions(data.revisions ?? []);
        const latest = data.revisions?.[0]?.sections;
        setContent(
          latest
            ? {
                ...data.defaults,
                ...latest,
                seo: { ...data.defaults.seo, ...(latest.seo ?? {}) },
              }
            : data.defaults
        );
      } catch {
        setError("Network error while loading CMS content.");
      }
    },
    [apiBase]
  );

  useEffect(() => {
    loadPage(slug);
  }, [slug, loadPage]);

  async function saveDraft(): Promise<number | null> {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch(
        `${apiBase}/api/v1/cms/pages/${slug}/revisions`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sections: content }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Failed to save draft.");
        return null;
      }
      setMessage(`Draft revision #${data.revision} saved.`);
      await loadPage(slug);
      onAuditRefresh?.();
      return data.revision as number;
    } finally {
      setSaving(false);
    }
  }

  async function publishRevision(revision?: number) {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const targetRev = revision ?? (await saveDraft());
      if (!targetRev) return;

      const res = await fetch(`${apiBase}/api/v1/cms/pages/${slug}/publish`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revision: targetRev }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Failed to publish revision.");
        return;
      }
      setMessage(
        `Revision #${targetRev} published live to ${CMS_PAGE_META[slug].route}.`
      );
      await loadPage(slug);
      onAuditRefresh?.();
    } finally {
      setSaving(false);
    }
  }

  async function restoreRevision(revision: number) {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch(`${apiBase}/api/v1/cms/pages/${slug}/restore`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revision, publish: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Failed to restore revision.");
        return;
      }
      setMessage(
        `Restored revision #${revision} as new published revision #${data.revision}.`
      );
      await loadPage(slug);
      onAuditRefresh?.();
    } finally {
      setSaving(false);
    }
  }

  const meta = CMS_PAGE_META[slug];

  return (
    <div className={styles.stack}>
      <section className={styles.card}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            flexWrap: "wrap",
            marginBottom: "1rem",
          }}
        >
          <div>
            <h3 style={{ marginBottom: 4 }}>Public Website CMS &amp; SEO</h3>
            <p className={styles.muted} style={{ margin: 0 }}>
              {meta.description}
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <span
              className={`${styles.badge} ${
                publishedRevision ? "" : styles.badgeSaffron
              }`}
            >
              {publishedRevision ? `Published · Rev ${publishedRevision}` : "Default Copy"}
            </span>
            <a
              href={meta.route}
              target="_blank"
              rel="noreferrer"
              className={styles.btnSecondary}
            >
              Open Live Page
            </a>
          </div>
        </div>

        {/* Page Selector */}
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            flexWrap: "wrap",
            marginBottom: "1.25rem",
            paddingBottom: "1rem",
            borderBottom: "1px solid rgba(197, 198, 208, 0.7)",
          }}
        >
          {CMS_SLUGS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSlug(s)}
              className={s === slug ? styles.btnPrimary : styles.btnSecondary}
            >
              {CMS_PAGE_META[s].label}
            </button>
          ))}
        </div>

        {message && (
          <p
            role="status"
            style={{
              padding: "10px 14px",
              borderRadius: 8,
              background: "#cbffb8",
              color: "#012200",
              fontSize: 13.5,
              marginBottom: "1rem",
            }}
          >
            {message}
          </p>
        )}
        {error && (
          <p
            role="alert"
            style={{
              padding: "10px 14px",
              borderRadius: 8,
              background: "#ffdad6",
              color: "#93000a",
              fontSize: 13.5,
              marginBottom: "1rem",
            }}
          >
            {error}
          </p>
        )}

        <div style={{ display: "grid", gap: "1rem" }}>
          <h4 style={{ margin: 0, color: "#0b1f4d", fontSize: 14 }}>
            SEO Metadata
          </h4>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "0.75rem",
            }}
          >
            <div>
              <label htmlFor="cms-meta-title" className={styles.muted}>
                Meta Title
              </label>
              <input
                id="cms-meta-title"
                className={styles.input}
                value={content.seo.metaTitle}
                onChange={(e) =>
                  setContent({
                    ...content,
                    seo: { ...content.seo, metaTitle: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <label htmlFor="cms-og-image" className={styles.muted}>
                OG Image URL / Path
              </label>
              <input
                id="cms-og-image"
                className={styles.input}
                value={content.seo.ogImage}
                onChange={(e) =>
                  setContent({
                    ...content,
                    seo: { ...content.seo, ogImage: e.target.value },
                  })
                }
              />
            </div>
          </div>
          <div>
            <label htmlFor="cms-meta-desc" className={styles.muted}>
              Meta Description
            </label>
            <textarea
              id="cms-meta-desc"
              rows={2}
              className={styles.input}
              value={content.seo.metaDescription}
              onChange={(e) =>
                setContent({
                  ...content,
                  seo: { ...content.seo, metaDescription: e.target.value },
                })
              }
            />
          </div>

          <h4
            style={{
              margin: "0.5rem 0 0",
              color: "#0b1f4d",
              fontSize: 14,
              paddingTop: "0.75rem",
              borderTop: "1px solid rgba(197, 198, 208, 0.7)",
            }}
          >
            Essential Page Copy
          </h4>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "0.75rem",
            }}
          >
            <div>
              <label htmlFor="cms-hero-kicker" className={styles.muted}>
                Hero Eyebrow / Kicker
              </label>
              <input
                id="cms-hero-kicker"
                className={styles.input}
                value={content.heroKicker}
                onChange={(e) =>
                  setContent({ ...content, heroKicker: e.target.value })
                }
              />
            </div>
            <div>
              <label htmlFor="cms-hero-title" className={styles.muted}>
                Hero Headline
              </label>
              <input
                id="cms-hero-title"
                className={styles.input}
                value={content.heroTitle}
                onChange={(e) =>
                  setContent({ ...content, heroTitle: e.target.value })
                }
              />
            </div>
            <div>
              <label htmlFor="cms-hero-highlight" className={styles.muted}>
                Saffron Highlight Word(s)
              </label>
              <input
                id="cms-hero-highlight"
                className={styles.input}
                value={content.heroHighlight}
                onChange={(e) =>
                  setContent({ ...content, heroHighlight: e.target.value })
                }
              />
            </div>
          </div>
          <div>
            <label htmlFor="cms-hero-lead" className={styles.muted}>
              Hero Subtitle / Lead
            </label>
            <textarea
              id="cms-hero-lead"
              rows={2}
              className={styles.input}
              value={content.heroLead}
              onChange={(e) =>
                setContent({ ...content, heroLead: e.target.value })
              }
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "0.75rem",
            }}
          >
            <div>
              <label htmlFor="cms-cta-1" className={styles.muted}>
                Primary CTA Label
              </label>
              <input
                id="cms-cta-1"
                className={styles.input}
                value={content.primaryCtaLabel}
                onChange={(e) =>
                  setContent({ ...content, primaryCtaLabel: e.target.value })
                }
              />
            </div>
            <div>
              <label htmlFor="cms-cta-2" className={styles.muted}>
                Secondary CTA Label
              </label>
              <input
                id="cms-cta-2"
                className={styles.input}
                value={content.secondaryCtaLabel}
                onChange={(e) =>
                  setContent({ ...content, secondaryCtaLabel: e.target.value })
                }
              />
            </div>
            <div>
              <label htmlFor="cms-phone" className={styles.muted}>
                Contact Phone
              </label>
              <input
                id="cms-phone"
                className={styles.input}
                value={content.contactPhone}
                onChange={(e) =>
                  setContent({ ...content, contactPhone: e.target.value })
                }
              />
            </div>
            <div>
              <label htmlFor="cms-hours" className={styles.muted}>
                Hours / Location Line
              </label>
              <input
                id="cms-hours"
                className={styles.input}
                value={content.contactHours}
                onChange={(e) =>
                  setContent({ ...content, contactHours: e.target.value })
                }
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", paddingTop: "0.5rem" }}>
            <button
              type="button"
              disabled={saving}
              onClick={saveDraft}
              className={styles.btnSecondary}
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => publishRevision()}
              className={styles.btnAccent}
            >
              {saving ? "Publishing..." : "Save & Publish Live"}
            </button>
          </div>
        </div>
      </section>

      <section className={styles.card}>
        <h3>Revision History ({meta.label})</h3>
        {revisions.length === 0 ? (
          <p className={styles.muted}>
            No revisions saved yet. Saving a draft or publishing creates revision #1.
          </p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Rev</th>
                  <th>Status</th>
                  <th>Author</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {revisions.map((r) => (
                  <tr key={r.revision}>
                    <td>#{r.revision}</td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          r.status === "published" ? "" : styles.badgeSaffron
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td>{r.reviewer_email ?? "—"}</td>
                    <td>{new Date(r.created_at).toLocaleString()}</td>
                    <td style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className={styles.btnSecondary}
                        onClick={() => setContent(r.sections)}
                      >
                        Load
                      </button>
                      {r.status !== "published" && (
                        <button
                          type="button"
                          className={styles.btnPrimary}
                          onClick={() => publishRevision(r.revision)}
                        >
                          Publish
                        </button>
                      )}
                      {r.status !== "published" && (
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          onClick={() => restoreRevision(r.revision)}
                        >
                          Restore
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
