# Heatmap colour legend and contrast (NFR-07)

**Sprint 4, week 1 · Hassan Maaz · `js/anatomy-view.js`**

## What was added

- A legend under the Front/Back buttons with four steps, from "Not trained" (`data-intensity` 0) to "Trained often" (3). It is built in `js/anatomy-view.js` and shows on both the front and the back view.
- The colours of steps 1-3 are the CSS variables `--heat-1`, `--heat-2` and `--heat-3`. The legend and the painted muscle regions both read them, so they cannot drift apart.
- Screen readers get the four step names as text; the two end labels are hidden from them so nothing is read twice.
- `index.html`, `css/style.css` and `js/anatomy.js` are not edited.

## Method

- **Limit used:** NFR-07 does not name a number. WCAG 2.2 success criterion 1.4.11 (Non-text Contrast, level AA) asks for **3:1** for graphics that carry meaning, so 3:1 is the limit here. If the team agrees on a different limit, change the table below.
- **Formula:** WCAG relative luminance, ratio = (L1 + 0.05) / (L2 + 0.05) with L1 the lighter colour.
- **Backgrounds:** the page background `--bg` and the panel `--surface` (the body map sits in a panel), for each theme. A colour passes only if it reaches 3:1 on **both**.

| Theme | `--bg` | `--surface` |
|---|---|---|
| Dark | `#0f1318` | `#171d25` |
| Light | `#F3F0E6` | `#FFFCF5` |

## 1. Colours that js/anatomy.js paints (before)

| Step | Meaning | Colour | on `--bg` | on `--surface` | 3:1 |
|---|---|---|---|---|---|
| **Dark theme** | | | | | |
| 1 | Trained a little | `#facc15` | 12.17 | 11.07 | Pass |
| 2 | Trained regularly | `#f97316` | 6.65 | 6.05 | Pass |
| 3 | Trained often | `#ef4444` | 4.95 | 4.50 | Pass |
| **Light theme** | | | | | |
| 1 | Trained a little | `#facc15` | 1.34 | 1.49 | **Fail** |
| 2 | Trained regularly | `#f97316` | 2.46 | 2.74 | **Fail** |
| 3 | Trained often | `#ef4444` | 3.30 | 3.67 | Pass |

Result: in the dark theme all three pass. In the light theme **step 1 (1.34 / 1.49) and step 2 (2.46 / 2.74) fail**. Step 3 passes, so it is unchanged. A bright yellow cannot reach 3:1 on a near-white page at all, so the light theme needs a darker gold.

## 2. Corrected colours (after)

Only the failing colours were changed, and only in the light theme (`:root[data-theme="light"]` in `js/anatomy-view.js`).

| Step | Meaning | Colour | on `--bg` | on `--surface` | 3:1 |
|---|---|---|---|---|---|
| **Dark theme** | | | | | |
| 1 | Trained a little | `#facc15` | 12.17 | 11.07 | Pass |
| 2 | Trained regularly | `#f97316` | 6.65 | 6.05 | Pass |
| 3 | Trained often | `#ef4444` | 4.95 | 4.50 | Pass |
| **Light theme** | | | | | |
| 1 | Trained a little | `#a67c00` | 3.35 | 3.72 | Pass |
| 2 | Trained regularly | `#c2570c` | 3.95 | 4.40 | Pass |
| 3 | Trained often | `#ef4444` | 3.30 | 3.67 | Pass |

All colours now reach 3:1 on both backgrounds in both themes. The smallest value is 3.30 (red `#ef4444` on the light `--bg`).

## 3. Step 0, "Not trained"

Step 0 has no fill, so the legend draws it as an outline in `--muted`.

| Theme | Outline colour | on `--bg` | on `--surface` | 3:1 |
|---|---|---|---|---|
| Dark | `#9aa6b5` | 7.54 | 6.86 | Pass |
| Light | `#626B5D` | 4.87 | 5.42 | Pass |

## 4. How the corrected colours reach the map

`js/anatomy.js` writes the old colour into `--heatmap-color` on every region. `js/anatomy-view.js` has one rule per step, for example `#anatomy-view .muscle[data-intensity="1"] { --heatmap-color: var(--heat-1) !important; }`. An `!important` rule in a stylesheet beats the inline value, so the map follows the theme without editing Ali's file. The Sprint 4 back-view heatmap (week 2) uses the same variables.

Checked in Chromium on 375 × 812 and 1100 × 900, both themes, front and back: the legend is visible, does not make the page wider, and the painted regions use the same colours as the legend swatches.

## 5. Not covered

The regions are painted at 65 % opacity on top of the body picture (`assets/anatomy/body.webp`), not directly on the page background, and that picture is the same in both themes. The plan asks for a measurement against the theme backgrounds, so this was not measured. The red of step 3 is close to the red of the muscles in the picture, so it may be worth a look on a real screen.
