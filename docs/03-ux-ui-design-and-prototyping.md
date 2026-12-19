# 3. UX/UI Design & Prototyping

## Developer handoff · Start here

<b>Draft 3 interaction states</b>

- Student — show withdrawal only for pending, waitlisted or approved registrations. Refresh on a stale version. Never display a seat until admission succeeds.
- Branch — keep admission disabled without policy and permission. On 409 preserve the application and reload capacity. Retry an uncertain request with its original key. On 412 reload before a new decision.
- HQ CRM — open the franchise application by applicationId, then send its own quoted version on review. After a conflict show the latest decision before enabling another action.
- Workforce — refresh the session after scope changes. On lost access clear restricted data and return to workspace selection.
- Public — render published course and branch data only. When empty, offer a general enquiry. Do not infer a category or a region.

<b>Platform API</b> — [KSDF-Platform-API.openapi.yaml](https://chatgpt.com/library?file_id=libfile_fde3_f-baef8ced011c8191ad2c395f18cc8d78_883bf05758888191b07a1be8849e601e&account_id=personal). Use this combined draft for client generation across all portals. The earlier public-only document below remains a reference. Handle the login MFA challenge before opening a workspace. Derive visible actions from current permissions. Test 403, 409, 412, 422 and pending job states.

<b>Keshab Skill Development Foundation · Concept E · Public website</b><br />Build the public homepage and catalog first. Use the current frames below for appearance, Requirements V4 for behavior and Architecture V4 for data ownership. The green classroom demo, illustrated website and cinematic Option C are historical references. The portal studies below describe separate workspaces.

| Build target | Figma reference | Implementation boundary |
| --- | --- | --- |
| Home / | [20-section desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=23-2) | Rebuild sections as semantic components. Each section in Figma contains flattened artwork. Mobile home layout below is proposed. |
| Catalog /courses | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=26-2) · [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=26-782) | Replace preset filters and searches with URL state and API data. |
| Course /courses/:slug | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=26-369) · [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=26-1102) | Use the course ID to fetch data and preserve filter state on return. |
| No matches | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=26-588) · [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=26-1283) | Clear filters or ask a counselor. |
| Inquiry /inquire | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=26-642) · [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=26-1329) | Prototype ends at guidance. Implement the form, validation and receipt separately. |

### 1 · Frontend structure

<b>Monorepo</b> — apps/web contains Next.js. apps/api owns Express endpoints and authorization. apps/worker handles queued jobs. Share UI, generated API client, validation and configuration through packages. Database code is limited to the API and worker. Preserve the 110-operation contract.

- Under apps/web/src/app use (public), (auth), student, branch and hq route segments. Use page.tsx, layout.tsx, loading.tsx and error.tsx. A route group does not add a URL segment.
- <b>Static demo</b> — Export to out with trailing slashes. Mount Express API routes before static files. Prebuild published course slugs with generateStaticParams. Republish the export for new slugs. Use a static shell plus client queries for private portals. Never embed protected data in HTML or build artifacts. Use prepared images or a custom loader.
- <b>Production</b> — Render public pages with Next.js and revalidate after CMS publication. Use dynamic, uncached private responses. Fetch through Express and keep interactive filters, forms and charts in client components. Avoid shared caches for personalized results.
- <b>Verification</b> — Deep-link into a course and refresh. Test slow API startup, retry, lost connectivity, empty catalog and invalid sessions. Use accessible status messaging. Measure real media loading on mobile. See Architecture V4 for release gates.

Next.js App Router, React, TypeScript, TanStack Query and Zod. Keep local fixtures behind the same data interface as the API. Never ship sample courses as the production fallback.

| Suggested path under src/ | Responsibility |
| --- | --- |
| app/layout.tsx and nested layouts | PublicLayout and separate Student, Branch and HQ layouts. Restore scroll on Back. |
| shared/ui/ | Button, Field, Dialog, Accordion, Media, StatusMessage and responsive container |
| features/home/ | HomePage, section registry, CMS payload validation and per-section fallbacks |
| features/catalog/ | CatalogPage, CourseCard, FilterBar, CourseDetail, URL parsing and queries |
| features/centers/ | CenterFinder, CenterResults and availability states |
| features/inquiries/ | InquiryForm, submission state and receipt |
| services/ | Typed HTTP client, generated OpenAPI types and public API adapters |
| styles/tokens.css | Shared brand variables, typography, spacing, focus and motion |

