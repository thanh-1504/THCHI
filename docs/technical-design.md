# THCHI: Milestone 1 technical design

Version 1.2, 31/12/2026. Based on [business analysis 1.6](business-analysis.md) and [milestone 1 user stories, version 1.4](user-stories-milestone-1.md).

All proposals from the previous version are approved. Step 0 is done; see the [README](../README.md) for how to run the project.

## 1. Technology

### 1.1 Chosen

| Part | Technology |
|---|---|
| Frontend | React 19, Vite, TypeScript strict, TailwindCSS v4, React Router, TanStack Query, Zustand, Axios, React Hook Form, Zod |
| Backend | NestJS 11, Prisma 7, Zod, ts-fsrs |
| Database | PostgreSQL 17 |

### 1.2 Version notes

The project uses the Node.js 22.12 already on the machine, so some libraries are not at their latest version.

| Item | Situation | Decision |
|---|---|---|
| ts-fsrs | Version 6 needs Node 24 | Use 5.4, which runs FSRS-6 |
| NestJS | The latest is 12; the owner chose 11 | Stay on 11. Pin `@nestjs/*` packages to versions for 11 |
| Prisma | The latest `prisma` command is 8, the latest `@prisma/client` is 7 | Pin both to 7 |
| Prisma 7 | It is an ES module and requires a driver adapter | Use `@prisma/adapter-pg`, configure the backend as ES modules |
| React Router | Version 8 needs Node 22.22 | Use 7 |
| TypeScript | The latest is 7 | Use 5.9, which is safer with NestJS decorators |

Tested in step 0: NestJS 11, Prisma 7 and ts-fsrs 5.4 run together as ES modules and can read and write PostgreSQL 17.

### 1.3 Additions (approved)

| Need | Choice | Reason |
|---|---|---|
| Source organisation | One repo, pnpm workspace: `apps/web`, `apps/api`, `packages/shared` | Share Zod schemas and types between both sides |
| Zod in NestJS | nestjs-zod | Validate input with the same schemas as the frontend |
| Queue, scheduled jobs | pg-boss | Runs on the existing PostgreSQL, no Redis needed |
| Passwords | argon2 | Secure password hashing. Pinned to 0.44: 0.45 crashes on Node 22.12 |
| Access tokens, cookies | @nestjs/jwt, cookie-parser | Sign access tokens, read the refresh token cookie |
| Forms with Zod | @hookform/resolvers | Use the shared Zod schemas in React Hook Form |
| Reading Excel/CSV | exceljs | Read import files |
| Sending email | Resend | Chosen. Called through an intermediate layer so that dev does not send real email |
| Storing images and audio | S3-compatible service | Keep files off the application server |
| Generating audio | A pronunciation service called through an intermediate layer | Changing the service does not affect the rest |
| Testing | Vitest, Playwright | Business rules and user flows |

## 2. Architecture

```mermaid
flowchart LR
  W[React web] -->|HTTPS, JSON| A[NestJS API]
  A --> D[(PostgreSQL)]
  A --> S[Image and audio storage]
  K[NestJS worker] --> D
  K --> M[Resend]
  K --> T[Pronunciation service]
  A -->|queues jobs via pg-boss| D
```

The API and worker share source code but run as separate processes, so that bulk email does not slow down studying.

**Import directions:** `apps/web` and `apps/api` may only import `packages/shared`, not each other. `packages/shared` does not import from `apps`.

**Layers in `apps/api`:** Controller → Service → Repository.

| Layer | Does | Does not |
|---|---|---|
| Controller | Receives the request, validates input, calls a service | Business rules, queries |
| Service, worker | Business rules, decides which writes belong in one transaction | Query the database |
| Repository | Queries, one file per table | Business rules, user-facing errors |

This keeps business rules readable apart from queries. The detailed rules are in `apps/api/CLAUDE.md`.

**Folders in `apps/api/src`:** each feature is a folder in `features/`. Shared code stays outside it: `config/` (environment variables), `common/`, `prisma/`, `mail/`, `queue/`, `rate-limit/` and `scheduler/`. A feature uses another one through its exported service, never its repository. Create a folder only when it gets its first file.

