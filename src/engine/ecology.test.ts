import test from 'node:test';
import assert from 'node:assert/strict';
import {
  allocateLimitedResource,
  descriptiveOverlap,
  illustrativeResponse,
  scaleDispersion,
  shiftProfile,
  usageProfile,
} from './ecology.ts';

test('illustrative response remains between 0 and 100', () => {
  for (const value of [-100, 0, 20, 40, 100]) {
    const score = illustrativeResponse(value, 20, 10);
    assert.ok(score >= 0 && score <= 100);
  }
  assert.equal(illustrativeResponse(20, 20, 10), 100);
});

test('illustrative response decreases away from the optimum', () => {
  const peak = illustrativeResponse(20, 20, 10);
  const near = illustrativeResponse(10, 20, 10);
  const far = illustrativeResponse(0, 20, 10);
  assert.ok(peak > near && near > far && far >= 0);
});

test('resource allocation never exceeds available supply', () => {
  const result = allocateLimitedResource(100, [
    { speciesId: 'I', demand: 70 },
    { speciesId: 'II', demand: 60 },
  ]);
  const total = result.reduce((sum, item) => sum + item.allocated, 0);
  assert.ok(total <= 100.000001);
  assert.ok(result.every((item) => item.unmet >= 0));
});

test('zero supply produces zero allocation', () => {
  const result = allocateLimitedResource(0, [{ speciesId: 'I', demand: 10 }]);
  assert.equal(result[0].allocated, 0);
  assert.equal(result[0].unmet, 10);
});

test('descriptive overlap is normalized and bounded', () => {
  assert.ok(descriptiveOverlap([10, 20], [20, 10]) >= 0);
  assert.ok(descriptiveOverlap([10, 20], [20, 10]) <= 1);
  assert.equal(descriptiveOverlap([1, 2], [1]), 0);
});

test('identical use profiles overlap completely', () => {
  const profile = usageProfile(5, 2, 1.3);
  assert.ok(Math.abs(descriptiveOverlap(profile, profile) - 1) < 1e-9);
});

test('usage profile peaks at its optimum and stays bounded', () => {
  const profile = usageProfile(5, 2, 1.3);
  assert.equal(profile.length, 5);
  assert.equal(profile[2], 100);
  assert.ok(profile.every((value) => value >= 0 && value <= 100));
  assert.ok(profile[0] < profile[1] && profile[1] < profile[2]);
  assert.ok(profile[4] < profile[3] && profile[3] < profile[2]);
});

test('narrower niche breadth reduces overlap between two species', () => {
  const wide = descriptiveOverlap(usageProfile(5, 2, 2.2), usageProfile(5, 2.6, 2.2));
  const narrow = descriptiveOverlap(usageProfile(5, 2, 0.8), usageProfile(5, 2.6, 0.8));
  assert.ok(wide > narrow);
});

test('scale dispersion keeps the mean and factor 1 is unchanged', () => {
  const base = [12, 35, 82, 64, 28];
  const unchanged = scaleDispersion(base, 1);
  assert.equal(unchanged.length, base.length);
  // Factor 1 must reproduce the profile; the mean is recomputed in floating point.
  unchanged.forEach((value, index) => assert.ok(Math.abs(value - base[index]) < 1e-9));
  const widened = scaleDispersion(base, 1.8);
  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  assert.ok(Math.abs(mean(widened) - mean(base)) < 1e-9);
  assert.ok(widened.every((value) => value >= 0 && value <= 100));
  assert.ok(Math.max(...widened) >= Math.max(...base));
});

test('shift profile moves the distribution and shift 0 is unchanged', () => {
  const base = [12, 24, 42, 18, 4];
  assert.deepEqual(shiftProfile(base, 0), base);
  const shifted = shiftProfile(base, 2);
  assert.equal(shifted.length, base.length);
  assert.deepEqual(shifted, [0, 0, 12, 24, 42]);
  const overlapBefore = descriptiveOverlap([10, 25, 45, 15, 5], base);
  const overlapAfter = descriptiveOverlap([10, 25, 45, 15, 5], shifted);
  assert.ok(overlapAfter < overlapBefore);
});
