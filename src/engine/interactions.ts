import type {
  ModelParameter,
  SimulationChart,
  SimulationDefinition,
  SimulationInputs,
  SimulationOutput,
} from '../types';
import {
  ANTAGONISTIC_INTERACTIONS,
  INTERACTIONS,
  INTERACTION_ORDER,
  SUPPORT_INTERACTIONS,
  getInteraction,
} from '../data/interactions';
import type { InteractionId, InteractionSpec } from '../data/interactions';

const HORIZON = 40;
const STEP = 1;

const COLORS = {
  a: '#2f855a',
  b: '#b7791f',
  aControl: '#9ae6b4',
  bControl: '#f6d38b',
};

interface PairPoint {
  a: number;
  b: number;
  aControl: number;
  bControl: number;
}

function clamp0(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return value < 0 ? 0 : value;
}

function readNumber(inputs: SimulationInputs, key: string, fallback: number): number {
  const raw = inputs[key];
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readRelation(inputs: SimulationInputs): InteractionSpec {
  const raw = String(inputs.relation ?? 'mutualism');
  return getInteraction(raw);
}

/**
 * Một bước thế hệ của mô hình hai quần thể.
 * `interaction` = false cho lần chạy đối chứng: cùng mọi tham số nhưng ngắt
 * hoàn toàn số hạng tương tác. Nhờ vậy tác động của quan hệ được đo bằng
 * chênh lệch so với đối chứng, không phải suy đoán từ dấu +/–.
 */
function stepPair(spec: InteractionSpec, inputs: SimulationInputs, current: PairPoint, interaction: boolean): PairPoint {
  const model = spec.model;
  const intensity = Math.max(0, readNumber(inputs, 'intensity', 100)) / 100;
  const supply = Math.max(0.2, readNumber(inputs, 'supply', 100)) / 100;

  const kA = model.kA * supply;
  const kB = model.kB * supply;
  const alphaAB = interaction ? model.alphaAB * intensity : 0;
  const alphaBA = interaction ? model.alphaBA * intensity : 0;

  let a: number;
  let b: number;

  if (spec.id === 'predation') {
    const attack = interaction ? (model.attackRate ?? 0.012) * intensity : 0;
    const conversion = model.conversion ?? 0.22;
    const mortality = model.predatorMortality ?? 0.24;
    const preyGrowth = model.rB * current.b * (1 - current.b / kB);
    const killed = attack * current.b * current.a;
    b = clamp0(current.b + preyGrowth - killed);
    a = clamp0(current.a + conversion * killed - mortality * current.a);
  } else if (spec.id === 'parasitism') {
    const virulence = interaction ? (model.virulence ?? 0.012) * intensity : 0;
    const mortalityA = model.mortalityA ?? 0.16;
    const transmission = model.rA * current.a * (current.b / (current.b + 40));
    a = clamp0(current.a + transmission - mortalityA * current.a);
    b = clamp0(current.b + model.rB * current.b * (1 - current.b / kB) - virulence * current.a * current.b);
  } else {
    a = clamp0(current.a + model.rA * current.a * (1 - (current.a + alphaAB * current.b) / kA));
    b = clamp0(current.b + model.rB * current.b * (1 - (current.b + alphaBA * current.a) / kB));
  }

  return { ...current, a, b };
}

function simulatePair(spec: InteractionSpec, inputs: SimulationInputs): PairPoint[] {
  const supply = Math.max(0.2, readNumber(inputs, 'supply', 100)) / 100;
  let withInteraction: PairPoint = {
    a: 30,
    b: 30,
    aControl: 30,
    bControl: 30,
  };
  let control: PairPoint = { a: 30, b: 30, aControl: 30, bControl: 30 };
  const points: PairPoint[] = [];

  for (let generation = 0; generation <= HORIZON; generation += 1) {
    points.push({ ...withInteraction });
    withInteraction = stepPair(spec, inputs, withInteraction, true);
    const nextControl = stepPair(spec, inputs, control, false);
    control = { ...nextControl, aControl: nextControl.a, bControl: nextControl.b };
    // Ghép đường đối chứng vào chuỗi chính để vẽ trên cùng biểu đồ.
    withInteraction = {
      ...withInteraction,
      aControl: control.aControl,
      bControl: control.bControl,
    };
  }

  // Bảo đảm giá trị nằm trong dải hợp lý cho hiển thị (không che dấu mô hình).
  return points.map((point) => ({
    a: Math.round(point.a * 10) / 10,
    b: Math.round(point.b * 10) / 10,
    aControl: Math.round(point.aControl * 10) / 10,
    bControl: Math.round(point.bControl * 10) / 10,
  })) .map((point) => ({ ...point, supplyHint: supply } as PairPoint));
}

function effectPercent(value: number, control: number): number {
  if (control <= 0.0001) return 0;
  return Math.round(((value - control) / control) * 1000) / 10;
}

function signOf(percent: number): '+' | '-' | '0' {
  if (percent > 0.5) return '+';
  if (percent < -0.5) return '-';
  return '0';
}

function signLabel(sign: '+' | '-' | '0'): string {
  if (sign === '+') return 'có lợi';
  if (sign === '-') return 'bất lợi';
  return 'không thay đổi đáng kể';
}

function populationChart(spec: InteractionSpec, points: PairPoint[], time: number): SimulationChart {
  const upto = points.slice(0, Math.max(2, time + 1));
  return {
    id: 'populations',
    title: `Diễn biến quần thể: ${spec.name}`,
    xAxis: { label: 'Thế hệ', unit: 'thế hệ' },
    yAxis: { label: 'Số cá thể (tương đối)', unit: 'cá thể' },
    labels: upto.map((_, index) => String(index)),
    series: [
      { id: 'a', label: 'Sinh vật A', color: COLORS.a, values: upto.map((p) => p.a), dataStatus: 'CALCULATED' },
      { id: 'b', label: 'Sinh vật B', color: COLORS.b, values: upto.map((p) => p.b), dataStatus: 'CALCULATED' },
      {
        id: 'a-control',
        label: 'A – đối chứng (không có B)',
        color: COLORS.aControl,
        values: upto.map((p) => p.aControl),
        dataStatus: 'CALCULATED',
      },
      {
        id: 'b-control',
        label: 'B – đối chứng (không có A)',
        color: COLORS.bControl,
        values: upto.map((p) => p.bControl),
        dataStatus: 'CALCULATED',
      },
    ],
    dataStatus: 'CALCULATED',
    source: 'Mô hình hai quần thể tương tác, hệ số ASSUMED; đường đối chứng tính bằng cách ngắt số hạng tương tác.',
    note: 'Đường đối chứng là phép thử loại bỏ: cùng tham số nhưng không có sinh vật kia.',
  };
}

function effectChart(spec: InteractionSpec, points: PairPoint[], time: number): SimulationChart {
  const upto = points.slice(0, Math.max(2, time + 1));
  return {
    id: 'effects',
    title: 'Tác động so với đối chứng',
    xAxis: { label: 'Thế hệ', unit: 'thế hệ' },
    yAxis: { label: 'Chênh lệch so với đối chứng', unit: '%' },
    labels: upto.map((_, index) => String(index)),
    series: [
      {
        id: 'effect-a',
        label: 'Tác động lên A',
        color: COLORS.a,
        values: upto.map((p) => effectPercent(p.a, p.aControl)),
        dataStatus: 'CALCULATED',
      },
      {
        id: 'effect-b',
        label: 'Tác động lên B',
        color: COLORS.b,
        values: upto.map((p) => effectPercent(p.b, p.bControl)),
        dataStatus: 'CALCULATED',
      },
    ],
    dataStatus: 'CALCULATED',
    source: 'Tính từ chênh lệch giữa lần chạy có tương tác và lần chạy đối chứng.',
    note: 'Giá trị âm nghĩa là quần thể nhỏ hơn đối chứng, dương nghĩa là lớn hơn.',
  };
}

function parametersFor(spec: InteractionSpec, inputs: SimulationInputs): ModelParameter[] {
  const intensity = readNumber(inputs, 'intensity', 100);
  const supply = readNumber(inputs, 'supply', 100);
  return [
    {
      key: 'relation',
      label: 'Quan hệ đang mô phỏng',
      kind: 'input',
      description: 'Chọn quan hệ sinh thái; mỗi quan hệ có bộ hệ số và cách tính riêng.',
      value: spec.name,
    },
    {
      key: 'intensity',
      label: 'Cường độ tương tác',
      unit: '%',
      kind: 'input',
      description: 'Nhân vào hệ số tương tác. 0% là trạng thái đối chứng (không có tương tác).',
      value: `${intensity}%`,
    },
    {
      key: 'supply',
      label: 'Nguồn sống cung cấp',
      unit: '%',
      kind: 'input',
      description: 'Nhân vào sức chứa môi trường của cả hai loài.',
      value: `${supply}%`,
    },
    {
      key: 'rA',
      label: 'Tốc độ tăng nội tại của A',
      kind: 'fixed',
      description: 'Tham số giả định của mô hình, không phải số liệu đo ngoài thực địa.',
      value: String(spec.model.rA),
    },
    {
      key: 'rB',
      label: 'Tốc độ tăng nội tại của B',
      kind: 'fixed',
      description: 'Tham số giả định của mô hình.',
      value: String(spec.model.rB),
    },
    {
      key: 'alphaAB',
      label: 'Hệ số ảnh hưởng của B lên A',
      kind: 'fixed',
      description: 'Âm là có lợi, dương là bất lợi, 0 là không ảnh hưởng.',
      value: String(spec.model.alphaAB),
    },
    {
      key: 'alphaBA',
      label: 'Hệ số ảnh hưởng của A lên B',
      kind: 'fixed',
      description: 'Âm là có lợi, dương là bất lợi, 0 là không ảnh hưởng.',
      value: String(spec.model.alphaBA),
    },
  ];
}

function buildRun(unitId: string, inputs: SimulationInputs, ecologicalTime: number): SimulationOutput {
  const spec = readRelation(inputs);
  const points = simulatePair(spec, inputs);
  const stepCount = Math.max(1, Math.min(HORIZON, Math.floor(ecologicalTime / STEP)));
  const time = Math.max(1, stepCount);
  const last = points[Math.min(points.length - 1, time)] ?? points[points.length - 1];
  const effectA = effectPercent(last.a, last.aControl);
  const effectB = effectPercent(last.b, last.bControl);
  const signA = signOf(effectA);
  const signB = signOf(effectB);

  const matchesSpec = signA === spec.effectA.sign && signB === spec.effectB.sign;

  return {
    charts: [populationChart(spec, points, time), effectChart(spec, points, time)],
    metrics: [
      {
        label: 'Quần thể A ở cuối giai đoạn',
        value: `${last.a.toFixed(1)} cá thể`,
        note: spec.participants.split('.')[0],
        dataStatus: 'CALCULATED',
      },
      {
        label: 'Quần thể B ở cuối giai đoạn',
        value: `${last.b.toFixed(1)} cá thể`,
        dataStatus: 'CALCULATED',
      },
      {
        label: 'Tác động lên A so với đối chứng',
        value: `${effectA > 0 ? '+' : ''}${effectA.toFixed(1)}% (${signA})`,
        note: signLabel(signA),
        dataStatus: 'CALCULATED',
      },
      {
        label: 'Tác động lên B so với đối chứng',
        value: `${effectB > 0 ? '+' : ''}${effectB.toFixed(1)}% (${signB})`,
        note: signLabel(signB),
        dataStatus: 'CALCULATED',
      },
      {
        label: 'Kết quả có khớp mô tả của quan hệ đã chọn?',
        value: matchesSpec ? 'Khớp dấu mô tả' : 'Không khớp — cần xem lại cường độ',
        note: matchesSpec
          ? 'Dấu đo được trùng với mô tả A(' + spec.effectA.sign + ') · B(' + spec.effectB.sign + ').'
          : 'Dấu đo được khác mô tả; hãy giảm cường độ hoặc kiểm tra lại quan hệ đã chọn.',
        dataStatus: 'CALCULATED',
      },
    ],
    parameters: parametersFor(spec, inputs),
  };
}

function makeDefinition(
  unitId: string,
  title: string,
  relationOptions: InteractionId[],
  defaultRelation: InteractionId,
  source: string,
  extraAssumption: string,
): SimulationDefinition {
  return {
    unitId,
    title,
    dataStatus: 'ASSUMED',
    source,
    applicability:
      'Mô hình hai quần thể rời rạc theo thế hệ, dùng để so sánh định tính và bán định lượng giữa các kiểu quan hệ. Không dùng để dự báo số lượng cá thể ngoài thực địa.',
    assumptions: [
      'Môi trường đồng nhất, không có loài thứ ba, không có biến động khí hậu.',
      'Hệ số tương tác không đổi theo thời gian; đây là giả định của mô hình, không phải số liệu đo.',
      'Quần thể được đo bằng số cá thể tương đối, không phải mật độ thực (cá thể/ha).',
      extraAssumption,
    ],
    formulas: [
      'Cặp loài (cộng sinh, hợp tác, hội sinh, cạnh tranh, ức chế): A(t+1) = A + rA·A·(1 − (A + αAB·B)/KA); B(t+1) = B + rB·B·(1 − (B + αBA·A)/KB)',
      'Kí sinh: A(t+1) = A + rA·A·(B/(B+40)) − mA·A; B(t+1) = B + rB·B·(1 − B/KB) − virulence·A·B',
      'Sinh vật ăn sinh vật (mồi B, vật ăn thịt A): B(t+1) = B + rB·B·(1 − B/KB) − a·A·B; A(t+1) = A + e·a·A·B − m·A',
      'Tác động (%) = (giá trị có tương tác − giá trị đối chứng) / giá trị đối chứng × 100',
    ],
    parameters: [],
    timing: {
      ecological: { unit: 'thế hệ', step: STEP, horizon: HORIZON, label: 'Mỗi bước là một thế hệ' },
      animation: { frameMs: 700, description: 'Tốc độ phát lại các thế hệ; không làm thay đổi kết quả mô hình.' },
    },
    defaults: { relation: defaultRelation, intensity: 100, supply: 100 },
    run: (inputs: SimulationInputs, ecologicalTime: number) => buildRun(unitId, inputs, ecologicalTime),
  };

  void relationOptions;
}

export const INTERACTION_SIMULATIONS: Record<string, SimulationDefinition> = {
  B01: makeDefinition(
    'B01',
    'Quan hệ hỗ trợ: cộng sinh, hợp tác, hội sinh',
    SUPPORT_INTERACTIONS,
    'mutualism',
    'Mô tả quan hệ theo nội dung Sinh thái học – Sinh học 12 (Kết nối tri thức với cuộc sống); số liệu mô hình là ASSUMED.',
    'Ba quan hệ hỗ trợ khác nhau ở mức độ phụ thuộc, nên cường độ tương tác được dùng để thể hiện mức phụ thuộc đó.',
  ),
  B02: makeDefinition(
    'B02',
    'Quan hệ đối kháng: cạnh tranh, kí sinh, sinh vật ăn sinh vật',
    ANTAGONISTIC_INTERACTIONS.slice(0, 3),
    'competition',
    'Mô tả quan hệ theo nội dung Sinh thái học – Sinh học 12; số liệu mô hình là ASSUMED.',
    'Kí sinh và sinh vật ăn sinh vật dùng hai công thức khác nhau vì kí sinh không giết vật chủ ngay.',
  ),
  B03: makeDefinition(
    'B03',
    'Phân biệt bảy kiểu quan hệ sinh thái',
    INTERACTION_ORDER,
    'amensalism',
    'Tổng hợp bảy kiểu quan hệ trong chương trình Sinh thái học; hệ số mô hình là ASSUMED.',
    'Ức chế – cảm nhiễm dùng cùng họ công thức với cạnh tranh nhưng chỉ một bên chịu bất lợi (α = 0 ở một phía).',
  ),
};

export const INTERACTION_UNITS = Object.keys(INTERACTION_SIMULATIONS);

export function describeInteractionForUnit(unitId: string): InteractionId[] {
  if (unitId === 'B01') return SUPPORT_INTERACTIONS;
  if (unitId === 'B02') return ANTAGONISTIC_INTERACTIONS.slice(0, 3);
  return INTERACTION_ORDER;
}

export function allInteractionNames(): string[] {
  return INTERACTION_ORDER.map((id) => INTERACTIONS[id].name);
}
