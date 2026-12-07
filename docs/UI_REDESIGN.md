# UI design system update

## Direction and primary action

The existing legal practice site now uses a warm contemporary layout with one primary action: Request a consultation. It serves clients seeking an initial conversation and retains the separate consultation path for practising advocates.

Brand palette: ivory #f5f0e7, charcoal #24231f, oxblood #762e38 and brass #9b7848. The interface uses Manrope with regular, medium, semibold and bold weights, no italic display text, and named Heading, Title, Body, Button and Caption styles. These styles and the prescribed spacing scale are defined in src/styles/design-system.css.

## Structure

The homepage proceeds from the consultation hero and actual chamber locations to rotating notices, the practice directory, a three step request explanation, the existing election community panel, a separate word reveal tagline, the team, practical FAQs, chamber addresses and an enquiry section. No testimonials, success statistics or review counts were invented. Seeded ratings and verification badges were removed from the visible advocate UI.

## Navigation and motion

The navigation floats on a translucent surface with a current page indicator. On smaller screens it opens a full viewport menu with animated menu lines, staggered links, a focus trap, Escape handling and focus restoration. The menu sits above the chat widget.

Section reveals use IntersectionObserver and run once. The standalone tagline progressively activates words in reading order through a requestAnimationFrame throttled scroll handler. Reduced motion disables movement and immediately displays the complete tagline. Flat background surfaces are used; the hero heading alone uses the requested monochrome text gradient.

## States and accessibility

The previously added skeletons, lazy images, image failure fallbacks, request progress indicator and error/retry states remain. Form labels now have matching control IDs, keyboard focus is visible and interactive selection states remain functional. A skip link, branded favicon, metadata, privacy notice, website terms and branded page not found view are included. The policy pages describe actual implementation behaviour and do not assert legal compliance certification.

## Fonts and icons

Manrope is loaded from Google Fonts. Phosphor regular icons use the official versioned @phosphor-icons/web 2.1.2 stylesheet from jsDelivr. This avoids a new npm dependency. The icon approach follows https://github.com/phosphor-icons/web. System font fallbacks and labelled text controls remain usable when external font resources are unavailable. The execution environment could not download a local npm copy, so fonts and the icon stylesheet are external resources rather than bundled files.

## Verification

- Production build passed.
- Browser layout checked at 320, 375, 390, 540, 768, 1024, 1280 and 1440 pixels with no horizontal overflow. The main consultation action was visible in the first screen at 390 pixels.
- Mobile menu focus, Escape, full height layout, current page state, consultation opening, FAQ disclosure, tagline reveal and reduced motion were checked.
- Directory, services, legal hub, case tracker, lawyer consultation, privacy, terms and page not found routes loaded without runtime errors.
- Actual browser form submissions passed for client and lawyer consultations.
- Intake and branded email tests passed. No live email was sent as part of the UI redesign.

## Installation

Stop the development server. Extract the update into the existing project directory and replace matching source files. Keep private .env files, server/data/db.json and existing node_modules. The archive excludes them. Run npm run dev, or npm run build before starting the production server.

The update does not create new candidate claims, election dates or fees. Previously approved provisional fees and chamber numbers remain. Set a full production URL for the social sharing image when the deployment hostname is known.
