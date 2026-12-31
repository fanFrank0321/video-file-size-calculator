import assert from 'node:assert/strict';
import test from 'node:test';
import {
  estimateFileSizeMB,
  estimateVideoBitrateMbps,
} from '../src/video-file-size.mjs';

const clip = { minutes: 2, seconds: 0, audioKbps: 128 };
const calculators = [estimateFileSizeMB, estimateVideoBitrateMbps];

test('match the Go Cleaner estimates at 4 Mbps video and 128 kbps audio', () => {
  for (const [minutes, expectedMB] of [[1, 30.96], [2, 61.92], [10, 309.6]]) {
    const result = estimateFileSizeMB({ minutes, videoMbps: 4 });
    assert.equal(result.toFixed(2), expectedMB.toFixed(2));
  }
  assert.equal(estimateFileSizeMB({ ...clip, videoMbps: 1.5 }).toFixed(2), '24.42');
});

test('match the 25, 50 and 100 MB budgets in the reference table', () => {
  for (const [targetMB, expected] of [[25, '1.54'], [50, '3.21'], [100, '6.54']]) {
    const result = estimateVideoBitrateMbps({ ...clip, targetMB });
    assert.equal(result.toFixed(2), expected);
  }
  assert.equal(estimateVideoBitrateMbps({ ...clip, targetMB: 25 }).toFixed(3), '1.539');
});

test('preserve the unrounded bitrate when converting back to MB', () => {
  const settings = { minutes: 1, seconds: 59, audioKbps: 96.5 };
  const videoMbps = estimateVideoBitrateMbps({ ...settings, targetMB: 18.75 });
  const roundTrip = estimateFileSizeMB({ ...settings, videoMbps });
  assert.ok(Math.abs(roundTrip - 18.75) < 1e-10);
});

test('handle silent clips, fractional rates and a duration under a minute', () => {
  const silent = { seconds: 8, audioKbps: 0 };
  assert.equal(estimateFileSizeMB({ ...silent, videoMbps: 2.5 }), 2.5);
  assert.equal(estimateVideoBitrateMbps({ ...silent, targetMB: 2.5 }), 2.5);
  assert.equal(estimateFileSizeMB({ ...silent, videoMbps: 0.001 }), 0.001);
  assert.equal(estimateVideoBitrateMbps({ ...silent, targetMB: 0.001 }), 0.001);
});

test('reject a target fully consumed by audio', () => {
  for (const targetMB of [1, 1.92]) {
    assert.throws(() => estimateVideoBitrateMbps({ ...clip, targetMB }), /Audio alone/);
  }
  assert.ok(estimateVideoBitrateMbps({ ...clip, targetMB: 1.921 }) > 0);
});

test('distinguish rounding noise from a small positive video budget', () => {
  const audioOnly = { seconds: 5, audioKbps: 112 };
  assert.throws(() => estimateVideoBitrateMbps({ ...audioOnly, targetMB: 0.07 }), /Audio alone/);
  const bitrate = estimateVideoBitrateMbps({ ...audioOnly, targetMB: 0.070001 });
  assert.ok(Math.abs(bitrate - 0.0000016) < 1e-12);
});

test('reject zero, negative, fractional and overflowing durations', () => {
  const intervals = [
    {}, { minutes: -1 }, { minutes: 0.5 }, { minutes: Number.MAX_SAFE_INTEGER },
    { seconds: -1 }, { seconds: 60 }, { seconds: 1.5 }, { seconds: '5' },
  ];
  for (const calculate of calculators) {
    for (const interval of intervals) {
      assert.throws(() => calculate({ ...interval, videoMbps: 4, targetMB: 25 }), RangeError);
    }
  }
});

test('reject missing or invalid rates and targets', () => {
  for (const value of [undefined, '4', null, NaN, Infinity, -1, 0, 0.0009]) {
    assert.throws(() => estimateFileSizeMB({ ...clip, videoMbps: value }), RangeError);
    assert.throws(() => estimateVideoBitrateMbps({ ...clip, targetMB: value }), RangeError);
  }
  for (const calculate of calculators) {
    for (const audioKbps of [-1, '128', NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
      assert.throws(() => calculate({ ...clip, audioKbps, targetMB: 25, videoMbps: 4 }), RangeError);
    }
  }
});

test('reject estimates above the safe numeric range', () => {
  assert.throws(() => estimateFileSizeMB({ minutes: 1, videoMbps: Number.MAX_SAFE_INTEGER }), RangeError);
  assert.throws(() => estimateVideoBitrateMbps({ seconds: 1, targetMB: Number.MAX_SAFE_INTEGER }), RangeError);
});
