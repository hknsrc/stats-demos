// Run with: node --test tests/
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../assets/stats.js');
const D = require('../pathways/understanding-data/data.js');

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`);

function randomData(seed, n) {
  const u = S.rng(seed);
  return Array.from({ length: n }, () => 50 + 12 * S.normal(u) + (u() < 0.1 ? 40 * u() : 0));
}

test('mean, median, variance and SD match known values', () => {
  const xs = [2, 4, 4, 4, 5, 5, 7, 9];
  assert.equal(S.mean(xs), 5);
  assert.equal(S.median(xs), 4.5);
  assert.equal(S.median([3, 1, 2]), 2);
  assert.equal(S.sumOfSquares(xs), 32);
  assert.equal(S.variance(xs, { sample: false }), 4);
  close(S.variance(xs), 32 / 7);
  assert.equal(S.sd(xs, { sample: false }), 2);
  assert.equal(S.meanAbsDeviation(xs), 1.5);
  assert.equal(S.zScore(9, 5, 2), 2);
});

test('input checks', () => {
  assert.throws(() => S.mean([]), RangeError);
  assert.throws(() => S.variance([1]), RangeError);
  assert.equal(S.variance([1], { sample: false }), 0);
  assert.throws(() => S.zScore(1, 0, 0), RangeError);
});

test('signed deviations from the mean always sum to zero', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const xs = randomData(seed, 2 + (seed % 40));
    close(S.sum(S.deviations(xs)), 0, 1e-9);
  }
});

test('sum of signed distances from c equals n * (mean - c)', () => {
  const xs = randomData(7, 25);
  for (const c of [0, 30, S.mean(xs), 80]) {
    close(S.sumSignedFrom(xs, c), xs.length * (S.mean(xs) - c), 1e-9);
  }
});

test('the mean minimises squared distances; the median minimises absolute distances', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const xs = randomData(seed, 5 + seed);
    const m = S.mean(xs), md = S.median(xs);
    for (const e of [-1, -0.1, -0.001, 0.001, 0.1, 1]) {
      assert.ok(S.sumSquaresFrom(xs, m) < S.sumSquaresFrom(xs, m + e));
      assert.ok(S.sumAbsFrom(xs, md) <= S.sumAbsFrom(xs, md + e) + 1e-12);
    }
  }
});

test('changing one value by delta moves the mean by delta / n', () => {
  const xs = randomData(3, 9);
  const ys = xs.slice(); ys[4] += 2.7;
  close(S.mean(ys) - S.mean(xs), 2.7 / 9, 1e-12);
});

test('shifting every value leaves deviations unchanged', () => {
  const xs = randomData(11, 12);
  const ys = xs.map(x => x + 3);
  S.deviations(xs).forEach((d, i) => close(d, S.deviations(ys)[i], 1e-9));
});

test('SD is never smaller than the mean absolute deviation', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const xs = randomData(seed, 3 + (seed % 30));
    assert.ok(S.sd(xs, { sample: false }) >= S.meanAbsDeviation(xs) - 1e-12);
  }
});

test('formatting: true minus sign, no negative zero', () => {
  assert.equal(S.fmt(-1e-17), '0.00');
  assert.equal(S.fmt(-0.004), '0.00');
  assert.equal(S.fmt(-0.126), '−0.13');
  assert.equal(S.fmtSigned(0.1), '+0.10');
  assert.equal(S.fmtSigned(-0.1), '−0.10');
  assert.equal(S.fmtSigned(-1e-16), '0.00');
  assert.equal(S.fmt(3.3, 1), '3.3');
});

test('seeded generator is reproducible', () => {
  const a = S.rng(42), b = S.rng(42);
  for (let i = 0; i < 10; i++) assert.equal(a(), b());
});

/* ---- Every number stated in the module text ---- */

test('Module 1 data: mean 3.30, median 3.24, a 0.7 s slip moves the mean by 0.10 s', () => {
  const t = D.mean.times;
  close(S.mean(t), 3.30, 1e-12);
  assert.equal(S.median(t), 3.24);
  assert.equal(S.fmt(S.sum(t)), '23.10');
  const slipped = t.slice(); slipped[t.indexOf(Math.max(...t))] += D.mean.slip;
  close(S.mean(slipped) - S.mean(t), 0.10, 1e-9);
  assert.equal(S.median(slipped), 3.24);
  assert.ok(Math.max(...slipped) <= D.mean.max);
  // "four of seven sprinters were faster than the mean, two were slower"
  assert.equal(t.filter(x => x < 3.30 - 1e-9).length, 4);
  assert.equal(t.filter(x => x > 3.30 + 1e-9).length, 2);
});

test('Module 2 data: both squads have mean 3.33; B is more spread out; hidden deviation', () => {
  const A = D.deviations.squadA, B = D.deviations.squadB;
  close(S.mean(A), 3.33, 1e-12);
  close(S.mean(B), 3.33, 1e-12);
  assert.ok(S.sd(B) > 2 * S.sd(A));
  // A: four negative, three positive deviations; B: three and four
  assert.equal(S.deviations(A).filter(d => d < -1e-9).length, 4);
  assert.equal(S.deviations(A).filter(d => d > 1e-9).length, 3);
  assert.equal(S.deviations(B).filter(d => d < -1e-9).length, 3);
  assert.equal(S.deviations(B).filter(d => d > 1e-9).length, 4);
  // fixed target 3.30: total = 7 * 0.03 = +0.21
  assert.equal(S.fmtSigned(S.sumSignedFrom(A, D.deviations.target)), '+0.21');
  // hidden sprinter: the other six add to +0.15, so the missing deviation is -0.15
  const dB = S.deviations(B);
  const others = S.sum(dB.filter((_, i) => i !== D.deviations.hiddenIndex));
  assert.equal(S.fmtSigned(others), '+0.15');
  assert.equal(S.fmtSigned(dB[D.deviations.hiddenIndex]), '−0.15');
});

test('Transfer question arithmetic', () => {
  // Mean Q1: five at 400 ms plus one at 1400 ms
  const rt = [400, 400, 400, 400, 400, 1400];
  close(S.mean(rt), 566.666666, 1e-5);
  assert.equal(S.median(rt), 400);
  // Mean Q2: adding a value equal to the mean leaves the mean unchanged
  assert.equal((5 * 8000 + 8000) / 6, 8000);
  // Mean Q3: 1, 2, 2, 3, 4 children -> 2.4
  close(S.mean([1, 2, 2, 3, 4]), 2.4, 1e-12);
  // Deviations Q2: -6 + 2 + 9 - 3 = +2, so the missing deviation is -2
  assert.equal(-6 + 2 + 9 - 3, 2);
  // Deviations Q1 option D: from the median the total is n * (mean - median)
  const skewed = [1, 2, 2, 3, 12];
  close(S.sumSignedFrom(skewed, S.median(skewed)), 5 * (S.mean(skewed) - S.median(skewed)), 1e-12);
});