### 2 · Proposed public UI defaults

Use these as starting values for CSS. Confirm visual fit in the browser. The earlier portal token table applies to internal screens.

```css
:root {
  --ink: #061c42;
  --accent: #ffb518;
  --green: #00604d;
  --paper: #faf8f2;
  --muted: #465970;
  --gutter: clamp(1rem, 5vw, 5rem);
  --space-section: clamp(2rem, 5vw, 5rem);
  --radius-card: 1rem;
}
.container {
  width: min(80rem, 100% - 2 * var(--gutter));
  margin-inline: auto;
}
.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
  gap: 1.5rem;
}
```

- Use Inter for body and controls. Reserve Playfair Display Bold Italic for headline emphasis. Use navy text on saffron. Preserve the original seal and its proportions.
- <b>360–767 px</b> — Menu drawer, stacked hero, one-column course list, wrapped filters and full-width form controls. Keep the primary action above supporting media.
- <b>768–1199 px</b> — Two-column course layout when space allows. Collapse navigation before labels collide.
- <b>1200 px and up</b> — Split hero, horizontal navigation and three course columns. Keep long course titles visible. Use a 44 px minimum touch target and visible keyboard focus.
- Load the hero eagerly with responsive sources. Reserve media dimensions. Lazy-load lower sections. Use separate assets for each prominent placement, captions for video and a still for reduced motion. Hide playback controls until actual video is available.

### 3 · Homepage component map

The CMS supplies ordered placements. Map each type to an allowlisted component. Render navigation and footer once in the layout. Skip unknown or unpublished sections and remove their anchor links.

| Slots | React components | Data and interaction |
| --- | --- | --- |
| 01–04 | AnnouncementBar, SiteHeader, Hero, RecognitionStrip | Respect display windows. Courses → /courses. Find a center → /centers. Display approved recognition only. |
| 05–06 | InterestFilters, FeaturedCourses | Read published category counts and ranked IDs. Route selection to /courses?categoryId=… . Show an inquiry if the catalog is empty. |
| 07–10 | FoundationStory, Benefits, ImpactStats, LearningJourney | Approved editorial content and dated metrics. Hide unverified totals. Render the journey as an ordered list. |
| 11–12 | ClassroomVideo, LearnerStories | Independent media. Offer keyboard playback and pause. Display authorized stories only. |
| 13–15 | CertificateLookup, CenterFinder, LifeGallery | Gate lookup on service availability. Search city, state or PIN code. Restore focus when closing a gallery image. |
| 16–20 | PartnerBanner, NewsFeed, FAQ, CounselingCTA, SiteFooter | Partner → /franchise. Student → /inquire. General help → /contact. Exclude expired news. Use accessible disclosure buttons. |

### 4 · API integration and state

Base path <code>/api/v1</code>. These routes come from Architecture V4. The field names in the TypeScript example are a proposed UI adapter, pending the final OpenAPI schemas.

| Endpoint | UI behavior |
| --- | --- |
| GET /public/home | Render ordered sections and media. Resolve featured IDs as a group. Preserve order and skip retired courses. |
| GET /public/courses | Send categoryId, q, centerId, cursor and limit. Read items, nextCursor and category counts. Deduplicate by ID. |
| GET /public/centers | Send city, state, postalCode and optional courseId. Do not default to a state. Offer an inquiry when no match exists. |
| GET /public/pages/\{slug\} | Load published editorial content. A missing page gets a useful 404 with navigation. |
| POST /public/inquiries | Submit type, contact, preferences and applicable IDs. Show the receipt only after 202. Reuse the submission key on network retries. |

