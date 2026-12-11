# Interactive Research Methods Studio

This repository contains a set of small interactive visualizations designed to help students develop intuition about key concepts in quantitative methods and factor analysis.

The demos aim to make abstract statistical ideas more visually intuitive and easier to understand in teaching contexts.

## Learning pathways: Statistics Through Intuition

> Don't memorize the formula. Discover why it exists.

Pathways are sequences of short labs in which each concept grows out of a limitation of the one before. Every lab follows the same learning sequence: **Problem → Prediction → Experiment → Discover → Explore the Mathematics (optional) → Transfer**.

**Understanding Data** (`pathways/understanding-data/`)
1. Mean: Where is the balance point? *(available)*
2. Deviations: How far are observations from the average? *(available)*
3. Sum of squares: Why do we square deviations? *(in development)*
4. Variance: Why is total variability not enough? *(in development)*
5. Standard deviation: How spread out are the observations? *(in development)*
6. z-scores: How can we compare people across different groups? *(in development)*

Design notes: [module template](docs/module-template.md) · [repository audit](docs/audit.md) · [pilot protocol](docs/pilot-protocol.md)

## Interactive demos

The demos are grouped into five topics:

**Statistical Foundations**
- Understanding Variance & Statistical Assumptions

**Statistical Inference**
- What 95% Confidence Means
- What Determines Power?
- Optional Stopping
- Bonferroni & False Discovery Rate

**Regression & Research Designs**
- Group × Time Interaction
- Regression to the Mean
- Simpson’s Paradox
- Simple Slopes & Johnson–Neyman
- Direct & Indirect Effects (Mediation)

**Measurement & Reliability**
- Measurement Error & Attenuation
- Cronbach’s Alpha & Omega
- Item Response Curves

**Factor Analysis & SEM**
- EFA Motion Demo
- How Many Factors? (Parallel Analysis)
- Rotation Intuition
- ESEM Visualization / Mini Game
- Measurement Invariance

## Live demo

You can access the interactive demos here:

https://hknsrc.github.io/stats-demos

## Project structure

- `*.html` (root): the original demos. Each is a single self-contained file.
- `pathways/<name>/`: learning-pathway labs. They share `assets/` and a `data.js` file with the illustrative data.
- `assets/lab.css`: design tokens and components for pathway labs (same visual identity as the demos).
- `assets/stats.js`: pure statistics and formatting functions, used by the labs and by the tests.
- `assets/lab.js`: shared lab components (stepper, prediction, transfer questions with option-specific feedback, keyboard-accessible draggable marks, formula-to-chart highlighting).
- `tests/`: unit tests for the statistics functions and for every number stated in the lab text.
- `docs/`: audit, module template and pilot protocol.

Everything runs as static files: no build step and no external libraries. Pages also work when opened directly from disk.

## Running the tests

Requires Node.js 18 or later; there are no dependencies to install.

```
npm test
```

## Purpose

These visualizations were created purely for **educational purposes** to support teaching and learning in courses related to:

- quantitative methods
- statistics
- factor analysis
- psychometrics
- regression and moderation

## Author

Developed by **Hakan Sarac** for educational use.
