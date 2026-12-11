# Repository audit (December 2026)

Scope: the 18 demos and `index.html` at commit `60c3cf3`, reviewed before starting the *Statistics Through Intuition* pathways. Review method: read every page's text and assumptions section; read the code of the confidence-interval, power and variance demos in full; render pages at 1280 px and 390 px in headless Chrome; tally features across files with scripts.

This is a screening audit, not a line-by-line statistical verification of every demo.

## Architecture

- Static site on GitHub Pages; no build step, no external libraries.
- Every demo is one self-contained HTML file (CSS and JS inline). This makes demos easy to download and open offline, at the cost of duplicated code.
- `index.html` groups demos into five topics. Statistical Foundations contains one demo.

## What already works well (keep it)

- **Consistent visual identity**: paper background, green/copper palette, Georgia headings, system-UI body. Mobile layouts work.
- **A shared lesson template in 15 demos**: a three-step stepper, a chart, a side panel with an `aria-live` interpretation, sliders that work with a keyboard, a "Check your understanding" question, and an assumptions section with DOI references.
- **Statistical care**: assumptions sections are precise and honest about limits. The power demo states that it uses a normal approximation. The sphericity table's claim that the initial difference variances are equal checks out (all three equal 2.00).
- **Reproducible simulation**: seeded random number generators.
- **Text alternatives**: canvas charts have a hidden text description.

## Gaps relative to the new pedagogical vision

| Gap | Where | Why it matters |
|---|---|---|
| No committed prediction before a result is shown | all 18 demos | Prediction followed by feedback is the core of the Predict–Observe–Explain sequence. |
| Feedback is not option-specific | 14 demos: the explanation is identical for right and wrong answers; only "Correct." / "Not quite." changes | Misconception-driven feedback needs to address the reasoning behind each wrong option. |
| No transfer to a new context | all quiz questions reuse the demo's own scenario | Transfer is the stated end goal of the project. |
| Concepts are isolated | no prerequisite or "next" links between demos | Pathways need explicit bridges. |
| Thin foundations | one Statistical Foundations demo, which covers variance, homogeneity, sphericity, epsilon and power on one page | Too steep for introductory students; most other demos are graduate level. |

## Accessibility

- Confidence intervals: intervals that contain or miss μ are distinguished by colour only (#243d32 vs #ac4050, contrast about 2:1). Add a second cue (dash pattern or end marker).
- Five demos let users drag points on a canvas (alpha-omega, group-time-interaction, irt-icc, johnson-neyman, measurement-invariance). In Group × Time, sliders give an equivalent keyboard route; the other four should be checked.
- Animated demos handle `prefers-reduced-motion`; the static ones do not need to.

## Technical debt

- Design tokens are copied into each file and have drifted (copper #9a6644 / #90522f; green #176e60 / #087c69 in bonferroni-fdr).
- Three files do not follow the shared template: `ESEM-Visual-Representation.html`, `bonferroni-fdr.html`, `variance-assumptions.html`.
- Helper functions (`zq`, `tq`, PRNG) are copy-pasted across files and have no tests.
- README listed four topics and omitted Statistical Foundations (fixed in this branch).

## Minor statistical notes

- Power demo: the normal approximation slightly overstates power and understates the required n compared with exact t-test power (e.g. G*Power) for small samples. This is already disclosed on the page; an optional "exact (noncentral t)" toggle would remove the discrepancy.

## Decisions taken for the pathways

1. **Existing demos are not modified** in the pilot branch (except an added card on `index.html`).
2. **New pathway labs share code** (`assets/`) instead of each being one self-contained file. This avoids six copies of the same components. Pages remain classic scripts, so they still work from `file://`.
3. **Statistics are tested**: `assets/stats.js` and every number stated in the lab text are covered by `tests/`.

## Suggested follow-ups for existing demos (not done yet)

- Add a prediction step and option-specific feedback to the 14 template demos (shared components make this a small change per demo).
- Fix the colour-only encoding in the confidence-interval demo.
- Point the existing demos at `assets/lab.css` tokens once the pathway styles have settled.
