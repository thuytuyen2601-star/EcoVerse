import test from 'node:test';
import assert from 'node:assert/strict';
import { SIMULATIONS, A06_HORIZON, A05_HORIZON, FOOD_GROUPS } from './models.ts';
import { runSimulation } from './simulation.ts';
import type { SimulationChart, SimulationRun } from '../types';

const chartOf = (run: SimulationRun, id: string): SimulationChart => {
  const chart = run.charts.find((item) => item.id === id);
  assert.ok(chart, `thiếu biểu đồ ${id}`);
  return chart;
};

const seriesValues = (chart: SimulationChart, id: string): number[] => {
  const series = chart.series.find((item) => item.id === id);
  assert.ok(series, `thiếu chuỗi ${id}`);
  return series.values;
};

const metricValue = (run: SimulationRun, label: string): string => {
  const metric = run.metrics.find((item) => item.label === label);
  assert.ok(metric, `thiếu số liệu ${label}`);
  return metric.value;
};

test('A01: mỗi loài có đỉnh phản ứng riêng và hai phía đỉnh đều kém thuận lợi', () => {
  const at = (temperature: number, species = 'temperate') =>
    Number(metricValue(runSimulation('A01', { species, temperature }), 'Mức độ phù hợp').replace('%', ''));

  for (const species of ['cool', 'temperate', 'warm']) {
    const optimum = { cool: 12, temperate: 20, warm: 28 }[species] as number;
    const peak = at(optimum, species);
    assert.equal(peak, 100, `${species} phải đạt 100% tại nhiệt độ tối ưu`);
    assert.ok(at(Math.max(0, optimum - 15), species) < 60);
    assert.ok(at(Math.min(40, optimum + 15), species) < 60);
  }

  const run = runSimulation('A01', { temperature: 25 });
  const chart = chartOf(run, 'a01-response');
  assert.equal(chart.yAxis.unit, '%');
  assert.equal(chart.xAxis.unit, '°C');
  assert.equal(chart.yMax, 100);
  assert.equal(chart.series.length, 1);
  assert.equal(chart.dataStatus, 'CALCULATED');
  assert.ok(chart.title.includes('Đường cong phản ứng'));
});

test('A02: hai nhân tố cùng tác động và nhân tố bất lợi quyết định mức phù hợp tổ hợp', () => {
  const run = runSimulation('A02', { temperature: 20, humidity: 65 });
  assert.equal(run.charts.length, 2);
  const temp = chartOf(run, 'a02-temperature');
  const humidity = chartOf(run, 'a02-humidity');
  assert.equal(temp.xAxis.unit, '°C');
  assert.equal(humidity.xAxis.unit, '%');
  assert.deepEqual(
    temp.labels,
    ['0', '5', '10', '15', '20', '25', '30', '35', '40'],
  );

  const combined = Number(metricValue(run, 'Mức phù hợp tổ hợp').replace('%', ''));
  assert.equal(combined, 100);

  const dry = runSimulation('A02', { temperature: 20, humidity: 10 });
  assert.equal(metricValue(dry, 'Nhân tố đang giới hạn'), 'Độ ẩm');
  assert.ok(Number(metricValue(dry, 'Mức phù hợp tổ hợp').replace('%', '')) < 60);
});

test('A03: phổ sử dụng nguồn sống chuẩn hoá 100% và hẹp lại khi tăng độ tập trung', () => {
  const broad = runSimulation('A03', { concentration: 0.4 });
  const narrow = runSimulation('A03', { concentration: 2 });
  const broadValues = seriesValues(chartOf(broad, 'a03-use-curve'), 'usage');
  const narrowValues = seriesValues(chartOf(narrow, 'a03-use-curve'), 'usage');

  assert.equal(broadValues.length, 5);
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  assert.ok(Math.abs(sum(broadValues) - 100) < 1);
  assert.ok(Math.abs(sum(narrowValues) - 100) < 1);
  assert.ok(Math.max(...narrowValues) > Math.max(...broadValues), 'κ lớn hơn phải làm đỉnh cao hơn');
  assert.equal(chartOf(narrow, 'a03-use-curve').yMax, 100);
});