```ts
type CourseCardModel = {
  id: string
  slug: string
  title: string
  categoryIds: string[]
  image?: { src: string; alt: string }
  summary?: string
  durationLabel?: string
}
type Filters = { q?: string; categoryId?: string; centerId?: string }
const catalogKey = (f: Filters, limit = 12) =>
  ['public', 'courses', f.q?.trim() || '', f.categoryId || '',
   f.centerId || '', limit] as const
```

Use the URL as the source of truth for filters. Debounce typing by 300 ms, cancel stale requests, reset pagination on filter changes and pass nextCursor as the infinite query page parameter. Keep contact details out of URLs.<br /><b>Proposed contract</b> — [KSDF-Public-API.openapi.yaml](https://chatgpt.com/library?file_id=libfile_fde3_f-9c90c83d167081919ee61db059993a98_883bf05758888191b07a1be8849e601e&account_id=personal). The public API handoff in Architecture V4 defines category labels, ranked hydration, slug resolution, offering availability, receipts and verification. Generate client types from the spec. Backend conformance remains unverified.

### 5 · Screen states and acceptance checks

| Condition | Expected behavior |
| --- | --- |
| Loading or refresh | Reserve card space. Keep existing results during refresh and announce completion. |
| Zero published courses | Show general inquiry with optional location and no course ID. |
| Filtered list empty | Keep selected filters, offer Clear filters and preserve the inquiry link. |
| One course or hundreds | Feature one item naturally. Paginate larger collections. Never branch on a category name. |
| Missing image or video | Use a distinct branded placeholder or omit media. No broken controls. |
| Retired course or full center | Disable application for that offering. Offer alternatives and counseling. |
| API error or timeout | Keep user input. Show retry and distinguish failure from empty results. |
| Inquiry submitted | Show reference and next step. Do not imply admission or a reserved seat. |

<b>Build order</b> — Shared shell and tokens → catalog with fixtures → course details → CMS homepage → centers and inquiries → live API integration → regression checks.

- [ ] Verify 0, 1, 5 and 500 courses, multi-category membership and category rename without a frontend release.
- [ ] Test direct links, reload, Back, rapid searches and unavailable courses. Confirm no stale results replace current ones.
- [ ] Exercise student, partner and general inquiries. Confirm correct destinations and one receipt on retry.
- [ ] Test 360, 390, 768, 1280 and 1440 px, keyboard-only navigation, 200% zoom, reduced motion and visible focus.
- [ ] Check that sample names, claims, illustrative media and unsupported controls are absent from production.

---

<b>Keshab Skill Development Foundation · Four portals and CRM · Design review</b><br />[Earlier private demo with provisional branding](https://ksdf-classroom-lab-3197.tawnyember128.chatgpt.site) · Sample data only. Switch roles at the top. Reload to start over.<br />Requirements <mention url="https://app.notion.com/p/43b334c15d1c8170ab77f97501975450">1. Problem Analysis and Product Requirements — V4</mention><br />Architecture <mention url="https://app.notion.com/p/43b334c15d1c81aa9be8cc27339060af">2. System Architecture and Tech Stack Design — V4</mention>

## 1. User flows & information architecture

[Editable Figma role map](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=2-2)

- <b>Owner</b> — Branch timetable → uncovered class → available teachers → conflict check → confirm assignment.
- <b>Branch admin</b> — Application → capacity check → confirm enrollment. Refresh stale seats and offer another batch if full.

### Classroom workflow

Can a teacher record the final class, correct a submission and see when Head Office has accepted it? Can a student tell why a certificate is still pending? The admissions example uses a separate incoming group so the current class stays unchanged.

### Navigation and screen coverage

| Role | Clickable now | Planned navigation |
| --- | --- | --- |
| Teacher | Register, lesson log, returned evidence | Today, batches, assessments, history |
| Head Office | Review one submission, return or verify, issue a sample | Overview, centers, curriculum, reviews, exams, awards |
| Student | Progress, final result and sample certificate | Home, applications, schedule, results, credentials |
| Branch admin | Last seat and waitlist | Admissions, students, timetable |
| Franchise owner | Planned | Branch overview, staff, batches, transfers, license |

### Walkthrough

```mermaid
flowchart TD
 A["Teacher marks attendance"] --> B["Submit lesson topic"]
 B --> C{"HQ reviews evidence"}
 C -->|Return with reason| D["Correct the register or topic"]
 D --> B
 C -->|Verify| E["Student sees 10 of 10 verified"]
 E --> F["HQ issues sample award"]
 F --> G["Student views certificate"]
```

1. Choose <b>Mark all present</b>, then mark one student absent. Check the updated count and open <b>Lesson log</b>.
2. Submit and switch to <b>Head Office</b>. Return the record with a reason. Switch to <b>Teacher</b>, correct the topic and resubmit.
3. Verify from Head Office. Compare the student view before and after issuing the sample certificate. The example assumes earlier attendance and a passing final result.
4. Switch to <b>Branch admin</b> and confirm the final seat. Check that the second applicant is waitlisted.

### Head Office workspace

Use <b>Organization</b> to manage people, reporting lines and access. Use <b>Branches</b> to see the same assignments grouped by location. A user sees only modules covered by a current grant. A title alone never unlocks a menu.

```mermaid
flowchart TD
 A["Search directory"] --> B{"Existing employee?"}
 B -->|Yes| C["Open current assignments"]
 B -->|No| D["Create employee record"]
 D --> C
 C --> E["Set employer, manager and locations"]
 E --> F{"Needs system access?"}
 F -->|No| G["Save staff record"]
 F -->|Yes| H["Preview actions by location"]
 H --> I{"Within delegated scope?"}
 I -->|No| J["Remove excess access"]
 J --> H
 I -->|Yes| K["Save grants and invite"]
```

<b>Change of duties</b> — Open profile → select transfer or temporary cover → choose dates and destination → compare old and new grants → resolve overlaps → confirm → check both branch rosters.<br /><b>Departure</b> — Preview sessions and uncovered classes → confirm suspension → end access immediately → assign handover tasks → archive employment history. Show an overdue handover separately from the access status.<br /><b>Department setup</b> — Create a department → add titles → select a lead → assign employees. Prevent reporting loops and show impacted employees before retirement.

### Four-portal navigation

| Workspace | Main navigation | Entry and handoff |
| --- | --- | --- |
| Public | Home, About, Services, Courses, Centers, Admissions, Franchise, News, Contact, Policies, Login | Course → center → inquire or apply. Franchise → interest form. General questions go to support. |
| Student | Applications, learning, schedule, attendance, results, credentials, support | Sign in → track application → confirmed enrollment → student dashboard. Existing learners retain one account. |
| Branch | Today, student CRM, admissions, batches, academics, team, reports | Counselor → assigned inquiries → next task. Teacher → assigned register. Owner → staffing and capacity. |
| Head Office | Overview, both CRM pipelines, organization, franchises, academics, review, certificates, CMS, reporting | Show only authorized modules. Use a workspace selector when multiple memberships apply. |

### Student acquisition

```mermaid
flowchart TD
 A["Course and center"] --> B{"Visitor choice"}
 B -->|Ask| C["Receipt and lead assignment"]
 C --> D["Counseling and follow-up"]
 D --> E["Application"]
 B -->|Apply now| E
 E --> F{"Identity and seat confirmed?"}
 F -->|No| G["Resolve duplicate or offer another batch"]
 G --> E
 F -->|Yes| H["Enrollment and student portal"]
```

If the requested branch is unavailable, keep the inquiry in the HQ queue. Show the reference and explain that no seat has been reserved. A counselor can defer with a date or close with a reason.

### Franchise acquisition

```mermaid
flowchart TD
 A["Partner interest"] --> B["HQ qualification"]
 B --> C["Documents and site review"]
 C --> D{"Management decision"}
 D -->|Revise| C
 D -->|Reject| E["Close with reason"]
 D -->|Approve| F{"Agreement and fee confirmed?"}
 F -->|Pending| G["Record missing item and follow-up"]
 G --> F
 F -->|Yes| H["Complete onboarding and license checks"]
 H --> I["Activate center and enable branch access"]
```

### CMS publishing

Editor selects page → saves draft → previews desktop and mobile → requests review. Publisher returns feedback or publishes a revision. Keep the existing public version available while changes are pending. Restore a previous version through a reviewed publication.

### CRM interaction rules

- Desktop uses a pipeline summary, priority list and decision panel. Mobile stacks the same evidence above the main action. Keep the active center visible.
- Branch counselors see only permitted student leads. The prototype shows an HQ user with both pipelines. Separate franchise documents and staff notes from student views.
- Lead detail should surface owner, source, timeline, contact preferences and next action. Empty queues show no pending work. Failed writes preserve inputs. Stale decisions require a refresh.
- Show submitted, confirmed and converted as distinct states. After conversion, link to the authoritative enrollment or branch. A retry must reopen the existing outcome.

### Public website · Page inventory and navigation

<b>Design direction</b> — Keep the original seal on white. Use navy for the main message, saffron for the primary action and green for supporting navigation. Use region-neutral imagery and load locations from the active center directory. Older illustrations are placeholders.

| Routes | Visitor goal | Content source |
| --- | --- | --- |
| / and /menu | Choose training, a center or a partnership | CMS navigation and featured links |
| /about and /services | Understand the foundation and its work | Approved company profile and service descriptions |
| /courses and /courses/\{slug\} | Compare courses, inspect topics, inquire or apply | Published course catalog |
| /centers | Select a location or ask for help | Active branch directory |
| /admissions and /login | Review the choice and continue to a secure application | Admissions and identity services |
| /inquire and its receipt | Ask a counselor without reserving a seat | Student CRM |
| /franchise, partner inquiry and receipt | Express interest in opening a center | HQ franchise CRM |
| /contact, support message and receipt | Route a general request without creating a sales lead | Support inbox |
| /notices and /policies | Check current announcements and contact rules | Published CMS revisions |

<b>Desktop</b> — Primary links remain visible. The logo returns home. <b>Mobile</b> — The menu groups company information, services and notices. Home links to courses, centers and partner opportunities. The footer retains login, policies and contact.

### Public CMS integration

1. An editor prepares the page, selects existing course or center records, supplies alternative text and previews both widths.
2. A publisher checks claims, link destinations, policy wording and mobile layout. Returned drafts preserve the last live revision.
3. Publish only approved revisions. Refresh affected routes and navigation. When an offering closes, remove its application action and offer an inquiry instead.
4. Monitor submissions by destination. A retry must reuse the original reference. Keep all identifiable receipt details out of public search and caches.

<b>Before launch</b> — Verify available courses, durations, fees, actual center addresses, partner criteria and support channels with the foundation. Approve legal copy and contact preferences. The demo uses fictional people, selected examples and fixed references. No live requests are sent.

## 2. Low-fidelity wireframes

### Public wireframes

[Desktop home](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-3380) · [Mobile home](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-3592)<br />The grayscale set covers Home, Courses, Centers, Student inquiry and Franchise on each device. Review the order of decisions before styling.

[Open five grayscale frames](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=2-33)<br />Each mobile screen starts with role and branch context, followed by a summary, supporting records and the next action.

| Role | First decision | Exception |
| --- | --- | --- |
| Teacher | Check attendance | Unmarked learner |
| Head Office | Verify evidence | Missing topic log |
| Student | Check award status | Pending review |
| Branch admin | Confirm last seat | Batch just filled |
| Owner | Assign teacher | Overlapping session |

## 3. High-fidelity design & design system

### Courses page · Concept E

[Desktop catalog](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=26-2) · [Mobile catalog](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=26-782) · [Course detail](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=26-369) · [Empty search](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=26-588)<br />The desktop homepage opens the catalog through Courses, Explore courses, interest filters and featured items. Select the Keshab logo in the desktop catalog to return. Mobile uses stacked cards and wrapped filters.

- Choose an interest → open a course → review practice tasks → ask about availability. The counseling preview lists the information needed. It does not transmit a request.
- Select the sample search → try the no-match example → clear search or seek guidance.
- All five offerings and their photos are illustrative. Resolve category labels, titles, media and learning outcomes from published catalog records. Show fees, schedules and locations only when confirmed. Follow CAT-01 through CAT-08. The prototype uses preset states.

### Current homepage · Concept E · 20 modules

[Open the full scrolling desktop preview](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=23-2). Use Present and scroll through the 5,608 px layout. Each numbered section can move independently. Text and imagery within each section are combined artwork.

| Part | Modules |
| --- | --- |
| 1 | Announcement · Navigation · Hero · Trust and recognition · Explore by interest |
| 2 | Featured courses · About the foundation · Why choose Keshab · Our impact · Learning journey |
| 3 | Classroom video · Student stories · Certificate verification · Center finder · Student life gallery |
| 4 | Partnerships · News and events · FAQ · Admission and counseling · Footer |
| This study shows all slots for review. Apply CAT-01 through CAT-08 at publication. Suppress unapproved material. The video posters, search, verification and FAQ controls are visual examples. The separate catalog study below demonstrates filtering. |  |

### Concept E · Configurable course catalog

[All courses](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=20-2) · [Digital](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=20-30) · [Electronics](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=20-54) · [Business](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=20-78) · [Empty catalog](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=20-102)<br />In Present mode, switch category filters and return to All. Each example title, category and thumbnail stands in for a future catalog entry. No sample course is confirmed. The separate empty state shows the inquiry fallback.<br />Use the navy, saffron and emerald homepage for future development. Center search supports city, state or PIN code without limiting results to any single state. Use separate media for each course, classroom and partner section. Classroom and partner videos are poster concepts only. Show optional sections once approved content is available.<br />Only the catalog filter interactions are wired in this desktop study. The surrounding image is a static visual reference. See CAT-01 through CAT-06 for implementation and release rules.

### Earlier design · Option C · Cinematic education

[Desktop start](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=16-2) · [Mobile start](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=16-1227)<br />Use Present to follow the two main journeys. Explore courses → Spreadsheet Essentials → Find a center → Ask about Jajpur → sample receipt. For partnership inquiries, open the partnership section on Home and review the sample request.

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Course details | [Open](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=16-115) | [Open](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=16-1322) |
| Centers | [Open](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=16-168) | [Open](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=16-1367) |
| Partnerships | [Open](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=16-373) | [Open](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=16-1541) |
| Support | [Open](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=16-620) | [Open](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=16-1750) |
| The original seal sits beside an editable wordmark. Playfair Display headings pair with Inter controls. Navy #06182A, ivory #FCF8EF and saffron #FFB51A carry through all 19 page pairs. The desktop headline overlays the workshop scene. Mobile separates the image and copy to protect legibility. |  |  |
| <b>Review boundary</b> — The photography is generated for illustration. Confirm the actual programs and center details before publication. The frames use stills and preset form states. Future video should offer pause and a reduced-motion still. Live search, form processing and authentication remain implementation work. |  |  |

### Previous illustrated prototype · 19 screens per device

Open Home in Present mode. Use the first action to explore courses, the partner card to reach HQ or Contact to reach support.

| Starting point | Desktop | Mobile |
| --- | --- | --- |
| Home | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-2) | [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-1893) |
| Course details | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-171) | [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-2033) |
| Student inquiry | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-427) | [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-2246) |
| Partner inquiry | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-674) | [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-2449) |
| General support | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-1334) | [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-2992) |
| Sign-in handoff | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-1169) | [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=11-2857) |

