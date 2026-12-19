# 5. Authorization, RBAC & Permission Matrix

**KSDF · Engineering draft · 19 December 2026**
Source: [2. System Architecture and Tech Stack Design — V4](./02-system-architecture-and-tech-stack-design-v4.md)
[KSDF-Admissions.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-e23a9893490c8191a80459e1881bfdfe_883bf05758888191b07a1be8849e601e&account_id=personal)

## Proposed responsibilities

The roster is a permission design. HQ still needs to confirm employees, employment relationships and access approvers. One employee may have multiple time-limited assignments. A job title alone grants nothing.

## Access decision

1. Resolve the authenticated account and current membership. Reject suspended, revoked, future or expired assignments.
2. Match the operation permission. Apply resource ownership, branch, teacher assignment and pipeline restrictions in the database query.
3. Recheck before changes and retries. Deny missing scope. Log sensitive decisions without storing secrets.

## Scope boundaries

- Student — own profile and records only. Guardian disclosure requires a separate approved permission.
- Branch owner — own locations and delegated staff actions only. No HQ grants. A teacher sees assigned batches only.
- HQ — separate academic, credential, operations, HR, access administration, partner review and audit responsibilities. No universal access by default.
- CRM — assigned records only. Franchise leads require HQ authorization. Managers need explicit reporting scope.
- CMS — an editor prepares revisions. An authorized publisher makes the release decision.

## Operation mapping

All 114 operations are assigned below. The demo uses a fixed synthetic actor and direct grants. The proposed roles are not provisioned. Anonymous verification and recovery operations still require their expected proof. Self refers to the current account. Cookie operations require CSRF validation.

- **anonymous (18)** — `getHome`, `listCategories`, `listCourses`, `getFeaturedCourses`, `getCourseBySlug`, `getCourse`, `listOfferings`, `listCenters`, `getPage`, `submitInquiry`, `verifyCertificate`, `login`, `verifyMfa`, `registerStudent`, `verifyEmail`, `acceptInvitation`, `requestReset`, `resetPassword`
- **cookie+csrf (2)** — `refreshSession`, `logout`
- **self (15)** — `listWorkspaces`, `getStudentProfile`, `requestCorrection`, `applyForCourse`, `myRegistrations`, `myEnrollments`, `mySchedule`, `myExams`, `myPublishedResults`, `myCertificates`, `myNotifications`, `myProgress`, `downloadCertificate`, `withdrawRegistration`, `getCurrentSession`
- **Branch admissions (4)** — `listApplications`, `admitStudent`, `reviewApplication`, `requestTransfer`
- **HQ operations (4)** — `decideTransfer`, `listBranches`, `createBranch`, `changeBranchStatus`
- **Branch coordinator (7)** — `createBatch`, `listBatches`, `listRoster`, `listSessions`, `scheduleSession`, `listAttempts`, `scheduleAttempt`
- **Teacher (5)** — `getAttendance`, `saveAttendance`, `logTopics`, `submitProgress`, `submitMarks`
- **HQ academic (12)** — `reviewQueue`, `listStudents`, `listManagedCourses`, `createCourse`, `createCategory`, `createEdition`, `publishEdition`, `reviewProgress`, `createExam`, `listResults`, `publishResult`, `checkEligibility`
- **HQ credentials (4)** — `issueCertificates`, `getCertificateJob`, `revokeCertificate`, `replaceCertificate`
- **HQ auditor (1)** — `listAuditEvents`
- **Staff administrator (13)** — `listEmployees`, `createEmployee`, `listStaff`, `inviteStaff`, `listDepartments`, `createDepartment`, `updateDepartment`, `listDesignations`, `createDesignation`, `updateDesignation`, `assignEmployee`, `inviteEmployee`, `suspendEmployee`
- **Access administrator (6)** — `listRoles`, `createRole`, `updateRole`, `previewPermissions`, `grantAccess`, `revokeMembership`
- **Counselor (9)** — `listLeads`, `createLead`, `getLead`, `createContact`, `getContact`, `listActivities`, `logActivity`, `moveLead`, `linkApplication`
- **CRM manager (2)** — `assignLead`, `leadMetrics`
- **HQ partner reviewer (2)** — `reviewPartner`, `getPartnerApplication`
- **CMS editor (8)** — `listPages`, `createPage`, `listRevisions`, `createRevision`, `getRevision`, `submitRevision`, `listAssets`, `uploadAsset`
- **CMS publisher (2)** — `decideRevision`, `unpublishPage`

## Required negative tests

- [ ] A teacher outside the batch cannot view its roster or save attendance.
- [ ] A revoked employee cannot replay a successful request or download a prior export.
- [ ] An administrator cannot grant themselves privileges or remove the last recovery administrator.
- [ ] A branch counselor cannot access partner leads by changing an ID.
- [ ] Reconcile certificate-holder download with the separate HQ download exception before granting staff access.