test('A04: chồng lấp tăng khi hai phổ rộng ra và chỉ số không phải ngưỡng cạnh tranh', () => {
  const narrow = runSimulation('A04', { breadthI: 0.4, breadthII: 0.4 });
  const broad = runSimulation('A04', { breadthI: 2, breadthII: 2 });
  const overlap = (run: SimulationRun) => Number(metricValue(run, 'Mức chồng lấp (0–1)'));

  assert.ok(overlap(broad) > overlap(narrow));
  assert.ok(overlap(broad) <= 1 && overlap(narrow) >= 0);

  const chart = chartOf(broad, 'a04-overlap');
  assert.equal(chart.series.length, 2);
  assert.ok(chart.note?.includes('Chồng lấp') || chart.note?.includes('chồng lấp'));
  assert.ok(
    metricValue(broad, 'Mức chồng lấp (0–1)') !== undefined &&
      (broad.metrics.find((metric) => metric.label === 'Mức chồng lấp (0–1)')?.note ?? '').includes(
        'không phải ngưỡng cạnh tranh',
      ),
    'chỉ số chồng lấp phải ghi rõ không phải ngưỡng cạnh tranh',
  );
  assert.ok(
    broad.metrics.every((metric) => !/loại trừ/i.test(metric.value)),
    'chồng lấp không đủ để kết luận loại trừ',
  );
});

test('A05: nguồn sống giới hạn làm nhu cầu không được đáp ứng đủ và quần thể biến động theo thế hệ', () => {
  const scarce = runSimulation('A05', { supply: 40, populationI: 100, populationII: 90 }, 5);
  const rich = runSimulation('A05', { supply: 400, populationI: 100, populationII: 90 }, 5);

  const scarceSatisfied = seriesValues(chartOf(scarce, 'a05-satisfied'), 'satisfied-i');
  const richSatisfied = seriesValues(chartOf(rich, 'a05-satisfied'), 'satisfied-i');
  assert.ok(Math.min(...scarceSatisfied) < 100, 'nguồn sống ít phải làm thiếu hụt');
  assert.equal(richSatisfied[0], 100, 'nguồn sống dồi dào đáp ứng đủ nhu cầu ban đầu');
  assert.ok(
    Math.min(...richSatisfied) > Math.min(...scarceSatisfied),
    'nguồn sống dồi dào phải đáp ứng tốt hơn nguồn sống ít',
  );

  const populations = chartOf(scarce, 'a05-populations');
  assert.deepEqual(populations.labels, Array.from({ length: A05_HORIZON + 1 }, (_, i) => `${i}`));
  assert.equal(seriesValues(populations, 'population-i').length, A05_HORIZON + 1);
  assert.equal(metricValue(scarce, 'Thế hệ đang xem'), 'Thế hệ 5');
  assert.equal(chartOf(scarce, 'a05-populations').yAxis.unit, 'đơn vị tương đối');
});

