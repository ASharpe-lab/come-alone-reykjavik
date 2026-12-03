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
| 2026-11-27 | Homepage hero | Codex | Implemented Section 1 from the team’s Figma design with CSS Modules and the original street photo. | Pending team review. |
| 2026-11-27 | Homepage event search | Codex | Implemented the overlapping search form from Figma and connected it to the homepage’s Events section. | Pending team review. |
| 2026-11-27 | Shared header | Codex | Updated the existing header component to match Figma, including the login and event-listing controls. | Pending team review. |
| 2026-11-27 | Homepage events section | Codex | Implemented the responsive Section 2 layout with all twelve Figma preview cards in a vertically scrollable grid. | Pending team review. |
| 2026-11-27 | Homepage City Stories | Codex | Implemented the Section 3 layout using the team’s Figma copy and original Reykjavík photo. | Pending team review. |
| 2026-11-27 | Visitor login preview | Codex | Connected the shared header to the visitor login dialog in Figma and implemented the matching website interface. | Pending team review. |
| 2026-11-27 | Visitor demo login | Codex | Enabled the prototype login form with public demo details, validation, tab session persistence and sign-out. | Pending team review. |
| 2026-11-27 | Visitor demo sign-up | Codex | Added a sign-up link below the login form and connected the Figma sign-up design to the visitor demo session. | Pending team review. |
| 2026-11-27 | Organizer login prototype | Codex | Added the organizer login dialog in Figma and linked it to the visitor login dialog, List an event, organizer sign-up and Organizer Studio. | Pending team review. |
| 2026-11-27 | Home-page pop-ups in Figma | Codex | Connected the 12 event cards and the story and organizer entry points, linked the sign-up overlays, and applied a darker translucent backdrop to all 17 home-page pop-ups. | Pending team review. |
| 2026-11-27 | In-place website pop-ups | Codex | Connected the organizer demo forms and 12 event detail previews to website dialogs that keep the current section visible beneath a translucent backdrop. | Pending team review. |
| 2026-11-27 | Figma pop-up arrangement | Codex | Grouped the 17 connected pop-up frames in labeled sections and verified their prototype connections after moving them. | Pending team review. |
| 2026-11-27 | Figma pop-up placement revision | Codex | Moved the 17 connected overlays beside their matching mockups or account flow and verified their prototype connections after removing the previous grouping. | Pending team review. |
| 2026-11-27 | Organizer login mockup | Codex | Added a standalone mockup with email and password fields beside the organizer login overlay in Figma. | Pending team review. |
| 2026-11-27 | City Stories sign-up mockup | Codex | Added the missing full-page preview beside the City Stories overlay using the current home page section as its backdrop. | Pending team review. |
| 2026-11-27 | Figma prototype cleanup | Codex | Removed the standalone organizer login and City Stories demo mockups after verifying that the clickable prototype uses their overlays. | Pending team review. |
| 2026-11-27 | Figma clickable flow cleanup | Codex | Kept the 19 frames used by the home-page flow on Prototype and moved unused designs to Prototype References after verifying the links. | Pending team review. |
| 2026-11-27 | Organizer sign-up prototype link | Codex | Connected the organizer login to the replacement sign-up frame and linked its Create account and close buttons. | Pending team review. |
| 2026-11-27 | Website prototype interactions | Codex | Matched the Figma story sign-up, footer organizer entry, event-list controls and organizer My events flow in the website demo. | Pending team review. |
| 2026-11-27 | Organizer username | Codex | Added an optional username to organizer sign-up and displayed the active profile in the Organizer Studio header. | Pending team review. |
| 2026-11-27 | Organizer sidebar navigation | Codex | Wired the organizer sidebar to the Overview, My events, and Organization views and reused the studio header and event table. | Pending team review. |
| 2026-11-27 | Organizer create-event view | Codex | Connected the My events button to the create-event layout from Figma and kept My events selected in the sidebar. | Pending team review. |
| 2026-11-27 | Organizer sidebar destinations | Codex | Used the rightmost design for Organization, alongside the Overview and My events designs, and checked navigation between all three. | Pending team review. |
| 2026-11-27 | Event details pop-ups | Codex | Reused the homepage event dialog for each Organizer Studio event row and populated it with that event’s existing details. | Pending team review. |
| 2026-11-28 | Create-event pop-up | Codex | Implemented the Figma pop-up with event fields and photo upload, then connected browser-saved events to the homepage cards. | Pending team review. |
| 2026-11-28 | Organization profile | Codex | Built the profile form from Figma, added a saved view and editing controls, and connected the browser-saved organization name to the Organizer Studio sidebar and greeting. | Pending team review. |
| 2026-11-28 | Visitor account tabs | Codex | Implemented one visitor account page from Figma with Going, Saved, and Calendar tabs, and connected the visitor login to it. | Pending team review. |
| 2026-11-28 | Visitor calendar | Codex | Added a month view for Going events, month navigation, a Today shortcut, and links to the existing event details pop-ups. | Pending team review. |
| 2026-11-28 | Event bookmarks | Codex | Connected homepage bookmarks to the visitor Saved tab, including events created locally in Organizer Studio. | Pending team review. |
| 2026-11-28 | Free event attendance | Codex | Connected the free-event button to Going and the calendar, and preserved separate visitor bookmarks. | Pending team review. |
| 2026-11-28 | Visitor login from Going | Codex | Reused the visitor login and sign-up pop-up for guests and resumed the free-event action after sign-in. | Pending team review. |
| 2026-11-28 | Organizer event tags | Codex | Added optional checkboxes for existing event tags and connected the selected tags to the published event card and details in the website and Figma prototype. | Pending team review. |
| 2026-11-28 | Organizer event category | Codex | Added a category selector with the existing card categories and connected it to the badges on the published card and details in the website and Figma prototype. | Pending team review. |
| 2026-11-28 | Organizer account footer | Codex | Reused the KOMA footer on Overview, My events, and Organization and linked it to the homepage sections in the website and Figma prototype. | Pending team review. |
| 2026-11-28 | Visitor workshop banner | Codex | Connected the red workshop banner to the existing Clay cups & coffee event details popup in the website and Figma prototype. | Pending team review. |
| 2026-11-28 | Visitor Next up card | Codex | Connected the Next up card to the selected event’s details on the website and to Friday night at Mengi in the Figma prototype. | Pending team review. |
| 2026-11-28 | Organizer overview counts | Codex | Connected the overview metrics to upcoming published events, Going responses, and saves stored in the browser, scoped to the organizer’s events. | Pending team review. |
| 2026-11-28 | Event search filters | Codex | Connected keyword, category, date, and area filters to featured and organizer-published event cards and reused the create-event categories. | Pending team review. |
| 2026-12-02 | Visitor account settings | Codex | Added an account settings dialog to the visitor avatar and connected display name and contact email edits to the tab's demo profile. | Pending team review. |
| 2026-12-02 | Signed-in homepage header | Codex | Added a clickable avatar and profile for active visitor sessions on the homepage and kept the login redirect to the visitor account. | Pending team review. |
| 2026-12-02 | Organizer homepage profile | Codex | Linked the organizer profile to Organizer Studio and kept the current account selected when returning home with the KOMA logo. | Pending team review. |
| 2026-12-02 | Organizer header details | Codex | Connected the saved Organization name and contact email to both organizer headers and preserved the existing account identifiers. | Pending team review. |
| 2026-12-02 | Organizer preview sign-in | Codex | Added organizer login to the signed-out Studio preview so the homepage account header follows the same demo session. | Pending team review. |
| 2026-12-02 | Log out placement | Codex | Moved the visitor and organizer Log out actions beside the account avatars in their respective headers. | Pending team review. |
| 2026-12-02 | Organizer event list and deletion | Codex | Connected My events to the organizer’s published listings and added confirmed deletion to event cards and the My events table. | Pending team review. |
| 2026-12-02 | Organizer overview counters | Codex | Sourced the upcoming count from the displayed published events and computed attendance and saves from visitor responses in the browser. | Pending team review. |
| 2026-12-02 | Organizer event presets | Codex | Removed preset rows from Organizer Studio and restricted both event lists and metrics to browser-published listings for the organizer. | Pending team review. |
| 2026-12-02 | Organizer event actions | Codex | Moved the organizer Delete action into a keyboard-accessible three-dot dropdown in event rows and details. | Pending team review. |
| 2026-12-02 | Organizer account settings | Codex | Moved organizer email editing into the Studio header’s account settings and reused the visitor settings dialog. | Pending team review. |
| 2026-12-02 | Demo sign-in settings | Codex | Added browser-local email and password changes for both roles while preserving each account’s existing events and preferences. | Pending team review. |
| 2026-12-02 | Account dropdown | Codex | Placed Account settings and Log out in the avatar dropdown for both roles and shared the menu behavior with organizer event actions. | Pending team review. |
| 2026-12-02 | Visitor event actions | Codex | Put event details and removal in the visitor three-dot menu and let visitors add saved events to Going regardless of price. | Pending team review. |
