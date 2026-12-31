# <Story code>: <short task name>

<!-- Copy this file, for example to us-101-register-otp.md. Delete the comments.
     Do not copy rule text from the docs; cite its code and file instead. -->

## Goal

<!-- One or two sentences: what the user can do when this is finished. -->

## References

<!-- Keep only the rows this task needs. List every BR/US code by name. -->

| What | Codes or section | File |
|---|---|---|
| User story | US-xxx | `docs/user-stories-milestone-1.md` |
| Business rules | BR-xx, BR-xx | `docs/business-analysis.md` section 4 |
| Tables, APIs, flows | Section x.x | `docs/technical-design.md` |
| UI images | | `docs/images/<file>.png` |

## Dependencies

<!-- Tasks that must be done first, and anything the user must supply (a key, an image, a decision).
     Write "None" if there are none. Status is recorded in docs/PROGRESS.md. -->

| Needed first | Why | How to check it is done |
|---|---|---|
| `docs/tasks/<file>.md` | | |

## Scope

**Do**
-

**Do not do**
-

## Edge cases

<!-- Cite the source when the docs already cover it. Mark a case as "New" if they do not;
     new cases need the user's approval with the plan. Each case needs a row in "Done when". -->

| # | Case | Expected result | Source |
|---|---|---|---|
| E1 | | | BR-xx, US-xxx or New |

## Done when

<!-- Each condition must be answerable with true or false.
     Bad: "Registration works well."
     Good: "The 6th OTP attempt after 5 wrong ones is rejected, even with the right code."
     Use "Manual" only when no command can check it, and write the exact steps. -->

| # | Condition | Checks | How to check |
|---|---|---|---|
| D1 | | US-xxx | `pnpm --filter @thchi/api exec vitest run <test file>` |
| D2 | | E1 | `pnpm --filter @thchi/api exec vitest run <test file>` |
| D3 | | US-xxx | Manual: open <URL>, do <steps>, expect <result> |

**Always run at the end**

| Command | Passes when |
|---|---|
| `pnpm typecheck` | Exit code 0 |
| `pnpm test` | Exit code 0, and no test this task relies on is skipped |
| `pnpm build` | Exit code 0 |

Tests that use the database need `TEST_DATABASE_URL`. If it is missing they are skipped, and a skipped test does not count as passed.