test('A06: hai biểu đồ đặt cạnh nhau, cùng thang đo, đúng dữ liệu kiểm tra ASSUMED', () => {
  const run = runSimulation('A06', {}, A06_HORIZON);
  assert.equal(run.charts.length, 2);
  const before = chartOf(run, 'a06-before');
  const after = chartOf(run, 'a06-after');

  assert.deepEqual(before.labels, FOOD_GROUPS);
  assert.deepEqual(after.labels, FOOD_GROUPS);
  assert.equal(before.yMax, after.yMax);
  assert.equal(before.yMax, 50);
  assert.equal(before.yAxis.unit, '%');
  assert.equal(before.dataStatus, 'ASSUMED');
  assert.equal(after.dataStatus, 'ASSUMED');

  assert.deepEqual(seriesValues(before, 'i-before'), [10, 25, 45, 15, 5]);
  assert.deepEqual(seriesValues(before, 'ii-before'), [12, 24, 42, 18, 4]);
  assert.deepEqual(seriesValues(after, 'ii-after'), [35, 30, 20, 10, 5]);
  assert.deepEqual(seriesValues(after, 'i-after'), [10, 25, 45, 15, 5]);

  const start = runSimulation('A06', {}, 0);
  assert.deepEqual(seriesValues(chartOf(start, 'a06-after'), 'ii-after'), [12, 24, 42, 18, 4]);
  assert.match(metricValue(run, 'Tính chất thay đổi'), /phân hoá ổ sinh thái/);
  assert.ok(
    run.metrics.every((metric) => metric.label !== 'Kết luận tiến hoá'),
    'không được kết luận tiến hoá từ dữ liệu mô phỏng',
  );
});

test('A07: phân tách nơi kiếm ăn làm giảm chồng lấp và kết luận cạnh tranh cần nguồn sống giới hạn', () => {
  const split = runSimulation('A07', { forage: 'split', scarcity: true });
  const same = runSimulation('A07', { forage: 'same', scarcity: true });
  const sameRich = runSimulation('A07', { forage: 'same', scarcity: false });

  const overlap = (run: SimulationRun) => Number(metricValue(run, 'Mức chồng lấp (0–1)'));
  assert.ok(overlap(same) > overlap(split));

  assert.match(metricValue(same, 'Kết luận được phép'), /tiềm năng cạnh tranh/);
  assert.match(metricValue(sameRich, 'Kết luận được phép'), /chưa đủ căn cứ/);
  assert.match(metricValue(split, 'Kết luận được phép'), /phân hoá ổ sinh thái/);
});

test('Mọi bài A01–A07 có biểu đồ đầy đủ tên, trục và nhãn trạng thái dữ liệu', () => {
  const allowed = new Set(['TEXTBOOK', 'EMPIRICAL', 'ASSUMED', 'CALCULATED', 'UNVERIFIED']);
  for (const unitId of Object.keys(SIMULATIONS)) {
    const run = runSimulation(unitId, null, 0);
    assert.ok(run.charts.length >= 1, `${unitId} cần ít nhất một biểu đồ`);
    for (const chart of run.charts) {
      assert.ok(chart.title.trim().length > 0, `${unitId}: biểu đồ thiếu tên`);
      assert.ok(chart.xAxis.label.trim().length > 0, `${unitId}: thiếu tên trục hoành`);
      assert.ok(chart.yAxis.label.trim().length > 0, `${unitId}: thiếu tên trục tung`);
      assert.ok(chart.xAxis.unit.trim().length > 0, `${unitId}: thiếu đơn vị trục hoành`);
      assert.ok(chart.yAxis.unit.trim().length > 0, `${unitId}: thiếu đơn vị trục tung`);
      assert.ok(chart.series.length >= 1);
      assert.ok(allowed.has(chart.dataStatus), `${unitId}: nhãn dữ liệu biểu đồ không hợp lệ`);
      for (const series of chart.series) {
        assert.ok(allowed.has(series.dataStatus));
        assert.equal(series.values.length, chart.labels.length);
        assert.ok(series.label.trim().length > 0);
      }
      assert.ok(chart.labels.length >= 2);
    }
    assert.ok(run.metrics.length >= 2, `${unitId} cần số liệu quan sát`);
    for (const metric of run.metrics) {
      if (metric.dataStatus) assert.ok(allowed.has(metric.dataStatus));
    }
    assert.ok(SIMULATIONS[unitId].formulas.length >= 1);
    assert.ok(SIMULATIONS[unitId].applicability.trim().length > 20);
    assert.ok(SIMULATIONS[unitId].source.trim().length > 10);
  }
});