<b>Review tasks</b> — Find a center, request a callback and explain whether a seat was reserved. Submit a partner example and identify who reviews it. Check that a general question reaches support. Confirm that a direct applicant can reach sign-in without contacting a counselor.<br /><b>Scope</b> — These are linked screen states. Editing fields, authentication, live catalog filtering, publishing tools and server responses remain implementation work.

[Teacher](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=2-233) · [Head Office](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=2-273) · [Student](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=2-313) · [Branch admin](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=2-353) · [Owner](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=2-393) · [Design system](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=2-433)<br />The 400 × 838 Figma screens use the original seal. The earlier interactive demo retains the provisional identity.

| Element | Treatment |
| --- | --- |
| Seal | Preserve the entire mark on white beside the full foundation name. Keep original proportions and lettering. |
| Navy #081E48 | Header, headings and summary panels |
| Saffron #FFAD27 | Progress highlights on navy |
| Green #096447 | Primary actions and verified outcomes |
| Slate #53637A and mist #F3F6FA | Supporting text and page background |
| Inter | 31 px bold title, 19 px section heading, 15 px body, 13 px labels |
| Layout | 4, 8, 12, 16, 24 and 32 px spacing. Use 8–16 px corners. |
| Interaction | Target 44 px controls. Use text alongside color, visible keyboard focus and announced errors. Compact status tags are read-only. |
| Responsive | Wrap long names on mobile. Place summary alongside records on desktop. Keep actions close to evidence. |