| Module | Responsible for |
|---|---|
| auth | OTP registration, sign-in, Google, password reset, account deletion |
| users | User accounts |
| courses | Courses, lessons, words, files, import |
| study | Study sessions, creating questions, grading |
| review | Review sessions |
| scheduler | Wraps ts-fsrs, calculates levels |
| notebook | Notebook, hibernation, self-added words |
| progress | KN, streaks, streak shields |
| reminder | Choosing recipients, email templates, sending |
| report | Word error reports, in-app notifications |
| admin | Permissions, action log |

## 3. Data model

```mermaid
erDiagram
  users ||--o{ user_words : "saves"
  words ||--o{ user_words : ""
  users |o--o{ words : "self-adds"
  courses ||--o{ lessons : ""
  lessons ||--o{ lesson_words : ""
  words ||--o{ lesson_words : ""
  assets |o--o{ words : "image, audio"
  users ||--o{ study_sessions : ""
  study_sessions ||--o{ session_answers : ""
  words ||--o{ session_answers : ""
  users ||--o{ review_logs : ""
  users ||--o{ kn_events : ""
  users ||--|| streaks : ""
  users ||--o{ email_logs : ""
  words ||--o{ word_reports : ""
```

Conventions:
- Primary keys are in bold, are UUIDs, and are always named `id` in their own table. Other tables refer to them by the singular table name plus `_id`.
- Example: a word's identifier is `words.id`. The tables user_words, lesson_words, session_answers, review_logs and word_reports point to it through their `word_id` column.
- Times are stored in UTC; the "study date" is a separate date column in Vietnam time.

### 3.1 Accounts

| Table | Main columns | Notes |
|---|---|---|
| users | **id**, email, password_hash, google_id, display_name, role, status, delete_after, reminder_mode | email is unique and always stored in lower case. password_hash is empty for accounts created with Google. status: active, waiting for deletion |
| pending_registrations | **id**, email, password_hash, display_name, otp_hash, expires_at, attempts, last_sent_at, otp_job_id | No row in users until the right OTP is entered. An email can have several rows; each code works only for its own row. otp_hash is empty until the worker creates the code. otp_job_id is the newest sending job; the worker skips older ones |
| password_resets | **id**, user_id, token_hash, expires_at, used_at | Expires after 15 minutes |
| auth_sessions | **id**, user_id, refresh_token_hash, expires_at, revoked_at | Expires after 30 days. Can be revoked on sign-out or account deletion |
| rate_limit_hits | **id**, key, created_at | One row per counted call. key is an HMAC of the email or IP |

### 3.2 Content

| Table | Main columns | Notes |
|---|---|---|
| courses | **id**, title, description, tier, status, position | tier: Free, Premium. status: draft, published, hidden |
| lessons | **id**, course_id, title, status, position | |
| words | **id**, owner_id, term, part_of_speech, meaning, ipa, variants, example, example_answer, image_id, audio_id, status | An empty owner_id means a course word; a value means self-added. part_of_speech may be empty for self-added words. example_answer is the form of the word in the sentence, used to make the gap |
| lesson_words | **lesson_id, word_id**, position | A word can be in several lessons |
| assets | **id**, kind, storage_key, mime, size, source, license | Records the source and usage rights of images |
| import_jobs | **id**, admin_id, status, summary, errors | Keeps the check results until the Admin confirms |

Course words must not match on all three of word, part of speech and meaning. The same rule applies to self-added words within one person's words.

### 3.3 Study and review

| Table | Main columns | Notes |
|---|---|---|
| user_words | **id**, user_id, word_id, state, stability, difficulty, due_at, last_review_at, level, fsrs_version, fsrs_card, last_question_type | One row per person–word pair. state: active, hibernating. fsrs_card keeps the library's card unchanged |
| study_sessions | **id**, user_id, kind, lesson_id, status, questions, started_at, completed_at, kn_earned | kind: study, review, early review. questions is a snapshot of the content at the start |
| session_answers | **id**, session_id, word_id, question_type, attempt, is_correct | attempt 1 is the first time, 2 and above are retries |
| review_logs | **id**, user_id, word_id, session_id, rating, reviewed_at, before, after | Used to tune FSRS parameters later |
| lesson_completions | **id**, user_id, lesson_id, completed_at | If a row exists, repeating the lesson adds no KN |

Most important index: user_words on (user_id, state, due_at), used by the home page, review sessions and reminder emails.

### 3.4 Progress and reminders

