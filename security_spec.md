# Security Specification — BK Pintar SD (Firestore Rules TDD)

## 1. Data Invariants

1. **Strict Ownership Isolation**: Every student profile (`/users/{userId}/students/{studentId}`) and counseling journal entry (`/users/{userId}/students/{studentId}/journals/{journalId}`) belongs exclusively to a verified authenticated counselor (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. **PII Isolation**: Counselor email and profile data under `/users/{userId}` can only be read (`get`) or written by `userId == request.auth.uid`. Blanket `list` on `/users` is forbidden.
3. **Master Gate Integrity**: A journal entry under `/users/{userId}/students/{studentId}/journals/{journalId}` cannot be created, read (`get`), updated, or deleted unless the parent student document `/users/{userId}/students/{studentId}` exists and has `ownerId == request.auth.uid`.
4. **Immutability & Temporal Integrity**: `ownerId`, `id`, `studentId`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must strictly equal `request.time`.
5. **Bounded Payloads & Regex Guards**: All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), all strings enforce explicit `size()` limits matching `firebase-blueprint.json`, `hd.pusatEnergi` is strictly bounded to length `5`, and `matrix` values are integers in `1..22`.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Path | Malicious Payload / Context | Expected Result |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Unauthenticated Read | `/users/u1/students/s1` | `auth = null`, `get` | `PERMISSION_DENIED` |
| 2 | Cross-Tenant Read/List | `/users/u1/students` | `auth.uid = 'u2'`, `list` | `PERMISSION_DENIED` |
| 3 | Unverified Email Write | `/users/u1/students/s1` | `email_verified = false`, `create` | `PERMISSION_DENIED` |
| 4 | Identity Spoofing (`ownerId`) | `/users/u1/students/s1` | `auth.uid = 'u1'`, `ownerId = 'u2'` | `PERMISSION_DENIED` |
| 5 | Shadow / Ghost Field Injection | `/users/u1/students/s1` | Valid fields + `isAdmin: true` | `PERMISSION_DENIED` |
| 6 | Client-Forged Timestamp | `/users/u1/students/s1` | `createdAt = Timestamp.fromMillis(0)` | `PERMISSION_DENIED` |
| 7 | Immortal Field Mutation | `/users/u1/students/s1` | `update` changing `ownerId` or `createdAt` | `PERMISSION_DENIED` |
| 8 | ID Poisoning (Path Traversal / Oversize) | `/users/u1/students/bad..id` | `studentId = 'bad..id'` or 500-char ID | `PERMISSION_DENIED` |
| 9 | Oversized String DoW Attack | `/users/u1/students/s1` | `observasiAwal` string length > 1000 | `PERMISSION_DENIED` |
| 10 | Unbounded / Invalid Array | `/users/u1/students/s1` | `hd.pusatEnergi` array with 6 items | `PERMISSION_DENIED` |
| 11 | Orphaned Subcollection Write | `/users/u1/students/missing/journals/j1` | Parent student `missing` does not exist | `PERMISSION_DENIED` |
| 12 | Cross-Parent Journal Hijack | `/users/u1/students/s1/journals/j1` | `studentId = 's2'` mismatching path `s1` | `PERMISSION_DENIED` |
