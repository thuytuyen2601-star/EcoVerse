import test from 'node:test';
import assert from 'node:assert/strict';
import { SIMULATIONS } from './models.ts';
import {
  advanceEcological,
  clampEcologicalTime,
  diffRuns,
  getSimulation,
  resolveInputs,
  runSimulation,
  runsToCsv,
} from './simulation.ts';

test('Bảy mô phỏng A01–A07 dùng chung một bộ máy', () => {
  const keys = Object.keys(SIMULATIONS);
  for (const unitId of ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07']) {
    assert.ok(keys.includes(unitId), `${unitId} phải còn định nghĩa mô phỏng`);
  }
  assert.deepEqual(
    keys.filter((key) => key.endsWith('_LEGACY')).sort(),
    ['A01_LEGACY', 'A02_LEGACY', 'A03_LEGACY'],
    'định nghĩa cũ chỉ được giữ làm bí danh lịch sử',
  );
  for (const unitId of keys) {
    const definition = getSimulation(unitId);
    assert.ok(definition, `${unitId} phải có định nghĩa`);
    if (!unitId.endsWith('_LEGACY')) {
      assert.equal(definition.unitId, unitId);
    }
    assert.ok(definition.timing.ecological.unit.length > 0);
    assert.ok(definition.timing.animation.frameMs > 0);
  }
});

test('Đầu vào mặc định được hợp nhất và thời gian sinh thái bị giới hạn trong phạm vi', () => {
  const definition = getSimulation('A06');
  assert.ok(definition);
  const inputs = resolveInputs(definition, null);
  assert.deepEqual(inputs, definition.defaults);
  assert.deepEqual(resolveInputs(definition, { generation: 3 }), { ...definition.defaults, generation: 3 });

  assert.equal(clampEcologicalTime(definition, -5), 0);
  assert.equal(clampEcologicalTime(definition, 99), definition.timing.ecological.horizon);
  assert.equal(clampEcologicalTime(definition, 4.6), 5);

  assert.equal(advanceEcological(definition, 0, 1), 1);
  assert.equal(advanceEcological(definition, 0, -1), 0);
  assert.equal(advanceEcological(definition, definition.timing.ecological.horizon, 1), definition.timing.ecological.horizon);
});

test('Cùng đầu vào cho cùng kết quả (tất định) và khác thời gian sinh thái cho kết quả khác', () => {
  const first = runSimulation('A05', { supply: 120 }, 4);
  const second = runSimulation('A05', { supply: 120 }, 4);
  assert.deepEqual(first.charts, second.charts);
  const generation = first.metrics.find((metric) => metric.label === 'Thế hệ đang xem');
  assert.equal(generation?.value, 'Thế hệ 4');

  const later = runSimulation('A05', { supply: 120 }, 9);
  assert.notDeepEqual(first.metrics, later.metrics);
});

test('Mọi lần chạy ghi lại đầu vào, thời gian sinh thái và dấu thời gian', () => {
  const run = runSimulation('A04', { breadthI: 1.5 }, 0);
  assert.equal(run.unitId, 'A04');
  assert.deepEqual(run.inputs, { ...getSimulation('A04')!.defaults, breadthI: 1.5 });
  assert.equal(run.ecologicalTime, 0);
  assert.ok(run.id.length > 0);
  assert.ok(!Number.isNaN(Date.parse(run.createdAt)));
});

test('So sánh hai lần chạy chỉ ra tham số và kết quả đã đổi', () => {
  const base = runSimulation('A04', { breadthI: 0.5, breadthII: 0.5 }, 0);
  const changed = runSimulation('A04', { breadthI: 2, breadthII: 2 }, 0);
  const diff = diffRuns(base, changed);

  assert.notEqual(changed.inputs.breadthI, base.inputs.breadthI);
  assert.notEqual(changed.inputs.breadthII, base.inputs.breadthII);
  assert.ok(
    diff.some((item) => item.label === 'Mức chồng lấp (0–1)' && item.changed),
    'cần chỉ ra số liệu thay đổi',
  );

  const same = diffRuns(base, runSimulation('A04', { breadthI: 0.5, breadthII: 0.5 }, 0));
  assert.ok(same.every((item) => !item.changed), 'cùng tham số thì không có khác biệt');
});

test('Xuất CSV có nhãn trạng thái dữ liệu và đủ các lần chạy', () => {
  const runs = [
    runSimulation('A06', {}, 0),
    runSimulation('A06', {}, 12),
  ];
  const csv = runsToCsv(runs);
  const lines = csv.trim().split('\n');
  assert.match(lines[0], /unit_id/);
  assert.match(lines[0], /data_status/);
  assert.match(lines[0], /ecological_time/);
  const expectedRows = runs.reduce(
    (total, run) =>
      total +
      run.metrics.length +
      run.charts.reduce((n, chart) => n + chart.series.reduce((m, series) => m + series.values.length, 0), 0),
    0,
  );
  assert.equal(lines.length, 1 + expectedRows);
  assert.ok(csv.includes('ASSUMED'));
  assert.ok(csv.includes('Loài II sau'));
});
