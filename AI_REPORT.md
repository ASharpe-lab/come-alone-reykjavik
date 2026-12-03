# AI Usage Report

## Agreed AI usage plan

AI may help the team:

- draft and improve interview questions;
- translate and organise real interview notes;
- identify possible themes for the team to verify;
- explain code and suggest implementation approaches;
- assist with documentation and testing.

AI must not:

- invent participants, interviews, answers, quotes, events or users;
- present assumptions as research findings;
- replace interviews or usability testing;
- make final product decisions without team review.

All AI output must be reviewed and verified by a team member.

## AI usage log

| Date | Task | Tool | What AI contributed | Human verification or changes |
|---|---|---|---|---|| 2026-11-30 – 12-01 | Presentation (#42) — Aretha | Claude Code | Built the interactive slide deck from our outline and the app's design tokens. | All content written or checked by Aretha; real interview quotes only. |
| 2026-12-01 | Tests and CI (#22) — Aretha | Claude Code | Set up Vitest, first tests and the GitHub Actions workflow. | Aretha ran each step and read the tests (PR #62); waiting for a teammate's review. |
| 2026-12-01 | Deploy (#29), QR code (#44) — Aretha | Claude Code | Explained the Vercel setup; made the QR code use the live URL. | Aretha created the Vercel project herself and checked the live site. |
| 2026-12-03 | Accessibility in CI (#37) — Aretha | Claude Code | Wrote the axe scan and keyboard test (Playwright) and added them to CI. | Tests broken on purpose to check they fail (PR #65); waiting for review. |
| 2026-12-03 | AI report page (#40) — Aretha | Claude Code | Built `public/report/index.html` from this file and our GitHub issues. | Every fact links to an issue or PR; teammates' parts marked "TO FILL". |

The full report, with the decision log and "What the AI got wrong", is at `public/report/index.html` (`/report/index.html` on the live site).
