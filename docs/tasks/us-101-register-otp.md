# US-101: Register with email and an OTP

**Status:** built, waiting for the user to try the screens (Stop 3). Q1 to Q5 are decided. Items marked "New" were not covered by the docs and were approved with the plan on 31/12/2026.

## Goal

A guest creates an account with an email, password and display name, enters the 6-digit code sent to that email, and is signed in automatically.

## References

| What | Codes or section | File |
|---|---|---|
| User story | US-101 | `docs/user-stories-milestone-1.md` section 2 |
| Business rules | BR-45, BR-47, BR-50 | `docs/business-analysis.md` section 4 |
| Tables | Section 3.1: users, pending_registrations, auth_sessions | `docs/technical-design.md` |
| APIs | Section 4, "Accounts" | `docs/technical-design.md` |
| Sending email, dev mode | Section 5.4 | `docs/technical-design.md` |
| Security | Section 6 | `docs/technical-design.md` |
| UI requirements | Section 9 | `docs/user-stories-milestone-1.md` |
| UI images | `register.png`, `verify_otp.png`, `masscot.webp` | `docs/images/` |

## Dependencies

No other task has to be done first. Step 0 is done (`docs/PROGRESS.md`).

**The user provides**

| Needed first | Why | How to check it is done |
|---|---|---|
| `apps/api/.env` with `DATABASE_URL` | Run the app and create the migration | `pnpm db:migrate` exits with code 0 |
| `TEST_DATABASE_URL`, a separate database | D1 to D20 need it; without it they are skipped | `pnpm --filter @thchi/api exec vitest run test/database.spec.ts` reports 1 passed, 0 skipped |
| Images of the registration and OTP screens | The UI follows them (Q1) | The files are in `docs/images/` and listed under References |

**Decided by the user on 31/12/2026**

| # | Question | Decision |
|---|---|---|
| Q1 | UI images | The user designs the screens and adds the images later. Do not build any UI before they are in `docs/images/` |
| Q2 | Banned display names (BR-45) | A list in the API code: "admin", "administrator", "quản trị", "quan tri", "quản trị viên", "ban quản trị", "THCHI". The user can add swear words later |
| Q3 | Call limits | 5 codes per email per 15 minutes. 20 registrations per IP per hour (proposed, no comment from the user) |
| Q4 | Sending an OTP through pg-boss without storing it in plain text | The job carries only the registration id. The worker creates the code, stores its hash, then sends the email |
| Q5 | Libraries to install | argon2, nestjs-zod and pg-boss for the API; React Hook Form for the web app. Resend later |

**Approved with the plan on 31/12/2026**

| Topic | Decision |
|---|---|
| Access token | `@nestjs/jwt`, 15 minutes. The guard, with Passport, comes with the first API that needs sign-in |
| Refresh token | 30 days from sign-in, not replaced on each use, so several open tabs do not sign each other out |
| Call limits | Stored in the table `rate_limit_hits`, with the email or IP as an HMAC. A resend counts towards the limit per email |
| Banned names | Whole words, ignoring case but not accents: "Admin Hà" is rejected, "Badminton" is accepted |
| Resending | `pending_registrations.otp_job_id` holds the newest job, so the worker skips older ones |
| OTP hash | HMAC with a secret key over the registration id and the code |
| Production | The worker refuses to start until Resend is set up |
| Form | No "repeat password" field |
| Other libraries | `@nestjs/jwt`, `cookie-parser`, `@hookform/resolvers` |

## Scope

**Do**
- Registration screen and OTP screen, following the user's images.
- Register, verify and resend APIs.
- Tables: users, pending_registrations, auth_sessions, in a new migration.
- Automatic sign-in after verification: access token in page memory, refresh token in an httpOnly cookie.
- The refresh API, so that reloading the page keeps the learner signed in (New: US-101 only says "signs in automatically").
- The worker process with pg-boss and an email layer that writes to the log and to files in `apps/api/.dev-mail/`. Add that folder to `.gitignore`, because the files contain OTPs (folder name is New).
- The common API error format in `packages/shared`, since this is the first task that needs it.

**Do not do**
- The sign-in screen, sign-out, Google, forgotten password and the sign-in lock: US-102. The "sign in" link leads to a placeholder page.
- Restoring an account waiting for deletion: US-103.
- The lesson screen: US-301. This task only returns to the path the guest came from.
- Sending real email with Resend.

## Edge cases

