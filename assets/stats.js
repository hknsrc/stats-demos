/*
 * Statistics Through Intuition — pure statistics helpers.
 * No DOM access, so the same file runs in the browser (window.LabStats)
 * and in Node for the unit tests (require('./assets/stats.js')).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LabStats = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function check(xs, min) {
    if (!Array.isArray(xs) || xs.length < (min || 1)) {
      throw new RangeError('Need at least ' + (min || 1) + ' value(s).');
    }
  }

  const sum = xs => xs.reduce((s, x) => s + x, 0);

  function mean(xs) {
    check(xs, 1);
    return sum(xs) / xs.length;
  }

  function median(xs) {
    check(xs, 1);
    const s = xs.slice().sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  /** Signed distances from a reference point (the mean unless given). */
  function deviations(xs, ref) {
    const c = ref === undefined ? mean(xs) : ref;
    return xs.map(x => x - c);
  }

  /** Sum of signed distances from c. Equals n * (mean - c); zero only at c = mean. */
  function sumSignedFrom(xs, c) {
    return sum(deviations(xs, c));
  }

  function sumAbsFrom(xs, c) {
    return sum(deviations(xs, c).map(Math.abs));
  }

  function sumSquaresFrom(xs, c) {
    return sum(deviations(xs, c).map(d => d * d));
  }

  /** Sum of squared deviations from the mean (SS). */
  function sumOfSquares(xs) {
    return sumSquaresFrom(xs, mean(xs));
  }

  /** Variance. sample: true divides by n - 1, false divides by n. */
  function variance(xs, opts) {
    const sample = !opts || opts.sample !== false;
    check(xs, sample ? 2 : 1);
    return sumOfSquares(xs) / (xs.length - (sample ? 1 : 0));
  }

  function sd(xs, opts) {
    return Math.sqrt(variance(xs, opts));
  }

  /** Mean absolute deviation from the mean (not the median absolute deviation). */
  function meanAbsDeviation(xs) {
    return sumAbsFrom(xs, mean(xs)) / xs.length;
  }

  function zScore(x, m, s) {
    if (!(s > 0)) throw new RangeError('Standard deviation must be positive.');
    return (x - m) / s;
  }

  /* ---------- Random numbers (seeded, reproducible) ---------- */

  /** mulberry32: small, fast, seeded PRNG returning uniforms in [0, 1). */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Standard normal draw (Box–Muller) from a uniform generator. */
  function normal(uniform) {
    let u = 0;
    while (u === 0) u = uniform();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * uniform());
  }

  /* ---------- Number formatting for display ---------- */

  const MINUS = '−';

  /** Fixed decimals, true minus sign, and no "-0.00". */
  function fmt(x, d) {
    const digits = d === undefined ? 2 : d;
    let s = Number(x).toFixed(digits);
    if (/^-0(\.0+)?$/.test(s)) s = s.slice(1);
    return s.replace('-', MINUS);
  }

  /** Like fmt, but always shows a sign for non-zero values: +0.12, −0.12, 0.00. */
  function fmtSigned(x, d) {
    const s = fmt(x, d);
    if (s.charAt(0) === MINUS) return s;
    return Number(s) === 0 ? s : '+' + s;
  }

  /** Round to d decimals (for comparisons against values shown on screen). */
  function round(x, d) {
    const f = Math.pow(10, d === undefined ? 2 : d);
    return Math.round(x * f) / f;
  }

  return {
    sum, mean, median, deviations, sumSignedFrom, sumAbsFrom, sumSquaresFrom,
    sumOfSquares, variance, sd, meanAbsDeviation, zScore,
    rng, normal, fmt, fmtSigned, round, MINUS
  };
});
