# Module template: Statistics Through Intuition

Use this when building or reviewing a pathway lab. `pathways/understanding-data/01-mean.html` and `02-deviations.html` are the reference implementations; copy one rather than starting from scratch.

## 1. The learning sequence, as built

| Stage | Where it lives on the page | Rule |
|---|---|---|
| 1. Encounter a problem | Hero question + first lab tab ("Problem & prediction") | A real question (sport, health, psychology) before any terminology. |
| 2. Make a prediction | Same tab: a committed prediction (`Lab.prediction` or a custom drag-and-lock) with an optional "Why?" box | The result stays hidden until the prediction is locked. No points. |
| 3. Experiment | Second tab: at most three guided investigations (`.tasks`), each opening the next | Every interaction has one stated purpose. No empty sandbox. |
| 4. Discover | Third tab: 3–4 numbered points, a reflection on the student's own prediction, one "Watch out" callout | Must compare the student's idea with the canonical one; this is not optional. |
| 5. Explore the Mathematics | `<details class="math">` below the lab, visible from the Discover tab | Optional. Each symbol is linked to a chart element (`data-term` / `data-term-target`). |
| 6. Transfer | `#transfer`: three questions in new contexts (`Lab.quiz`) | Conceptual, not computational. Every option has its own feedback. |
| Bridge | `.bridge` at the end | States the limitation that motivates the next module. |

Tabs are never locked: a student who already knows the idea can jump ahead ("Already comfortable? Go to the transfer questions").

## 2. Why these choices (evidence → design)

| Evidence | Design decision |
|---|---|
| Unassisted discovery does not help learners; feedback, scaffolding, worked examples and elicited explanations do (Alfieri et al., 2011). | Guided tasks with feedback after each action; a "Why?" box for self-explanation; no free-play mode. |
| Problem solving before instruction improves conceptual understanding and transfer, provided the instruction that follows builds on students' attempts (Sinha & Kapur, 2021; Schwartz & Martin, 2004). | Problem and experiment come first, but the Discover step always consolidates: it names the canonical idea and relates it to the student's prediction. |
| Predicting increases surprise at unexpected outcomes and strengthens learning of them (Brod, 2021; Brod et al., 2022). Evidence is strongest for simple declarative learning. | Predictions are explicit commitments, chosen so that a common misconception produces a surprising result. |
| Techniques that help novices can hinder more experienced learners (Kalyuga et al., 2003). | Short stages; skip links; mathematics is optional; no forced sequence. |
| Simulations can enhance instruction, but better visualizations do not automatically mean better learning (Rutten et al., 2012). | Each interaction is tied to one misconception; effects are checked in a pilot (`docs/pilot-protocol.md`). |
| Students move from one-dimensional to mean-centred conceptions of SD when they rearrange data to make SD larger or smaller (delMas & Liu, 2005). | Planned main interaction for Module 5. |
| GAISE College Report (2016): teach statistical thinking, focus on conceptual understanding, integrate real data with context and purpose, foster active learning, use technology to explore concepts, use assessment to improve learning. | Contexts from kinesiology, health and psychology; assessment items written for learning, not grading. |

## 3. Page anatomy

```
topbar (← pathway, "Module n of 6")
nav.pathway                      six-module strip, aria-current="page"
section.hero                     eyebrow, h1 question, intro, skip link to #transfer
section.module#lab
  nav.steps                      three buttons [data-step]
  .workspace
    .figure-pane                 .toolbar, figure (chart, sr-only description, legend, data table)
    section.side                 [data-panel="0|1|2"], .nav-buttons [data-back] [data-next]
  .math-wrap[data-from="2"]      details.math "Explore the Mathematics"
section#transfer                 .questions (Lab.quiz)
section.bridge                   limitation + link to the next module
footer
scripts: assets/stats.js, assets/lab.js, data.js, page script
```

## 4. Shared components (`assets/lab.js`)

| Component | Use |
|---|---|
| `Lab.stepper({root, onChange, onFinish})` | Tab/next/back logic; shows `[data-from]` elements from a given step. |
| `Lab.prediction(el, {question, options, reason, onLock})` | Choice prediction; `reveal(correctId)` marks right/wrong with text tags. |
| `Lab.quiz(el, questions, {onAllSolved})` | Lettered options, per-option feedback, retry allowed. |
| `Lab.draggable(svgEl, {min, max, step, get, set, text, toValue, onStart, onEnd, disabled})` | Pointer + keyboard slider (arrows, Shift/PageUp/PageDown, Home/End) with `aria-valuetext`. |
| `Lab.linkTerms(formulaScope, chart)` | Hover/focus a `[data-term]` symbol to highlight `[data-term-target~=term]` marks. |
| `Lab.axis`, `Lab.scale`, `Lab.svgTip`, `Lab.onResize` | Chart helpers; charts are rebuilt at the container's pixel width, so text never scales down. |
| `Lab.progress(id, 'visited'|'explored'|'completed')` | Local-only progress for the pathway page. |

