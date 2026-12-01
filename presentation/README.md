# KOMA presentation (4 Dec 2026)

Interactive slides in HTML, CSS and TypeScript, using the KOMA design tokens
(paper, ink, accent, orange, yellow, blue · Bebas Neue, Permanent Marker, Space Grotesk).

| File | What it is |
| --- | --- |
| `public/presentation/index.html` | The slides (edit text here) |
| `public/presentation/styles.css` | The styles |
| `presentation/main.ts` | The TypeScript source for all interactions |
| `public/presentation/main.js` | Compiled output: do not edit by hand |

## Run it

- With the app: `npm run dev`, then open http://localhost:3000/presentation/index.html
- Once deployed it is at `<live-url>/presentation/index.html`
- After changing `main.ts`: `npm run presentation:build`

## Keyboard

| Key | Action |
| --- | --- |
| ← → / Space / PageUp PageDown | Previous / next slide |
| Home / End | First / last slide |
| O | Overview of all slides |
| R | Highlight everything still marked **TO FILL** |
| F | Full screen |

## QR code

Type the live URL on the "Try it now" slide, or open the deck with
`?url=https://your-app.vercel.app`. It is remembered on that device.

## Before presenting

Press **R** and fill every orange box with real content only: real interview
numbers, quotes and findings. AGENTS.md says the AI must never invent interviews,
answers or users, so those boxes were left empty on purpose.
