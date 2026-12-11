# Guide artwork specification

The three museum guides (Iris, August and Cleo) are fully written, rigged and animated in code, but their **artwork is a placeholder**: flat silhouettes in each guide's palette, labelled on site as "Placeholder figure · portrait in commission". This document is the brief for the illustrator who will paint the final artwork, and the technical contract for dropping it into the site.

## Art direction (all three guides)

- Hand-painted editorial illustration with gouache texture, visible but restrained brush and paper grain.
- Natural adult proportions, about 7.5 heads tall. No mascots, no geometric bodies, no floating heads.
- Muted, sophisticated colour drawn from the museum palette: limestone `#F1EEE6`, charcoal `#262724`, oxblood `#792F3D`, olive `#777D68`, sand `#C4B8A5`, soft white `#FAF8F3`.
- One consistent hand and level of detail across the three, but clearly different silhouettes, hair, clothing and body language.
- Light from the upper left, soft shadow to the lower right, to match the corridor skylights.

| Guide | Personality | Wardrobe and props | Movement |
| --- | --- | --- | --- |
| Iris, The Observer | Thoughtful, perceptive, composed | Long burgundy coat, cream blouse, wide-leg tailored trousers, leather shoes, distinctive glasses, styled hair, small notebook | Graceful steps, pauses, head tilts, adjusting glasses, writing notes |
| August, The Wanderer | Adventurous, curious, approachable | Muted olive jacket, textured cream shirt, relaxed trousers, comfortable shoes, canvas crossbody bag, museum journal, tousled hair | Easy energetic stride, looking around, gesturing forward, turning back to invite |
| Cleo, The Thinker | Creative, analytical, unconventional | Oversized charcoal blazer, muted blue or cream shirt, tailored dark trousers, distinctive shoes, small sketchbook and pencil, recognisable contemporary haircut | Unhurried walk, sketching, thinking gestures, pointing out connections |

## Deliverables per guide

1. **Portrait painting** for the reception frame: 1600 x 2000 px (4:5), the guide from head to mid-thigh against a painted ground, plus a separate version of the **same ground without the figure** (shown once the guide has "stepped out").
2. **Turnaround sheet**: front, three-quarter and side (profile, facing right) views, full body, for reference.
3. **Expression sheet**: neutral, listening, smiling, thinking, speaking (mouth open), eyes closed (blink).
4. **Layered side-view figure for animation** (facing right; the site mirrors it for walking left), as separate transparent PNGs or SVGs, one file per part:

| Part file | Contents | Pivot (where the part rotates) |
| --- | --- | --- |
| `head` | Head, hair, glasses, neck top | Base of the neck |
| `eye` | Visible eye (for blinking) | Centre of the eye |
| `torso` | Torso and outer garment above the hips | Centre of the hips |
| `hem` | Coat, jacket or blazer below the hips | Centre of the hips |
| `upper-arm-near`, `upper-arm-far` | Shoulder to elbow, sleeve included | Shoulder joint |
| `forearm-near`, `forearm-far` | Elbow to wrist | Elbow joint |
| `hand-near`, `hand-far` | Hand (and prop for the near hand: notebook, journal or sketchbook, as a separate `prop` file) | Wrist |
| `thigh-near`, `thigh-far` | Hip to knee, trousers included | Hip joint |
| `shin-near`, `shin-far` | Knee to ankle | Knee joint |
| `foot-near`, `foot-far` | Shoe | Ankle joint |

Rules for the layers:

- Paint each limb segment slightly longer than its visible length, with a rounded overlap at the joint, so no gap shows when it bends.
- Far-side limbs can be painted in the same colours; the site darkens them slightly.
- Every file uses the **same canvas and scale**: 200 x 430 units (export at 4x: 800 x 1720 px), hips at (100, 222), floor at y = 417, so parts line up without manual nudging.
- Record each part's pivot coordinates in that canvas in a small table or JSON file.
- Segment lengths used by the rig, in canvas units: thigh 95, shin 90, upper arm 68, forearm 60, shoulder 112 above the hips, neck base 124 above the hips. The illustrator may adjust these to suit the drawing; send the new values with the files.

5. Optional: a hand-painted **sitting pose** (Cleo on a bench) as a single image, 800 x 1000 px.

## How it plugs in

`src/components/GuideFigure.tsx` draws each part inside a group that already rotates at the pivots above, and drives the idle, walk, point, wave, think, read and celebrate states. To use the final art, replace the placeholder `<path>` inside each group with an `<image href="/guides/iris/thigh-near.png" x=... y=...>` positioned so that its pivot sits at the group's origin, then remove the "placeholder" labels in `src/scenes/Reception.tsx`. Portrait paintings go in `public/guides/<name>/portrait.jpg` and `portrait-empty.jpg`.
