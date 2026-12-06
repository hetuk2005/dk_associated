# Homepage and navigation update

## Design

The homepage is a portrait-led chambers journal: ivory (#F5F0E7), ink (#24231F), burgundy (#762E38), and brass (#9B7848). It uses the existing client photographs, editorial typography, numbered directories, fine rules, and separate legal-practice and bar-community sections.

Existing routes, profile dialogs, consultation booking, inquiry submission, and backend services remain connected. The homepage omits the former numerical success claims and testimonial copy.

## Editing highlights

Edit `src/data/homeHighlights.js`. Each item has an ID, category, title, detail, href and link label. The rotating strip and noticeboard share this source. Internal routes and section anchors are supported. Highlights advance every 6.5 seconds, pause on hover or keyboard focus, and include previous/next and pause controls. Reduced-motion preferences disable automatic advancement.

Current entries are evergreen chamber, community-desk and library information, not a live news feed. Replace them with client-approved news when available. Do not add invented dates, endorsements, office-holder claims, election details or achievements.

## Applying the patch

The Desktop project remained read-only during this session. The completed working copy is at `C:\workspace\nyayasetu-law-firm`.

To update the Desktop project, extract the patch archive into its root and replace the matching files. The patch contains only:

- `src/pages/HomePage.jsx`
- `src/pages/HomePage.css`
- `src/components/Navbar.css`
- `src/components/NewsHighlights.jsx`
- `src/components/NewsHighlights.css`
- `src/data/homeHighlights.js`
- `docs/HOMEPAGE_UPDATE.md`

Run `npm run build` after applying it. No dependency changes are required.

## Verification

- Production build: passed.
- Headless Chrome: homepage and open/closed mobile navigation checked at 320, 360, 375, 390, 540, 640, 768, 980, 1180, 1280 and 1440 pixels; no horizontal overflow found.
- Highlight controls: next, pause, and reduced-motion behavior passed.
- No browser runtime exceptions during those checks.
- Backend delivery, live email, and real consultation scheduling were not tested as part of this visual update.
