import test from 'node:test';
import assert from 'node:assert/strict';
import { allocateLimitedResource, descriptiveOverlap, illustrativeResponse } from './ecology.ts';

test('illustrative response remains between 0 and 100', () => {
  for (const value of [-100, 0, 20, 40, 100]) {
    const score = illustrativeResponse(value, 20, 10);
    assert.ok(score >= 0 && score <= 100);
  }
  assert.equal(illustrativeResponse(20, 20, 10), 100);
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
