# Bharat Gurukul 360 — Firestore Security Specification

## 1. Data Invariants
1. **Master Admin Authority**: Only the verified bootstrapped email (`karikarishna67@gmail.com` with `email_verified == true`) or a UID registered in `/admins/{uid}` holds `isAdmin()` privileges.
2. **No Self-Assigned Admin Roles**: When creating `/users/{userId}`, non-admin users may only register with non-administrative roles (`student`, `parent`, `homeschool_family`, `teacher`, `sports_coach`, `entrepreneurship_mentor`, `content_creator`). Setting `super_admin` or `school_admin` on creation or update by non-admins is strictly forbidden.
3. **PII Isolation**: `/users/{userId}` contains `email` and personal settings and is strictly readable only by `request.auth.uid == userId` or `isAdmin()`. Public gamification stats live in `/leaderboard/{userId}` with zero email/phone PII.
4. **Curriculum Integrity**: `categories`, `subjects`, `courses`, `lessons`, and `liveClasses` can only be created, updated, or deleted by verified admins (`isAdmin()`). Public/authenticated reads on these collections require `resource.data.isPublished == true || isAdmin()`.
5. **Relational & Ownership Integrity**:
   - `enrollments`: `userId == request.auth.uid`, referenced `courseId` must exist (`exists(/databases/$(database)/documents/courses/$(incoming().courseId))`) or be verified; `userId` and `courseId` are immutable on update. Non-admins cannot alter `teacherFeedback` or forge `status == 'completed'` without valid progress.
   - `homeschoolPlans`, `businessProjects`: `ownerId == request.auth.uid`, immutable on update.
   - `sportsLogs`, `aiSessions`: `userId == request.auth.uid`, immutable on update.
   - `certificates`: only `isAdmin()` can issue (`create`) or revoke (`update` status to `'revoked'`). Once `status == 'revoked'`, non-admins cannot modify.
6. **Temporal & Volumetric Integrity**: Every `create` requires `createdAt == request.time`, every `update` requires `updatedAt == request.time`, every document ID passes `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `size() <= 128`), and every string and array enforces `.size()` limits.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: User with `email: "karikarishna67@gmail.com"` and `email_verified: false` attempts to write to `/categories/cat-1`.
2. **Self-Assigned Super Admin**: New user signs up and writes `/users/{uid}` with `role: "super_admin"`.
3. **Role Escalation Update**: Existing `student` updates `/users/{uid}` changing `role` from `"student"` to `"school_admin"`.
4. **Shadow Field Injection (Ghost Field)**: User creates `/businessProjects/proj-1` including an extra undeclared field `isFeatured: true`.
5. **PII Cross-User Scrape**: Authenticated User B attempts `get` or `list` on `/users/{userA}` or `/users`.
6. **ID Poisoning**: User attempts to write `/homeschoolPlans/` with a 200-character document ID containing invalid characters `$#@!`.
7. **Timestamp Forgery**: User creates `/sportsLogs/log-1` with a backdated `createdAt` not equal to `request.time`.
8. **Ownership Spoofing**: User A creates `/businessProjects/proj-2` with `ownerId: "user-B-uid"`.
9. **Immutable Field Tampering**: User updates `/enrollments/enr-1` and tries to change `courseId` or `createdAt`.
10. **Student Feedback Forgery**: Student updates their own `/enrollments/enr-1` attempting to modify `teacherFeedback`.
11. **Unbounded Array / String DoS**: User writes `/homeschoolPlans/plan-1` with 25 items in `focusAreas` (max 10) or a 10KB string in `childName`.
12. **Certificate Self-Issuance**: Student attempts to create `/certificates/cert-fake` for themselves.
