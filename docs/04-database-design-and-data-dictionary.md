# 4. Database Design & Data Dictionary

<b>KSDF · Engineering draft · 19 December 2026</b><br /><mention url="https://app.notion.com/p/43b334c15d1c81aa9be8cc27339060af">2. System Architecture and Tech Stack Design — V4</mention><br />[KSDF-Admissions.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-e23a9893490c8191a80459e1881bfdfe_883bf05758888191b07a1be8849e601e&account_id=personal)

## What the migrations contain

68 tables and 295 columns in the pilot schema. The inventory below comes from PostgreSQL after applying both migrations. Only first admission has an end-to-end application flow.

## Ownership and integrity

- Catalog owns courses, categories, curriculum editions and offerings. A course can appear under multiple categories and at multiple centers. Never hard-code a state, price or category in the UI.
- Admissions owns registrations, enrollments and placements. One registration can produce one enrollment. Composite keys keep the course and branch consistent. Lock the batch before counting seats.
- Academic staff own attendance and progress. HQ controls curriculum publication, eligibility and awards. Only one valid award per enrollment and award type.
- CRM owns prospects and follow-ups. An approved partner application is separate from a signed agreement, fee record and license.
- CMS revisions belong to a page. The published revision must reference that same page. Asset rights and accessible descriptions belong with each asset.

## Migration procedure

Apply db/001.sql then db/002.sql to an empty database. Use db/demo.sql only for isolated synthetic tests. Existing pilot rows require identity, course and offering backfills before the new foreign keys can be added. Compare row counts and orphan checks before cutover.

## Open integrity work

- [ ] Replace unique enrollment on placements with non-overlapping dated history before transfers. Count active placements only.
- [ ] Prevent overlapping teacher and room bookings, mismatched curriculum editions and attendance for another batch.
- [ ] Enforce one active application per approved policy and reconcile direct grants with memberships.
- [ ] Decide retention and deletion per record class before collecting personal data.

## Column inventory

A question mark marks nullable columns. The migration SQL defines keys, checks, defaults and indexes.

