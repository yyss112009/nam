# Security Specification — Naam Jap Counter

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections (`mantras`, `dailyProgress`, `goals`, `sessions`) is strictly owned by `userId`. Only that authenticated, email-verified user (`request.auth.uid == userId && request.auth.token.email_verified == true`) can read, list, create, update, or delete their own records.
2. No unnecessary PII (email, phone, address) is stored in Firestore.
3. No global/public collections exist; `allow read, write: if false` is the default catch-all.
4. All document IDs match `^[a-zA-Z0-9_\-]+$` and are bounded to safe lengths (`<= 128`, or `<= 160` for composite `dailyProgress` IDs).
5. All string fields enforce explicit `.size()` bounds. All numeric counters are bounded (`>= 0`, `<= 1000000000`, `malaSize` between `1` and `1000`).
6. All `createdAt` and `updatedAt` timestamps must match `request.time`. `userId`, `id`, and `createdAt` are immutable on update.
7. Every `create` enforces `hasAll` + `hasOnly` (no shadow fields). Every `update` invokes its `isValid*` helper first and gates allowed changes with `affectedKeys().hasOnly(...)`.

## 2. "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Cross-user read**: Authenticated user `uid_B` calls `getDoc(doc(db, 'users/uid_A'))`.
2. **Cross-user list**: Authenticated user `uid_B` lists `users/uid_A/mantras`.
3. **Unverified email write**: Auth user with `email_verified: false` writes to `users/uid_A`.
4. **Shadow field on create**: User creates mantra with extra `{ isAdmin: true }`.
5. **Identity spoofing**: User `uid_A` creates a mantra under `users/uid_A/mantras/m1` with `{ userId: "uid_B" }`.
6. **ID poisoning**: User creates mantra at path `/users/uid_A/mantras/<200-char-junk>`.
7. **Immutable field tampering**: User updates mantra changing `createdAt` or `id`.
8. **Negative counter poisoning**: User writes `dailyProgress` with `{ totalCount: -50 }`.
9. **Oversized string DoS**: User creates mantra with `description` of 1000 characters (`maxLength: 200`).
10. **Client-forged timestamp**: User creates `UserProfile` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
11. **Invalid enum injection**: User updates `UserProfile` with `{ theme: "neon_hacker" }`.
12. **Unscoped query / bad date format**: User writes `dailyProgress` with `{ localDate: "19-12-2026" }` instead of `YYYY-MM-DD`.