| # | Case | Expected result | Source |
|---|---|---|---|
| E1 | The code is entered 5 minutes or more after it was created | Rejected; suggest a new code | US-101 |
| E2 | 5 wrong entries, then the right code | Rejected; a new code is needed | US-101 |
| E3 | Resend before 60 seconds | Rejected; show the time left | US-101 |
| E4 | The old code is used after a resend | Rejected | US-101 |
| E5 | The same code is used twice | The second use is rejected | US-101 |
| E6 | The guest leaves at the OTP step | No row in users; the email can register again | US-101 |
| E7 | The email already has an account | No code is sent; suggest signing in | US-101 |
| E8 | The email differs only in upper/lower case, or has spaces around it | Treated as the same email | Technical design 3.1; trimming is New |
| E9 | The display name is banned, in any letter case | Rejected | BR-45 |
| E10 | A real name that resembles a banned one once accents are removed, such as "Quân Trí" | Accepted; accents are compared | New |
| E11 | The display name is already used by someone else | Accepted | BR-45 |
| E12 | Two correct verifications arrive at the same moment | One account; the second request is rejected | New |
| E13 | Someone else registers the same email with their own password while the owner is on the OTP screen | Each code works only with the registration it was created for, so the owner cannot confirm the other person's password | New |
| E14 | The code starts with 0, such as 012345 | Works; the code is text, not a number | New |
| E15 | The email cannot be sent | The worker retries; the OTP screen stays open and a resend is possible after 60 seconds | New |
| E16 | The page is reloaded on the OTP screen | Stays on the OTP screen. Only the registration id and email are kept, in sessionStorage, never the password | New |
| E17 | The return path points to another website | Ignored; go to the home page | New |
| E18 | The password is longer than 128 characters, or the display name is empty or longer than 50 | Rejected with a message at that field | New |
| E19 | The limits in Q3 are exceeded | Rejected; ask the guest to try later | Technical design 6; numbers are New |

## Done when

Test names start with the condition number, for example `D1 US-101: ...`. The test files below are created by this task. D1 to D20 use this command, with the condition's own number:

```
pnpm --filter @thchi/api exec vitest run test/auth-register.spec.ts -t "D1 "
```

A condition passes only when the output shows at least 1 test passed. Vitest can also exit with code 0 when no test matches or all are skipped; that is a fail.

| # | Condition | Checks |
|---|---|---|
| D1 | A valid registration creates 1 pending registration, 0 users and 1 email holding a 6-digit code | US-101, E6 |
| D2 | The right code creates 1 user and returns an access token; the refresh token is set in an httpOnly cookie and is not in the response body | US-101 |
| D3 | A code is accepted at 4 minutes 59 seconds and rejected at 5 minutes | E1 |
| D4 | After 5 wrong entries, the right code is rejected | E2 |
| D5 | A resend is rejected at 59 seconds and accepted at 60 seconds | E3 |
| D6 | After a resend, the old code is rejected and the new one is accepted | E4 |
| D7 | Using a code a second time is rejected and there is still 1 user | E5 |
| D8 | After an abandoned registration, the same email can register again and be verified | E6 |
| D9 | Registering an email that has an account returns the "email in use" error and sends no email | E7 |
| D10 | `A@x.com` and ` a@x.com ` count as the same email | E8 |
| D11 | "Admin", "QUẢN TRỊ" and "thchi" are rejected; "Quân Trí" is accepted | E9, E10 |
| D12 | Two users can have the same display name | E11 |
| D13 | Two correct verifications sent at the same time create exactly 1 user | E12 |
| D14 | A code from one registration is rejected for another registration of the same email | E13 |
| D15 | A code starting with 0 is accepted | E14 |
| D16 | When the first send fails, the worker retries and the email is then written | E15 |
| D17 | A 7-character password, a 129-character password, an empty name and a 51-character name are each rejected with the field name in the error | US-101, E18 |
| D18 | The 6th code for one email within 15 minutes and the 21st registration from one IP within an hour are rejected | E19 |
| D19 | The database, including the pg-boss tables, contains no plain-text password, OTP or refresh token; with `NODE_ENV=production` the OTP is not in the log | Technical design 6 |
| D20 | A valid refresh cookie returns a new access token; a missing or revoked one returns 401 | Scope |

**Checked by hand**, with `pnpm dev` and the worker running:

| # | Condition | Checks | Steps and expected result |
|---|---|---|---|
| D21 | The full flow works | US-101 | Open `http://localhost:5173/register`, submit valid details, take the code from the newest file in `apps/api/.dev-mail/`, enter it. The home page shows the display name |
| D22 | Reloading keeps the state | E16, Scope | Reload on the OTP screen: it is still the OTP screen. Reload after signing in: still signed in |
| D23 | The guest returns to the chosen page | US-101, E17 | Register from `/register?next=/courses`: the address ends at `/courses`, even though that page is built later in US-301. Repeat with `next=https://example.com`: ends at the home page |
| D24 | An existing email leads to sign-in | E7 | Register the same email again: a message with a sign-in link appears |
| D25 | It works at 360 px and by keyboard | User stories section 9 | At 360 px wide there is no horizontal scrolling. The whole flow can be done with Tab and Enter |
| D26 | No secrets are kept in the browser | Technical design 6 | In DevTools, localStorage and sessionStorage contain no password or token |

**Always run at the end**

| Command | Passes when |
|---|---|
| `pnpm typecheck` | Exit code 0 |
| `pnpm test` | Exit code 0, and no test this task relies on is skipped |
| `pnpm build` | Exit code 0 |
