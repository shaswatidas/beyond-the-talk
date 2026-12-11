# Beyond the Talk · A Museum of Learning

*Conversations end. Curiosity continues.*

A digital museum by Shaswati Das (MSc Marketing Management and Digital, ESSEC Business School, Singapore). Each guest lecture is an exhibition room, each important learning is an artefact, and a guide chosen at reception walks with the visitor through a scroll-driven gallery corridor.

Built with React, TypeScript and Vite. No backend, no accounts, no cookies, no network calls. The visitor's guide, pass, points, artefacts and reflections are kept in their own browser (`localStorage`, key `btt:museum:v1`) and can be reset from the menu.

## Run it locally

Requires Node.js 18 or newer.

```bash
npm install        # once
npm run dev        # development server at http://localhost:5173
npm test           # points, state, routing, storage and scoring checks
npm run build      # type check and production build into dist/
npm run preview    # serve the production build locally
```

## Deploying

The site is fully static. On Vercel, import the repository with `upload-to-github` as the root directory; Vercel detects Vite (build `npm run build`, output `dist`). Routes use the address hash (`#entrance`, `#reception`, `#gallery`, `#exhibition/<id>`, `#plan`, `#collection`, `#studio`), so no rewrite rules are needed. Links from the earlier journal (`#session/<id>`, `#sessions`, `#about`) still lead to the matching room.

## The visit

1. **Entrance** (`src/scenes/Exterior.tsx`): the museum facade with carved signage. "Enter the Museum" opens the doors and moves through the portal; skippable, and a simple fade with reduced motion.
2. **Reception** (`Reception.tsx`): three living portraits. The chosen guide steps out of the frame and the museum pass is issued.
3. **Gallery corridor** (`Corridor.tsx`): normal page scrolling moves the view along a 2.5D corridor. The guide walks while you scroll, faces the direction of travel and stops when you stop. Entrances are real links, reachable by Tab, and a plain Directory follows the corridor.
4. **Exhibition rooms** (`Exhibition.tsx`): introduction, contributors, the curator's note, the lecture in brief, learnings as artefact cases, the moment that stayed, beyond the exhibition, the installation, the artefact and the wall of perspectives.
5. **Floor plan**, **Your Collection**, **The Curator's Studio**, and the **Museum pass** dialog.

## Project structure

```
src/content/            Lecture content (sessions.ts) and slide decks: facts only
src/museum/             Museum layer: exhibitions.ts, guides.ts, floorplan.ts, state.ts, routes.ts, providers
src/scenes/             One file per space in the museum
src/games/              Installations (LaunchWorkshop, Relay), shared scoring and result
src/components/         Guide figure rig, companion, signage, pass, artefact drawings, slide viewer
src/styles/museum.css   Design tokens and all styles
docs/                   Guide artwork specification
```

## Adding the next exhibition

1. **Content.** Add the session to `src/content/sessions.ts` exactly as before (speakers, summary, learning points, reflection, slides). Use `date: null` until it is confirmed.
2. **Museum details.** Add an entry for its id in `museumDetails` in `src/museum/exhibitions.ts`: theme, minutes, palette, the installation (`game`), the artefact, `stayedWhy`, the perspective question and any connections that the content supports.
3. **Installation.** Study the lecture first and choose a mechanic that fits what it teaches. Add a component in `src/games/`, a new `GameKind`, and render it in `Exhibition.tsx`. Score out of `max` (100 by default), always with a non-drag alternative. `useGame` handles start, points, replay and guide reactions; points only increase when a visitor beats their best score.
4. **Artefact drawing and stamp.** Add a drawing for the artefact id in `src/components/Artefacts.tsx`.
5. **Floor plan.** Rooms fill the three north gallery slots, then the East Wing (`src/museum/floorplan.ts`). Add slots there when the wing fills up.

The "next exhibition" room (`inPreparation` in `exhibitions.ts`) always takes the next number.

## Guides and artwork

The guides are rigged in `src/components/GuideFigure.tsx` with shoulder, elbow, hip, knee and ankle pivots, and states for idle, walk, point, wave, think, read and celebrate. **Their artwork is a labelled placeholder.** The brief for the illustrator and the layer format are in [`docs/guide artwork specification.md`](docs/guide%20artwork%20specification.md). Guide dialogue is plain text in `src/museum/guides.ts`.

## Placeholders still to fill

- Speaker biographies (none supplied, so each contributor plaque says so).
- The LaunchLab lecture date (unconfirmed, shown as "To be confirmed").
- "Beyond the exhibition" research, examples and open questions for each room.
- Curator's Studio: approach to learning, creative philosophy, portfolio, LinkedIn and contact links, and the process notes that need her own evidence (no user testing has been done, so none is reported).
- The Archive and the Unfinished Gallery are shown as "In preparation" and are not built yet.

## Source notes for the LaunchLab session

- Source presentation: `VIBE COding_9 Oct_ESSEC x LaunchLab Presentation(4).pdf` (31 slides).
- The filename suggests 9 October, but the slides do not state a date or year, so the date is stored as `null` and not shown.
- The slides name the speakers by first name only; full names were supplied by Shaswati Das. No roles or biographies are shown.
- No photograph was supplied for Nirvan Anand; the site shows an "N" tile.
- Slides 1 to 29 are shown and offered as a PDF (`public/launchlab-presentation.pdf`). Slide 30 (feedback form QR code) and slide 31 (QR codes to the speakers' personal contacts) are left out of both.
- The deck is LaunchLab's work, including third-party images such as a meme on slide 5. Confirm with the speakers that they are happy for it to be public before deploying.