- <b>admission\_log</b> — <code>actor uuid, request_key text, registration uuid, batch uuid, expected integer, enrollment uuid, created_at timestamp with time zone</code>
- <b>agreements</b> — <code>id uuid, application uuid, object_key text, signed_at timestamp with time zone?</code>
- <b>attendance</b> — <code>session uuid, placement uuid, status text</code>
- <b>audit\_events</b> — <code>id uuid, actor uuid?, action text, target uuid, at_time timestamp with time zone?</code>
- <b>auth\_sessions</b> — <code>id uuid, account uuid, family uuid, refresh_hash text, expires_at timestamp with time zone, revoked_at timestamp with time zone?</code>
- <b>batches</b> — <code>id uuid, branch uuid, course uuid, capacity integer, edition uuid?</code>
- <b>branches</b> — <code>id uuid, active boolean, admission_enabled boolean, franchise uuid?, code text?, timezone text?</code>
- <b>categories</b> — <code>id uuid, label text</code>
- <b>certificate\_jobs</b> — <code>id uuid, actor uuid, status text</code>
- <b>certificates</b> — <code>id uuid, enrollment uuid, award_type text, verification_code text, status text, replaces uuid?, object_key text?, digest text?</code>
- <b>class\_sessions</b> — <code>id uuid, slot uuid, status text, version integer</code>
- <b>cms\_assets</b> — <code>id uuid, object_key text, rights text, alt text, status text</code>
- <b>cms\_pages</b> — <code>id uuid, locale text, slug text, published_revision integer?</code>
- <b>cms\_revisions</b> — <code>page uuid, revision integer, sections jsonb, reviewer uuid?, published_at timestamp with time zone?</code>
- <b>contact\_preferences</b> — <code>contact uuid, channel text, purpose text, allowed boolean, changed_at timestamp with time zone?</code>
- <b>course\_categories</b> — <code>course uuid, category uuid</code>
- <b>courses</b> — <code>id uuid, slug text, title text, published boolean</code>
- <b>crm\_activities</b> — <code>id uuid, lead uuid, actor uuid, notes text, at_time timestamp with time zone?</code>
- <b>crm\_assignments</b> — <code>id uuid, lead uuid, owner_id uuid, ends_at timestamp with time zone?</code>
- <b>crm\_contacts</b> — <code>id uuid, name text, phone text?, email text?</code>
- <b>crm\_followups</b> — <code>id uuid, lead uuid, owner_id uuid, due_at timestamp with time zone, done_at timestamp with time zone?</code>
- <b>crm\_leads</b> — <code>id uuid, contact uuid, pipeline text, stage text, branch uuid?, source text, version integer, created_at timestamp with time zone?</code>
- <b>crm\_stage\_history</b> — <code>id uuid, lead uuid, actor uuid, stage text, at_time timestamp with time zone?</code>
- <b>crm\_stages</b> — <code>pipeline text, stage text</code>
- <b>curriculum\_versions</b> — <code>id uuid, course uuid, edition integer, published_at timestamp with time zone?</code>
- <b>deliveries</b> — <code>event uuid, destination text, attempts integer, delivered_at timestamp with time zone?</code>
- <b>eligibility\_checks</b> — <code>id uuid, enrollment uuid, policy uuid, reasons ARRAY, checked_at timestamp with time zone</code>
- <b>eligibility\_policies</b> — <code>id uuid, edition uuid, version integer, rules jsonb</code>
- <b>employees</b> — <code>id uuid, account uuid?, employer uuid?, staff_no text</code>
- <b>employment\_assignments</b> — <code>id uuid, employee uuid, manager uuid?, department text, designation text, validity daterange</code>
- <b>enrollments</b> — <code>id uuid, registration uuid, branch uuid, course uuid</code>
- <b>evidence\_items</b> — <code>id uuid, submission uuid, object_key text</code>
- <b>exam\_attempts</b> — <code>id uuid, exam uuid, enrollment uuid, attempt_no integer, status text</code>
- <b>exam\_windows</b> — <code>id uuid, exam uuid, branch uuid, slot tstzrange</code>
- <b>exams</b> — <code>id uuid, edition uuid, maximum numeric</code>
- <b>fee\_records</b> — <code>id uuid, agreement uuid, amount numeric, reference text</code>
- <b>franchise\_applications</b> — <code>id uuid, lead uuid, location text, status text, version integer</code>
- <b>franchises</b> — <code>id uuid, name text</code>
- <b>grants</b> — <code>actor uuid, branch uuid, permission text, starts_at timestamp with time zone, ends_at timestamp with time zone?, revoked_at timestamp with time zone?</code>
- <b>guardian\_permissions</b> — <code>id uuid, student uuid, recipient text, fields ARRAY, consented_at timestamp with time zone, revoked_at timestamp with time zone?</code>
- <b>handovers</b> — <code>id uuid, outgoing uuid, incoming uuid, duty text, completed_at timestamp with time zone?</code>
- <b>inquiry\_receipts</b> — <code>id uuid, request_key text, digest text, kind text, received_at timestamp with time zone?, status text</code>
- <b>job\_items</b> — <code>job uuid, enrollment uuid, award_type text, status text</code>
- <b>licenses</b> — <code>id uuid, franchise uuid, branch uuid?, validity daterange, status text</code>
- <b>memberships</b> — <code>id uuid, account uuid, role_id uuid, branch uuid?, authorized_by uuid, validity tstzrange, revoked_at timestamp with time zone?</code>
- <b>mfa\_credentials</b> — <code>credential_id text, account uuid, public_key bytea, sign_count bigint</code>
- <b>modules</b> — <code>id uuid, edition uuid, title text, position integer</code>
- <b>offerings</b> — <code>course uuid, branch uuid, available boolean</code>
- <b>outbox</b> — <code>event_id uuid, kind text, enrollment uuid, delivered_at timestamp with time zone?</code>
- <b>permissions</b> — <code>code text</code>
- <b>placements</b> — <code>id uuid, enrollment uuid, batch uuid, branch uuid, course uuid</code>
- <b>progress\_submissions</b> — <code>id uuid, batch uuid, revision integer, submitted_by uuid</code>
- <b>registrations</b> — <code>id uuid, student uuid, branch uuid, course uuid, status text, version integer</code>
- <b>result\_revisions</b> — <code>attempt uuid, revision integer, marks numeric?, approved_by uuid?, published_at timestamp with time zone?</code>
- <b>review\_decisions</b> — <code>id uuid, submission uuid, reviewer uuid, outcome text, reason text, at_time timestamp with time zone?</code>
- <b>role\_permissions</b> — <code>role_id uuid, permission text</code>
- <b>roles</b> — <code>id uuid, label text, version integer</code>
- <b>rooms</b> — <code>id uuid, branch uuid, label text</code>
- <b>session\_topics</b> — <code>session uuid, topic uuid</code>
- <b>staff\_invitations</b> — <code>digest text, employee uuid, expires_at timestamp with time zone, used_at timestamp with time zone?</code>
- <b>students</b> — <code>id uuid, account uuid?, student_no text</code>
- <b>support\_messages</b> — <code>id uuid, receipt uuid, body text</code>
- <b>teacher\_assignments</b> — <code>teacher uuid, batch uuid</code>
- <b>timetable\_slots</b> — <code>id uuid, batch uuid, room uuid?, teacher uuid, slot tstzrange</code>
- <b>topics</b> — <code>id uuid, module uuid, title text, position integer</code>
- <b>transfers</b> — <code>id uuid, placement uuid, target uuid, effective_at timestamp with time zone?, decision_by uuid?, status text</code>
- <b>users</b> — <code>id uuid, email text, password_hash text?, active boolean</code>
- <b>work\_locations</b> — <code>id uuid, assignment uuid, branch uuid?, scope text, validity daterange</code>