| Table | Main columns | Notes |
|---|---|---|
| kn_events | **id**, user_id, amount, reason, session_id, word_id, activity_date | For review KN: at most one row per person, word and day. Weekly KN is the sum by activity_date |
| daily_activities | **id**, user_id, activity_date | One row per study day |
| streaks | **user_id**, current, longest, last_active_date, shields, goal_days, goal_progress | |
| shield_events | **id**, user_id, change, reason, activity_date | Lets shields given and used be checked |
| email_templates | **id**, kind, subject, body, condition, active | Templates for reminders and invitations |
| email_logs | **id**, user_id, kind, template_id, slot_at, status | At most one row per person and time slot, to avoid duplicates |
| word_reports | **id**, user_id, word_id, type, note, status, admin_reason | One open report per person and word |
| notifications | **id**, user_id, kind, content, read_at | In-app notifications |
| audit_logs | **id**, admin_id, action, target, reason, created_at | Append only, never edited |

### 3.5 Preparing for later milestones

Not created in milestone 1; only checked so that the design does not get in the way:

| Milestone | Table | Notes |
|---|---|---|
| 3 | plans, orders, subscriptions | Use courses.tier to unlock Premium |
| 5 | rank_tiers | Rank name, points to reach, points to keep, starting week. Set by Admins |
| 5 | achievement_milestones, user_achievements | Word count, name, on/off. Set by Admins, not hard-coded |

## 4. Main APIs

Every path below has the `/api` prefix, for example `POST /api/auth/login`.

| Group | Path | Purpose |
|---|---|---|
| Accounts | POST /auth/register, /auth/verify-otp, /auth/resend-otp | Register |
| | POST /auth/login, /auth/google, /auth/refresh, /auth/logout | Sign in |
| | POST /auth/forgot-password, /auth/reset-password | Reset password |
| | PATCH /me, DELETE /me | Change name, delete account |
| Courses | GET /courses, /courses/:id, /home | List, home page |
| Sessions | POST /sessions | Start a study, review or early review session |
| | POST /sessions/:id/answers | Grade one answer |
| | POST /sessions/:id/complete | Complete, with the list of words to save |
| Notebook | GET, POST /notebook; PATCH, DELETE /notebook/:id | View, add, edit, delete |
| | POST /notebook/hibernate, /notebook/wake | Hibernate, "Ôn lại" |
| Progress | GET /progress; PUT /streak/goal | Progress, choose a goal |
| Reminders | PUT /reminder; POST /reminder/unsubscribe | Choose a mode, turn off from email |
| Error reports | POST /word-reports | Report a word error |
| Admin | /admin/courses, /admin/lessons, /admin/words, /admin/imports, /admin/word-reports | Manage content |

## 5. Key flows

### 5.1 Study and review sessions

1. **Start:** the server picks words, creates questions and takes a snapshot of the content. Correct answers are not sent with the questions.
2. **Answer:** each answer goes to the server for grading, which returns right or wrong and the correct answer. Answers are stored temporarily with the session.
3. **Sending fails because the connection is lost:** show the "Oops" screen and cancel the session.
4. **Complete:** write the schedule, level, KN and streak in one database transaction. If anything fails, roll everything back.
5. **"Complete" sent a second time:** return the earlier result and add nothing. If the connection is lost at this point, the browser keeps the "complete" request and resends it automatically; after 24 hours, tell the learner the result is lost.
6. **Abandoned:** the session cannot be reopened, produces no results and is cleaned up after 24 hours.

The temporary answers in step 2 exist only so that the server can grade; they are not saved progress. Leaving the session still means starting again from the beginning.

When two devices complete at the same time, the later transaction waits for the earlier one. Words that are no longer due count only as extra practice.

### 5.2 FSRS review schedule

| Setting | Value |
|---|---|
| Version | FSRS-6 (approved), default parameters |
| Target chance of remembering | 90% |
| Maximum interval | 180 days. The library can return 181, so the scheduler module caps it |
| Same-day review steps | The step lists are empty, and the shortest interval is 1 day. Do not turn off short-term mode, because the schedule would become 3, 14, 57 instead of 2, 11, 46 |
| Random variation | Off, to keep test results stable |

