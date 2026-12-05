/**
 * Bộ máy mô phỏng dùng chung.
 *
 * Chỉ nơi này được gọi tới quy tắc mô hình. UI đọc `SimulationRun` nên chế độ
 * Khám phá và chế độ Khoa học dùng đúng cùng một lần tính, cùng một dữ liệu.
 */
import type {
  SimulationChart,
  SimulationDefinition,
  SimulationInputs,
  SimulationMetric,
  SimulationRun,
} from '../types';
import { SIMULATIONS } from './models';
import { INTERACTION_SIMULATIONS } from './interactions';
import { LADYBIRD_SIMULATIONS } from './ladybird';
import { ECOSYSTEM_SIMULATIONS } from './ecosystems';

/** Bản đồ mô phỏng của cả bốn mô-đun. */
export const ALL_SIMULATIONS: Record<string, SimulationDefinition> = {
  ...SIMULATIONS,
  ...INTERACTION_SIMULATIONS,
  ...LADYBIRD_SIMULATIONS,
  ...ECOSYSTEM_SIMULATIONS,
};

export function getSimulation(unitId: string): SimulationDefinition | undefined {
  return ALL_SIMULATIONS[unitId];
}

export function resolveInputs(
  definition: SimulationDefinition,
  partial?: SimulationInputs | null,
): SimulationInputs {
  return { ...definition.defaults, ...(partial ?? {}) };
}

export function clampEcologicalTime(definition: SimulationDefinition, value: number): number {
  const { horizon, step } = definition.timing.ecological;
  if (!Number.isFinite(value)) return 0;
  const steps = Math.round(value / Math.max(step, 0.0001));
  const clamped = Math.min(horizon, Math.max(0, steps * step));
  // Loại bỏ sai số dấu phẩy động khi cộng dồn bước.
  return Math.round(clamped * 1000) / 1000;
}

export function advanceEcological(
  definition: SimulationDefinition,
  value: number,
  direction: 1 | -1 = 1,
): number {
  return clampEcologicalTime(definition, value + direction * definition.timing.ecological.step);
}

export function runSimulation(
  unitId: string,
  inputs?: SimulationInputs | null,
  ecologicalTime = 0,
): SimulationRun {
  const definition = getSimulation(unitId);
  if (!definition) {
    throw new Error(`Không tìm thấy mô phỏng ${unitId}`);
  }
  const resolved = resolveInputs(definition, inputs);
  const time = clampEcologicalTime(definition, ecologicalTime);
  const output = definition.run(resolved, time);
  return {
    id: `${unitId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    unitId,
    createdAt: new Date().toISOString(),
    label: `${definition.title} · t = ${time} ${definition.timing.ecological.unit}`,
    inputs: resolved,
    ecologicalTime: time,
    metrics: output.metrics,
    charts: output.charts,
    parameters: output.parameters ?? definition.parameters,
  };
}

export interface MetricDiff {
  label: string;
  from: string;
  to: string;
  changed: boolean;
}

export function diffRuns(a: SimulationRun, b: SimulationRun): MetricDiff[] {
  const mapB = new Map(b.metrics.map((metric) => [metric.label, metric]));
  const diffs: MetricDiff[] = [];
  for (const metric of a.metrics) {
    const other = mapB.get(metric.label);
    if (!other) continue;
    diffs.push({
      label: metric.label,
      from: metric.value,
      to: other.value,
      changed: metric.value !== other.value,
    });
  }
  return diffs;
}

function csvCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Xuất dữ liệu của một hoặc nhiều lần chạy. Mỗi dòng là một số liệu hoặc một
 * điểm dữ liệu của biểu đồ, kèm nhãn trạng thái dữ liệu và đơn vị.
 */
export function runsToCsv(runs: SimulationRun[]): string {
  const header = [
    'run_id',
    'created_at',
    'unit_id',
    'ecological_time',
    'kind',
    'chart_id',
    'series',
    'x',
    'value',
    'unit',
    'data_status',
  ];
  const rows: string[][] = [];
  for (const run of runs) {
    for (const metric of run.metrics) {
      rows.push([
        run.id,
        run.createdAt,
        run.unitId,
        String(run.ecologicalTime),
        'metric',
        '',
        metric.label,
        '',
        metric.value,
        '',
        metric.dataStatus ?? '',
      ]);
    }
    for (const chart of run.charts) {
      for (const series of chart.series) {
        series.values.forEach((value, index) => {
          rows.push([
            run.id,
            run.createdAt,
            run.unitId,
            String(run.ecologicalTime),
            'datapoint',
            chart.id,
            series.label,
            chart.labels[index] ?? String(index),
            String(value),
            chart.yAxis.unit,
            series.dataStatus,
          ]);
        });
      }
    }
  }
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
}

export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export type { SimulationChart, SimulationMetric };
