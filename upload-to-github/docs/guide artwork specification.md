# Guide artwork

The three museum guides are Hazel (The Storyteller), Asha (The Navigator) and Ren (The Thinker). They are illustrated characters in an animated film style, generated in Canva and cut out to transparent WebP files in `public/museum/guides/`.

| File | Use |
| --- | --- |
| `<id>.webp` | Full-body standing pose (idle, think, read) |
| `<id>-wave.webp` | Full-body waving pose (wave, point, celebrate) |
| `<id>-walk.webp` | Full-body walking pose, drawn facing right and mirrored in code for leftward travel |
| `<id>-portrait.webp`, `<id>-portrait-wave.webp` | Head-and-shoulders crops for the reception frames, studio sketches and pass |

All full-body files are 1200 px tall and trimmed to the figure, so they line up when cross-faded. `src/components/GuideFigure.tsx` stacks the three poses and CSS (`.tg` in `src/styles/museum.css`) adds the motion: a stepping bob while walking (`--dur`), a sway while greeting, a hop to celebrate and slow breathing at rest.

To replace a guide's art, keep the same file names and sizes. Their words live in `src/museum/guides.ts`.