## 5. Content rules

- Student-facing text in plain English; terminology appears after the experience that motivates it.
- Side-panel paragraphs: at most two sentences. Feedback: a bold one-line verdict, then at most three sentences.
- Every number stated in the text comes from `data.js` and is asserted in `tests/stats.test.js`.
- Display rounding: two decimals, true minus sign, never "−0.00" (`LabStats.fmt`, `fmtSigned`).
- Data are illustrative and labelled as such in the footer.

## 6. Accessibility checklist

- [ ] Every draggable mark is focusable, operable with arrow keys, and has `aria-valuetext`.
- [ ] The chart has a text description (`#chart-desc`) and a data table.
- [ ] Colour is never the only cue: direction, shape, sign or a text tag accompanies it. Data colours (#00806a / #b35a1f) pass a colour-vision-deficiency check.
- [ ] Feedback regions use `role="status"`; stage changes move focus to the panel heading.
- [ ] `prefers-reduced-motion` disables transitions.
- [ ] Layout checked at 390 px and 1280 px.

## 7. Statistical review checklist

- [ ] No statement implies more than the data show (e.g. z-scores do not imply normality; SD is not "the average distance").
- [ ] Sample vs population formulas are named explicitly when used.
- [ ] Edge cases handled in feedback (clamped values, ties, rounding).
- [ ] Unit tests pass (`npm test`).

## 8. Misconception map for the Understanding Data pathway

| Module | Target misconceptions | Main interaction | Status |
|---|---|---|---|
| 1 Mean | The mean is the middle value; an extreme value barely matters; the mean must be an observed value | Balance beam: predict the fulcrum, balance it, move a sprinter, add a 0.7 s slip | Built |
| 2 Deviations | The sum or average of signed deviations measures spread; shifting all scores changes deviations | Signed arrows from the mean; try to break the zero; fixed reference; hidden deviation | Built |
| 3 Sum of squares | Squaring is the only valid fix; squaring only removes signs | Compare signed / absolute / squared; squares drawn as areas; slide a centre: SS is smallest at the mean, absolute sum at the median | Planned |
| 4 Variance | A larger sample means more variability; n − 1 makes SD unbiased (it makes the variance unbiased, not the SD) | Same-shaped data at n = 8 and n = 32; optional simulation of SS/n vs SS/(n − 1) | Planned |
| 5 Standard deviation | SD = average distance; larger mean = larger SD; a bumpier histogram = larger SD | Rearrange histogram bars to maximise/minimise SD; SD beside mean absolute deviation (SD ≥ MAD) | Planned |
| 6 z-scores | z = 2 always means the same percentile; z-scores make data normal; negative z is always worse | Two athletes, different group SDs; distribution-shape toggle (z = 2 is ~97.7th percentile if normal, 95.0th if exponential; Chebyshev guarantees at least 75% within ±2 SD); "lower is better" sprint times | Planned |

## References

- Alfieri, L., Brooks, P. J., Aldrich, N. J., & Tenenbaum, H. R. (2011). Does discovery-based instruction enhance learning? *Journal of Educational Psychology, 103*(1), 1–18. https://doi.org/10.1037/a0021017
- Brod, G. (2021). Predicting as a learning strategy. *Psychonomic Bulletin & Review, 28*, 1839–1847. https://doi.org/10.3758/s13423-021-01904-1
- Brod, G., Greve, A., Jolles, D., Theobald, M., & Galeano-Keiner, E. M. (2022). Explicitly predicting outcomes enhances learning of expectancy-violating information. *Psychonomic Bulletin & Review, 29*, 2192–2201. https://doi.org/10.3758/s13423-022-02124-x
- delMas, R., & Liu, Y. (2005). Exploring students' conceptions of the standard deviation. *Statistics Education Research Journal, 4*(1), 55–82. https://doi.org/10.52041/serj.v4i1.525
- GAISE College Report ASA Revision Committee. (2016). *Guidelines for Assessment and Instruction in Statistics Education College Report 2016*. American Statistical Association.
- Kalyuga, S., Ayres, P., Chandler, P., & Sweller, J. (2003). The expertise reversal effect. *Educational Psychologist, 38*(1), 23–31.
- Rutten, N., van Joolingen, W. R., & van der Veen, J. T. (2012). The learning effects of computer simulations in science education. *Computers & Education, 58*(1), 136–153. https://doi.org/10.1016/j.compedu.2011.07.017
- Schwartz, D. L., & Martin, T. (2004). Inventing to prepare for future learning: The hidden efficiency of encouraging original student production in statistics instruction. *Cognition and Instruction, 22*(2), 129–184.
- Sinha, T., & Kapur, M. (2021). When problem solving followed by instruction works: Evidence for productive failure. *Review of Educational Research, 91*(5), 761–798. https://doi.org/10.3102/00346543211019105