### Workforce screen pairs

These editable Figma frames show representative states with fictional records. They are separate from the earlier clickable classroom demo.

| Task | Desktop 1440 × 1024 | Mobile 390 × 844 |
| --- | --- | --- |
| Employee directory | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=4-2) | [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=4-54) |
| Branch coverage | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=4-87) | [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=4-139) |
| Departments | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=4-172) | [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=4-224) |
| Review invitation | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=4-257) | [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=4-309) |
| Access by location | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=4-342) | [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=4-394) |
| Suspension and handover | [Desktop](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=4-427) | [Mobile](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=4-479) |
| Desktop uses persistent navigation and side-by-side fields. Mobile stacks records with a primary action after the list. Keep branch and employee context visible on confirmation screens. |  |  |

### Workforce usability checks

- [ ] Find the branch with two gaps and identify the missing manager.
- [ ] Explain why Mira can verify evidence in Jajpur but only view it in Cuttack.
- [ ] Confirm a designation change adds no permissions and a duplicate profile can be avoided.
- [ ] Suspend access while a batch still needs a replacement. Confirm which tasks remain.

### Clickable CRM walkthroughs

Open a frame and use Present. Choose the highlighted action to advance. The pipeline tabs switch between the two scenarios.

| Scenario | Desktop | Mobile |
| --- | --- | --- |
| Student inquiry to admission | [Start](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=9-831) | [Start](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=9-1329) |
| Franchise inquiry to activation | [Start](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=9-1080) | [Start](https://www.figma.com/design/HDGoU1qOI3Zgt8VvUD8Ui0?node-id=9-1494) |

Each scenario has four frames per device covering queue, detail, final checks and confirmation. The samples start with an existing lead and reset when you return to the queue. Dashboard totals are illustrative. Public forms, CMS editing, actual record updates and exception screens are specified separately and remain outside these click-throughs.

### CRM review tasks

- [ ] Explain why an inquiry receipt does not guarantee a seat.
- [ ] Locate Nisha’s preferred batch and identify the point where an admission is confirmed.
- [ ] Identify what remains after franchise approval. Explain why an unpaid fee prevents activation.
- [ ] Verify with a counselor that no franchise data appears in branch search or exports during implementation.

### Production states to design next

- Preserve unsent edits on network failure. Show Retry and confirm successful storage before locking the register.
- On a seat conflict, refresh capacity and offer another batch. Waitlisting remains a proposed business rule.
- For stale review decisions, show the latest revision and require a fresh review.
- Show individual eligibility blockers, processing status, failed jobs and revoked awards. Use authenticated permissions in place of the demo role selector.

### Usability review

- [ ] A teacher records five learners with one absence in under 45 seconds without help.
- [ ] A reviewer returns a submission and the teacher locates the reason without prompting.
- [ ] A student explains the difference between verified completion and issuance.
- [ ] A branch administrator identifies who received the final seat.
- [ ] Repeat at 360 px and desktop widths. Record completion time, errors and the first point of hesitation for each task.

These are proposed test criteria. Participant testing and mobile accessibility review are pending.

