# 7. API Contracts & Integration Guide

<b>KSDF · Engineering draft · 19 December 2026</b><br /><mention url="https://app.notion.com/p/43b334c15d1c81aa9be8cc27339060af">2. System Architecture and Tech Stack Design — V4</mention><br />[KSDF-Admissions.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-e23a9893490c8191a80459e1881bfdfe_883bf05758888191b07a1be8849e601e&account_id=personal)

## Contract baseline

[KSDF-Platform-API.openapi.yaml](https://chatgpt.com/library?file_id=libfile_fde3_f-baef8ced011c8191ad2c395f18cc8d78_883bf05758888191b07a1be8849e601e&account_id=personal)<br />OpenAPI 3.1, draft 3, base path <code>/api/v1</code>. 114 operations across 97 paths and 101 schemas. Only the admission operation below is implemented from this contract. The demo queue and readiness probe are local helpers.

## Admission request

Send <code>POST /api/v1/registrations/{id}/admit</code> with an authorized bearer credential, an Idempotency-Key and the quoted current registration version in If-Match. The body contains only batchId.

```json
{"batchId":"00000000-0000-4000-8000-000000000004"}
```

The ID above belongs to the disposable seed. A 201 response returns the enrollment ID, version, studentId, courseId, batchId and ACTIVE status. Refresh the queue after success. A repeat with the same key and input must return the same enrollment after authorization.

## Client behavior

- <b>401 or 403</b> — restore authentication or remove restricted actions. Never retry as another actor.
- <b>404</b> — refresh the resource list without revealing out-of-scope records.
- <b>409</b> — reload capacity and state. Resolve changed payloads before creating a new request.
- <b>412 or 428</b> — retrieve the current version. Ask the user to review changed data.
- <b>422</b> — correct invalid fields before resubmission.
- <b>429 or 503</b> — respect retry guidance. For uncertain writes retain the original key and reconcile the result. The demo does not implement throttling.

## Integration rules

Read the franchise application version using its own ID before review. Never substitute the lead version. Validate contact channel fields, branch scope, schedule times and unique placement IDs in the service as well as the schema.

## Endpoint inventory

The following paths are relative to the base path. Generate clients from the linked YAML. Each release must test both permitted and denied calls.

### anonymous

- <code>GET /public/home</code> — getHome
- <code>GET /public/categories</code> — listCategories
- <code>GET /public/courses</code> — listCourses
- <code>GET /public/courses/featured</code> — getFeaturedCourses
- <code>GET /public/courses/by-slug/{slug}</code> — getCourseBySlug
- <code>GET /public/courses/{id}</code> — getCourse
- <code>GET /public/courses/{id}/offerings</code> — listOfferings
- <code>GET /public/centers</code> — listCenters
- <code>GET /public/pages/{slug}</code> — getPage
- <code>POST /public/inquiries</code> — submitInquiry
- <code>GET /verify/{code}</code> — verifyCertificate
- <code>POST /auth/login</code> — login
- <code>POST /auth/mfa/verify</code> — verifyMfa
- <code>POST /auth/register</code> — registerStudent
- <code>POST /auth/verify-email</code> — verifyEmail
- <code>POST /auth/accept-invitation</code> — acceptInvitation
- <code>POST /auth/password-reset-requests</code> — requestReset
- <code>POST /auth/password-resets</code> — resetPassword

### cookie+csrf

- <code>POST /auth/refresh</code> — refreshSession
- <code>POST /auth/logout</code> — logout

### self

- <code>GET /auth/workspaces</code> — listWorkspaces
- <code>GET /me</code> — getStudentProfile
- <code>POST /me/corrections</code> — requestCorrection
- <code>POST /registrations</code> — applyForCourse
- <code>GET /me/registrations</code> — myRegistrations
- <code>GET /me/enrollments</code> — myEnrollments
- <code>GET /me/schedule</code> — mySchedule
- <code>GET /me/exams</code> — myExams
- <code>GET /me/results</code> — myPublishedResults
- <code>GET /me/certificates</code> — myCertificates
- <code>GET /me/notifications</code> — myNotifications
- <code>GET /me/enrollments/{id}/progress</code> — myProgress
- <code>GET /certificates/{id}/download</code> — downloadCertificate
- <code>POST /me/registrations/{id}/withdraw</code> — withdrawRegistration
- <code>GET /auth/session</code> — getCurrentSession

### Branch admissions

- <code>GET /branches/{id}/registrations</code> — listApplications
- <code>POST /registrations/{id}/admit</code> — admitStudent
- <code>POST /registrations/{id}/decisions</code> — reviewApplication
- <code>POST /transfers</code> — requestTransfer

### HQ operations

- <code>POST /transfers/{id}/decisions</code> — decideTransfer
- <code>GET /branches</code> — listBranches
- <code>POST /branches</code> — createBranch
- <code>POST /branches/{id}/status</code> — changeBranchStatus

### Branch coordinator

- <code>POST /branches/{id}/batches</code> — createBatch
- <code>GET /branches/{id}/batches</code> — listBatches
- <code>GET /batches/{id}/roster</code> — listRoster
- <code>GET /batches/{id}/sessions</code> — listSessions
- <code>POST /batches/{id}/sessions</code> — scheduleSession
- <code>GET /exams/{id}/attempts</code> — listAttempts
- <code>POST /exams/{id}/attempts</code> — scheduleAttempt

### Teacher

- <code>GET /sessions/{id}/attendance</code> — getAttendance
- <code>PUT /sessions/{id}/attendance</code> — saveAttendance
- <code>POST /sessions/{id}/topics</code> — logTopics
- <code>POST /progress-submissions</code> — submitProgress
- <code>POST /attempts/{id}/results</code> — submitMarks

### HQ academic

- <code>GET /progress-submissions</code> — reviewQueue
- <code>GET /students</code> — listStudents
- <code>GET /courses</code> — listManagedCourses
- <code>POST /courses</code> — createCourse
- <code>POST /categories</code> — createCategory
- <code>POST /courses/{id}/versions</code> — createEdition
- <code>POST /curriculum-versions/{id}/publish</code> — publishEdition
- <code>POST /progress-submissions/{id}/decisions</code> — reviewProgress
- <code>POST /exams</code> — createExam
- <code>GET /results</code> — listResults
- <code>POST /results/{id}/publish</code> — publishResult
- <code>GET /enrollments/{id}/eligibility</code> — checkEligibility

### HQ credentials

- <code>POST /certificate-jobs</code> — issueCertificates
- <code>GET /certificate-jobs/{id}</code> — getCertificateJob
- <code>POST /certificates/{id}/revoke</code> — revokeCertificate
- <code>POST /certificates/{id}/replace</code> — replaceCertificate

### HQ auditor

- <code>GET /audit-events</code> — listAuditEvents

### Staff administrator

- <code>GET /employees</code> — listEmployees
- <code>POST /employees</code> — createEmployee
- <code>GET /branches/{id}/staff</code> — listStaff
- <code>POST /branches/{id}/staff</code> — inviteStaff
- <code>GET /departments</code> — listDepartments
- <code>POST /departments</code> — createDepartment
- <code>PATCH /departments/{id}</code> — updateDepartment
- <code>GET /designations</code> — listDesignations
- <code>POST /designations</code> — createDesignation
- <code>PATCH /designations/{id}</code> — updateDesignation
- <code>POST /employees/{id}/assignments</code> — assignEmployee
- <code>POST /employees/{id}/invitations</code> — inviteEmployee
- <code>POST /employees/{id}/suspend</code> — suspendEmployee

### Access administrator

- <code>GET /roles</code> — listRoles
- <code>POST /roles</code> — createRole
- <code>PATCH /roles/{id}</code> — updateRole
- <code>POST /employees/{id}/access-preview</code> — previewPermissions
- <code>POST /employees/{id}/grants</code> — grantAccess
- <code>POST /memberships/{id}/revoke</code> — revokeMembership

### Counselor

- <code>GET /crm/leads</code> — listLeads
- <code>POST /crm/leads</code> — createLead
- <code>GET /crm/leads/{id}</code> — getLead
- <code>POST /crm/contacts</code> — createContact
- <code>GET /crm/contacts/{id}</code> — getContact
- <code>GET /crm/leads/{id}/activities</code> — listActivities
- <code>POST /crm/leads/{id}/activities</code> — logActivity
- <code>POST /crm/leads/{id}/transitions</code> — moveLead
- <code>POST /crm/leads/{id}/applications</code> — linkApplication

### CRM manager

- <code>POST /crm/leads/{id}/assignments</code> — assignLead
- <code>GET /crm/metrics</code> — leadMetrics

### HQ partner reviewer

- <code>POST /crm/franchise-applications/{id}/reviews</code> — reviewPartner
- <code>GET /crm/franchise-applications/{id}</code> — getPartnerApplication

### CMS editor

- <code>GET /cms/pages</code> — listPages
- <code>POST /cms/pages</code> — createPage
- <code>GET /cms/pages/{id}/revisions</code> — listRevisions
- <code>POST /cms/pages/{id}/revisions</code> — createRevision
- <code>GET /cms/revisions/{id}</code> — getRevision
- <code>POST /cms/revisions/{id}/submit</code> — submitRevision
- <code>GET /cms/assets</code> — listAssets
- <code>POST /cms/assets</code> — uploadAsset

### CMS publisher

- <code>POST /cms/revisions/{id}/decisions</code> — decideRevision
- <code>POST /cms/pages/{id}/unpublish</code> — unpublishPage

## Contract backlog

Add MFA enrollment and recovery, session management, curriculum retirement, CRM follow-up management, partner evidence review, staff handovers and scheduled publishing. Version incompatible changes and rerun consumer tests.