**Why FSRS-6 and not FSRS-7:** the 5 level thresholds and the examples in the documents were calculated with FSRS-6. According to [srs-benchmark](https://github.com/open-spaced-repetition/srs-benchmark), FSRS-7 is strong at repeated reviews within a day, while THCHI reviews are at least 1 day apart. The fsrs_version column and review_logs make it possible to move to FSRS-7 later without losing history.

**Study sessions:** Good when correct the first time in both listen-and-type and fill-in, otherwise Again. If listen-and-type is skipped, only fill-in counts (BR-06).

All library calls are in the scheduler module. The three examples in US-403 are mandatory tests for this module.

### 5.3 Streaks

- Calculated when the learner opens the app or completes a session; no nightly job is needed.
- Days missed = the number of full days between the last study day and today. With enough shields, use them and keep the streak; otherwise use all shields and set the streak to 0.
- When the streak goes to 0, progress towards the 7, 14 or 30-day goal also goes to 0.
- The streak increase is built in step 2 so that the results screen can show the streak. Goals and shields are built in step 4; until then, missing one day sets the streak to 0.

### 5.4 Reminder emails

1. At the start of every hour from 07:00 to 21:00, the worker takes people who chose "hourly"; at 20:00 it also takes those who chose "once".
2. People with due words get the reminder template; the others get an invitation template whose condition fits and which differs from the previous one.
3. Write email_logs first, then send; skip if the time slot already exists.
4. Retry temporary errors within the same hour. Stop sending to addresses that do not exist.

OTP and password reset emails use a priority queue and a separate sender address. The OTP job carries only the registration id: the worker creates the code, stores its hash, then sends the email.

**Dev environment:** by default, email is not really sent but written to the log and a file for viewing, including OTPs. To try real sending, set a Resend API key. Until a domain is verified, Resend only allows sending to the Resend account owner's own email.

### 5.5 Other scheduled jobs

| Job | Schedule |
|---|---|
| Permanently delete accounts past 14 days | Daily |
| Clean up OTPs, expired links, abandoned sessions | Hourly |
| Regenerate failed audio | Hourly |

## 6. Security

- The short-lived 15-minute access token is kept in page memory; the refresh token is in an httpOnly cookie, lasts 30 days from sign-in and is not replaced on each use.
- Passwords, OTPs, reset tokens and refresh tokens are stored only as hashes. OTPs use an HMAC with a secret key, because a plain hash of 6 digits is easy to guess.
- Limit calls by IP and email for sign-in, OTP and forgotten password.
- Every Notebook and session query filters by the signed-in user.
- Admin APIs check the role on the server. The first Admin account is created by a command at installation; there is no registration screen for it.
- Uploaded files are checked for type and size. ZIP files have a limit on total unpacked size, and paths that escape the folder are blocked.

## 7. Frontend

| Kind of state | Tool |
|---|---|
| Data from the server | TanStack Query |
| Current session, progress bar, audio choice | Zustand, not saved in the browser |
| A "complete session" request not yet sent | localStorage, removed once sent or after 24 hours |
| Forms | React Hook Form and Zod |
| Routes, page permissions | React Router |

**Milestone 1 screens**
- Public: introduction, course list, registration, OTP entry, sign-in, forgotten and reset password.
- Learner: home, course, study session, choose words to save, results, review session, Notebook, progress, settings, delete account.
- Admin: courses, lessons, words, import, word error reports.
- Not in milestone 1: prices, moved to milestone 3.
- Shared: leave-session confirmation box, "Oops" screen.

## 8. Order of implementation

| Step | Content | Done when |
|---|---|---|
| 0 (done) | Set up the repo, try NestJS 11 + Prisma 7 + ts-fsrs on Node 22.12, automated tests | A trial API reads and writes PostgreSQL and the three FSRS examples are correct |
| 1–6 | Follow section 10 of the user stories | Each story meets its acceptance criteria |

## 9. Decisions

| Question | Result |
|---|---|
| FSRS version | FSRS-6 |
| Queue | pg-boss, no Redis |
| Sending email | Resend |
| Domain, server | Decided later. For now, complete the system in dev |

**Temporary in dev, replaced on the server**

| Part | In dev | At launch |
|---|---|---|
| Images, audio | A folder on the machine | S3-compatible service |
| Email | Written to the log and a file | Resend with a verified domain |

**Still to be decided**

| Question | Proposal | Needed before |
|---|---|---|
| Audio generation service? | Compare voices and prices from 2–3 providers on 20 sample words | Work on US-202; until then Admins upload audio files |
| Resend plan? | Estimate from the number of people receiving hourly email, up to 15 emails per person per day | Launch |
