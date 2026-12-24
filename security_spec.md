# Security Specification — Triveni Secondary School SMIS

## Data Invariants
1. **Default Deny**: All unmatched Firestore paths are denied read and write by default.
2. **Role Integrity**: No user may self-assign or escalate their `role` in `/users/{uid}`. Privileged roles (`super_admin`, `principal`, `school_admin`, `teacher`, `accountant`, `exam_controller`, `content_editor`, `dept_head`) are strictly verified via Firestore database documents (`get(/databases/$(database)/documents/users/$(request.auth.uid))`) or the verified bootstrap admin email (`filestore.bib@gmail.com` with `email_verified == true`).
3. **PII Isolation**: `/students`, `/marks`, `/admissions`, `/feeRecords`, `/payments`, `/messages`, and `/attendance` are NEVER publicly readable or listable. Only authorized staff roles (or the linked student/parent for their own read-only data) can access private records.
4. **Public Read Surface**: Only explicitly published non-PII content (`schoolSettings`, `navigation`, `homepageSections`, `sliders`, `pages`, `notices`, `programs`, `teachers` where `isPublic == true`, `smc`, `events`, `galleryAlbums`, `media`, `downloads`, `results` where `published == true`, and sanitized `admissionStatus` lookup by exact `applicationNo`) is readable publicly.
5. **No Blanket `list` on Private Collections**: Every `list` rule validates role membership or ownership against `resource.data`.
6. **Path ID Hardening**: All single-document operations validate `isValidId(docId)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
7. **Size & Type Guards**: String payloads are strictly length-bounded to prevent Denial-of-Wallet attacks.
8. **Immutable Audit Logs**: `/activityLogs` is append-only for authorized staff; updates and deletes are forbidden except by `super_admin`.

## Dirty Dozen Test Payloads (Must All Return PERMISSION_DENIED)
1. Unauthenticated read of `/students/stu_1`.
2. Unauthenticated list of `/admissions`.
3. Student user attempting `updateDoc` on `/users/{uid}` setting `role: "super_admin"`.
4. Unverified token with spoofed email `filestore.bib@gmail.com` (`email_verified: false`) writing `/schoolSettings/main`.
5. Content editor attempting to read `/feeRecords/fee_1` or `/payments/pay_1`.
6. Public user submitting `/messages/msg_1` with a 50,000-character message body.
7. Public user reading `/notices/draft_1` where `published == false`.
8. Unauthenticated user writing `/results/res_1` or setting `published: true`.
9. Teacher attempting to delete `/activityLogs/log_1`.
10. Parent attempting to modify `/attendance/att_1`.
11. Unauthenticated user listing `/users` collection to enumerate emails.
12. Attacker injecting a 500-char invalid document ID containing slashes/symbols to `/notices/{id}`.
