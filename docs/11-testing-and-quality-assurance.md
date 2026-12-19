# 11. Testing & Quality Assurance

**KSDF · Engineering draft · 19 December 2026**
Source: [2. System Architecture and Tech Stack Design — V4](./02-system-architecture-and-tech-stack-design-v4.md)
[KSDF-Admissions.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-e23a9893490c8191a80459e1881bfdfe_883bf05758888191b07a1be8849e601e&account_id=personal)

## Verified in the local build

- **QA-01** — clean dependency installation and Next.js production build passed.
- **QA-02** — two clients competed for one seat. One received 201, the other 409. One enrollment, placement, event and admission log remained.
- **QA-03** — stale version, same-key retry, changed payload and revoked access produced the expected results.
- **QA-04** — the Next.js form submitted successfully and displayed the full batch. This was an HTTP form check. Visual and accessibility review remain open.
- **QA-05** — a separate database on the same server restored four critical row counts. This does not establish recovery time after losing a server.

## Reproduce

Use the package README to set up a fresh local environment. Run `bash ops/verify.sh` with a PostgreSQL login allowed to create disposable databases. Run `node ops/webcheck.mjs` only against a fresh running demo because it consumes the single seat.

## Remaining acceptance tests

- [ ] **QA-06 · Public** — no published courses shows a general enquiry. Category and center filters remain valid across multiple states. Verify media rights, distinct section assets, captions and reduced motion.
- [ ] **QA-07 · Student** — one learner cannot open another learner’s results. Withdrawal after admission requires a separate process.
- [ ] **QA-08 · Branch** — deny foreign rosters, duplicate attendance and overlapping assignments. Confirm transfers retain past attendance.
- [ ] **QA-09 · HQ** — reject self-grants and duplicate valid awards. Revoke a session during an export and recheck access.
- [ ] **QA-10 · CRM and CMS** — duplicate enquiries produce one receipt. A returned revision leaves the published page unchanged.
- [ ] **QA-11 · Accessibility** — test keyboard focus, labels, contrast, screen-reader errors, zoom, touch targets and mobile layouts.

## Performance targets to validate

Ramp to 5,000 active sessions and burst to 1,500 requests per second. Measure warm p95 reads ≤400 ms, writes ≤500 ms, errors below 0.5% and first contentful paint ≤1.8 seconds on the agreed 4G profile. Separate cold starts, expected business conflicts and infrastructure failures. Record dataset, test duration, hardware and bottlenecks.

## Release evidence

Record build, environment, fixture, expected behavior, observed behavior, owner and retest date. Block release for unauthorized disclosure, lost writes, duplicate awards or failed recovery.
