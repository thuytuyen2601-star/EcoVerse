import test from 'node:test';
import assert from 'node:assert/strict';
import { learningSteps } from './learning.ts';
import { modules } from './modules.ts';

test('Module A has all seven learning units and each has a guided sequence', () => {
  const moduleA = modules.find((item) => item.id === 'A');
  assert.ok(moduleA);
  assert.deepEqual(moduleA.units.map((unit) => unit.id), ['A01','A02','A03','A04','A05','A06','A07']);
  for (const unit of moduleA.units) {
    const steps = learningSteps[unit.id];
    assert.ok(steps && steps.length >= 3, `${unit.id} needs at least three learning steps`);
    for (const step of steps) {
      assert.ok(step.prompt.trim().length > 0);
      assert.ok(step.hint.trim().length > 0);
      assert.ok(step.knowledge.trim().length > 0);
    }
  }
});

test('Modules B, C and D remain visible as planned/in-progress learning areas', () => {
  assert.deepEqual(modules.map((item) => item.id), ['A','B','C','D']);
  for (const id of ['B','C','D']) {
    const module = modules.find((item) => item.id === id);
    assert.ok(module);
    assert.ok(module.units.length > 0);
    assert.ok(module.status !== 'available' || module.units.some((unit) => unit.status === 'available'));
  }
});
