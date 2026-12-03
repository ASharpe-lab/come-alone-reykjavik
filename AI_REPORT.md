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

The full report is a web page: `public/report/index.html` (`/report/index.html` on the live site).

## Aretha: how I used AI

Tool: Claude Code. I always gave the content, ran every step myself and checked the result.

- **Presentation:** helped me build the interactive slides. All the content is ours; the interview quotes are real.
- **Automatic tests and checks (#22, #37):** helped me set up tests and checks that run on every pull request, including keyboard and accessibility checks.
- **Putting the app online (#29):** explained the Vercel setup step by step. I created the project myself.
- **AI report web page (#40, #41):** helped me build the report page and my code explanation page.

When the AI was wrong:

- It installed a package we didn't need. The tool warned us, so we removed it.
- The installation failed because two packages needed different versions. We updated one of them.
- It gave me a GitHub link where I could only read the settings, not change them.
- Its keyboard test stopped halfway because two links had the same name. We fixed it.

## AI usage log

| Date | Task | Tool | What AI contributed | Human verification or changes |
|---|---|---|---|---|