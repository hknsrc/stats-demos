/*
 * Illustrative data for the Understanding Data pathway.
 * The numbers are invented for teaching; tests/stats.test.js checks every
 * value that the module text states (means, medians, sums).
 */
(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  else root.UD_DATA = data;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    /* Module 1 — 20-m sprint times (s) for one squad. Mean 3.30, median 3.24. */
    mean: {
      times: [3.10, 3.18, 3.21, 3.24, 3.30, 3.47, 3.60],
      min: 3.00,
      max: 4.40,
      slip: 0.70,            // the "extreme time": the slowest sprinter runs 0.7 s slower
      fulcrumStart: 3.70     // middle of the beam
    },
    /* Module 2 — two squads with the same mean (3.33 s) and different spread.
       Both are deliberately asymmetric, so the cancelling is not a symmetry trick. */
    deviations: {
      squadA: [3.20, 3.25, 3.29, 3.31, 3.35, 3.38, 3.53],
      squadB: [2.95, 3.18, 3.27, 3.39, 3.45, 3.50, 3.57],
      min: 2.90,
      max: 3.80,
      target: 3.30,          // fixed reference used in Experiment, task 2
      hiddenIndex: 1         // Squad B sprinter whose time is "lost" in task 3
    }
  };
});
