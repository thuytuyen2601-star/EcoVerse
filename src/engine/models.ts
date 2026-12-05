/**
 * Quy tắc mô hình (model rules) cho Module A – Ổ sinh thái.
 *
 * Mỗi định nghĩa tách bạch:
 *  - dữ liệu đầu vào (inputs + defaults)
 *  - quy tắc mô hình (hàm run, thuần tuý và tất định)
 *  - thời gian sinh thái (bước rời rạc) và thời gian hoạt ảnh (chỉ hiển thị)
 *  - nguồn dữ liệu, công thức, giả định và phạm vi áp dụng
 *
 * Toàn bộ giá trị là mô hình giảng dạy. Không có giá trị nào được coi là
 * giới hạn thực nghiệm của một loài cụ thể.
 */
import type {
  ModelParameter,
  SimulationChart,
  SimulationDefinition,
  SimulationInputs,
  SimulationMetric,
  SimulationOutput,
} from '../types';
import {
  allocateLimitedResource,
  descriptiveOverlap,
  illustrativeResponse,
  lerpProfile,
  scaleDispersion,
  usageProfile,
} from './ecology';
import illustrative from '../data/illustrative-data.json';
import { A01_MERGED, A02_LESSON, A03_LADYBIRD } from './modelsModuleA';

const num = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;
const text = (value: unknown, fallback: string): string => (typeof value === 'string' ? value : fallback);
const bool = (value: unknown, fallback: boolean): boolean => (typeof value === 'boolean' ? value : fallback);
const round1 = (value: number): number => Math.round(value * 10) / 10;

const GREEN = '#4f7f5c';
const ORANGE = '#c8703c';
const BLUE = '#4b7fa8';

const A01_RANGE = illustrative.A01.range as [number, number];
const A03_BASE: number[] = illustrative.A03.use_values;
const A04_I: number[] = illustrative.A04.species_I;
const A04_II: number[] = illustrative.A04.species_II;
const A06_I: number[] = illustrative.A06.species_I;
const A06_BEFORE: number[] = illustrative.A06.species_II_before;
const A06_AFTER: number[] = illustrative.A06.species_II_after;

export const FOOD_GROUPS = ['Rất nhỏ', 'Nhỏ', 'Trung bình', 'Lớn', 'Rất lớn'];
export const RESOURCE_GROUPS = ['A', 'B', 'C', 'D', 'E'];
export const A06_HORIZON = 12;
export const A05_HORIZON = 15;

export const A01_SPECIES: Record<string, { label: string; optimum: number; spread: number }> = {
  cool: { label: 'Loài ưa lạnh', optimum: 12, spread: 6 },
  temperate: { label: 'Loài ôn hoà', optimum: 20, spread: 10 },
  warm: { label: 'Loài ưa ấm', optimum: 28, spread: 7 },
};

const TEMP_LABELS = Array.from({ length: 9 }, (_, index) => `${A01_RANGE[0] + index * 5}`);
const HUMIDITY_LABELS = ['0', '25', '50', '65', '80', '100'];

const CALCULATED_SOURCE = 'Tính toán từ mô hình EcoVerse; tham số nền là dữ liệu giả định (ASSUMED).';
const A06_SOURCE =
  'Dữ liệu kiểm tra ASSUMED theo Hình 26.6, SGK Sinh học 12 – Kết nối tri thức với cuộc sống.';

/* ------------------------------------------------------------------ */
/* A01 – Ổ sinh thái theo một nhân tố                                  */
/* ------------------------------------------------------------------ */

export const A01_LEGACY: SimulationDefinition = {
  unitId: 'A01',
  title: 'Ổ sinh thái theo một nhân tố sinh thái',
  dataStatus: 'CALCULATED',
  source: CALCULATED_SOURCE,
  applicability:
    'Minh hoạ khái niệm giới hạn sinh thái theo một nhân tố. Không dùng để xác định giới hạn nhiệt độ thực tế của một loài cụ thể.',
  assumptions: [
    'Phản ứng theo nhân tố có dạng chuông đối xứng quanh nhiệt độ tối ưu.',
    'Các nhân tố khác được giữ không đổi (điều kiện lý tưởng hoá).',
    'Mức phù hợp 100% tại đỉnh chỉ là quy ước của mô hình giảng dạy.',
  ],
  formulas: [
    'P(T) = 100 · exp(−0,5 · ((T − T_opt) / s)²)',
    'T_opt: nhiệt độ tối ưu của loài; s: độ rộng phản ứng (°C).',
  ],
  parameters: [],
  timing: {
    ecological: { unit: 'giá trị nhân tố', step: 5, horizon: 40, label: 'Nhiệt độ (°C)' },
    animation: { frameMs: 320, description: 'Hoạt ảnh chỉ làm mượt việc vẽ lại biểu đồ, không đổi kết quả.' },
  },
  defaults: { species: 'temperate', temperature: 20 },
  run: (inputs: SimulationInputs): SimulationOutput => {
    const key = text(inputs.species, 'temperate');
    const species = A01_SPECIES[key] ?? A01_SPECIES.temperate;
    const temperature = num(inputs.temperature, 20);
    const curve = TEMP_LABELS.map((label) =>
      round1(illustrativeResponse(Number(label), species.optimum, species.spread)),
    );
    const suitability = round1(illustrativeResponse(temperature, species.optimum, species.spread));
    const band =
      suitability >= 70 ? 'Vùng thuận lợi cao' : suitability >= 35 ? 'Vùng trung bình' : 'Vùng kém thuận lợi';

    const charts: SimulationChart[] = [
      {
        id: 'a01-response',
        title: `Đường cong phản ứng theo nhiệt độ – ${species.label}`,
        xAxis: { label: 'Nhiệt độ', unit: '°C' },
        yAxis: { label: 'Mức độ phù hợp', unit: '%' },
        labels: TEMP_LABELS,
        series: [{ id: 'suitability', label: 'Mức độ phù hợp (CALCULATED)', color: GREEN, values: curve, dataStatus: 'CALCULATED' }],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: CALCULATED_SOURCE,
        note: 'Giá trị 100% tại đỉnh là quy ước của mô hình giảng dạy, không phải dữ liệu thực nghiệm.',
        formula: 'P(T) = 100 · exp(−0,5 · ((T − T_opt)/s)²)',
      },
    ];

    const metrics: SimulationMetric[] = [
      { label: 'Nhiệt độ đang xét', value: `${temperature} °C`, dataStatus: 'CALCULATED' },
      { label: 'Mức độ phù hợp', value: `${suitability}%`, note: band, dataStatus: 'CALCULATED' },
      {
        label: 'Vùng thuận lợi trong mô hình',
        value: `${species.optimum - species.spread}–${species.optimum + species.spread} °C`,
        note: `T_opt = ${species.optimum} °C, s = ${species.spread} °C`,
        dataStatus: 'CALCULATED',
      },
      { label: 'Nhân tố giữ cố định', value: 'Không đổi (chỉ nhiệt độ thay đổi)', dataStatus: 'ASSUMED' },
    ];

    const parameters: ModelParameter[] = [
      { key: 'species', label: 'Loài minh hoạ', kind: 'input', value: species.label, description: 'Chọn bộ tham số tối ưu và độ rộng phản ứng.' },
      { key: 'temperature', label: 'Nhiệt độ', unit: '°C', kind: 'input', value: `${temperature}`, description: 'Nhân tố sinh thái đang khảo sát.' },
      { key: 'optimum', label: 'Nhiệt độ tối ưu (T_opt)', unit: '°C', kind: 'fixed', value: `${species.optimum}`, description: 'Vị trí đỉnh đường cong phản ứng.' },
      { key: 'spread', label: 'Độ rộng phản ứng (s)', unit: '°C', kind: 'fixed', value: `${species.spread}`, description: 'Mức giảm phù hợp khi lệch khỏi đỉnh.' },
    ];

    return { charts, metrics, parameters };
  },
};

/* ------------------------------------------------------------------ */
/* A02 – Ổ sinh thái tổng thể, nhiều nhân tố                           */
/* ------------------------------------------------------------------ */

export const A02_LEGACY: SimulationDefinition = {
  unitId: 'A02',
  title: 'Ổ sinh thái tổng thể và nhiều nhân tố sinh thái',
  dataStatus: 'CALCULATED',
  source: CALCULATED_SOURCE,
  applicability:
    'Minh hoạ nguyên tắc nhiều nhân tố cùng tác động. Quy tắc lấy mức thấp hơn là giả định giảng dạy, không phải quy luật sinh thái phổ quát.',
  assumptions: [
    'Hai nhân tố (nhiệt độ, độ ẩm) tác động độc lập lên phản ứng riêng.',
    'Mức phù hợp tổ hợp lấy theo giá trị nhỏ hơn của hai phản ứng.',
    'Các nhân tố khác không giới hạn.',
  ],
  formulas: [
    'P_nhiệt = 100 · exp(−0,5 · ((T − 20)/10)²)',
    'P_ẩm = 100 · exp(−0,5 · ((H − 65)/35)²)',
    'P_tổ hợp = min(P_nhiệt, P_ẩm)',
  ],
  parameters: [],
  timing: {
    ecological: { unit: 'giá trị nhân tố', step: 5, horizon: 100, label: 'Nhiệt độ / độ ẩm' },
    animation: { frameMs: 320, description: 'Hoạt ảnh chỉ vẽ lại biểu đồ.' },
  },
  defaults: { temperature: 20, humidity: 65 },
  run: (inputs: SimulationInputs): SimulationOutput => {
    const temperature = num(inputs.temperature, 20);
    const humidity = num(inputs.humidity, 65);
    const tempCurve = TEMP_LABELS.map((label) => round1(illustrativeResponse(Number(label), 20, 10)));
    const humidityCurve = HUMIDITY_LABELS.map((label) => round1(illustrativeResponse(Number(label), 65, 35)));
    const tempSuit = round1(illustrativeResponse(temperature, 20, 10));
    const humiditySuit = round1(illustrativeResponse(humidity, 65, 35));
    const combined = Math.min(tempSuit, humiditySuit);
    const limiting = tempSuit <= humiditySuit ? 'Nhiệt độ' : 'Độ ẩm';

    const charts: SimulationChart[] = [
      {
        id: 'a02-temperature',
        title: 'Phản ứng theo nhiệt độ (độ ẩm giữ cố định)',
        xAxis: { label: 'Nhiệt độ', unit: '°C' },
        yAxis: { label: 'Mức độ phù hợp', unit: '%' },
        labels: TEMP_LABELS,
        series: [{ id: 'temp', label: 'Mức độ phù hợp (CALCULATED)', color: ORANGE, values: tempCurve, dataStatus: 'CALCULATED' }],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: CALCULATED_SOURCE,
        note: 'Trục tung dùng chung thang 0–100% với biểu đồ độ ẩm để so sánh trực tiếp.',
        formula: 'P(T) = 100 · exp(−0,5 · ((T − 20)/10)²)',
      },
      {
        id: 'a02-humidity',
        title: 'Phản ứng theo độ ẩm (nhiệt độ giữ cố định)',
        xAxis: { label: 'Độ ẩm', unit: '%' },
        yAxis: { label: 'Mức độ phù hợp', unit: '%' },
        labels: HUMIDITY_LABELS,
        series: [{ id: 'humidity', label: 'Mức độ phù hợp (CALCULATED)', color: BLUE, values: humidityCurve, dataStatus: 'CALCULATED' }],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: CALCULATED_SOURCE,
        note: 'Cùng thang đo 0–100% với biểu đồ nhiệt độ.',
        formula: 'P(H) = 100 · exp(−0,5 · ((H − 65)/35)²)',
      },
    ];

    const metrics: SimulationMetric[] = [
      { label: 'Nhiệt độ', value: `${temperature} °C`, note: `${tempSuit}% phù hợp`, dataStatus: 'CALCULATED' },
      { label: 'Độ ẩm', value: `${humidity}%`, note: `${humiditySuit}% phù hợp`, dataStatus: 'CALCULATED' },
      { label: 'Mức phù hợp tổ hợp', value: `${round1(combined)}%`, note: 'Lấy mức thấp hơn của hai nhân tố', dataStatus: 'CALCULATED' },
      { label: 'Nhân tố đang giới hạn', value: limiting, note: 'Nhân tố có mức phù hợp thấp hơn', dataStatus: 'CALCULATED' },
    ];

    const parameters: ModelParameter[] = [
      { key: 'temperature', label: 'Nhiệt độ', unit: '°C', kind: 'input', value: `${temperature}`, description: 'Nhân tố thứ nhất.' },
      { key: 'humidity', label: 'Độ ẩm', unit: '%', kind: 'input', value: `${humidity}`, description: 'Nhân tố thứ hai.' },
      { key: 'tempOptimum', label: 'Nhiệt độ tối ưu', unit: '°C', kind: 'fixed', value: '20', description: 'Đỉnh phản ứng nhiệt độ.' },
      { key: 'humidityOptimum', label: 'Độ ẩm tối ưu', unit: '%', kind: 'fixed', value: '65', description: 'Đỉnh phản ứng độ ẩm.' },
      { key: 'rule', label: 'Quy tắc tổ hợp', kind: 'fixed', value: 'min(P_nhiệt, P_ẩm)', description: 'Nhân tố bất lợi nhất quyết định mức phù hợp tổ hợp.' },
    ];

    return { charts, metrics, parameters };
  },
};

/* ------------------------------------------------------------------ */
/* A03 – Đường cong sử dụng nguồn sống                                 */
/* ------------------------------------------------------------------ */

export const A03_LEGACY: SimulationDefinition = {
  unitId: 'A03',
  title: 'Đường cong sử dụng nguồn sống',
  dataStatus: 'CALCULATED',
  source: 'Tính toán từ bộ số liệu giả định A03 (ASSUMED).',
  applicability:
    'Minh hoạ cách đọc phổ sử dụng nguồn sống và ảnh hưởng của độ tập trung. Không phải dữ liệu thực địa.',
  assumptions: [
    'Bộ giá trị nền là dữ liệu giả định dùng cho dạy học.',
    'Độ tập trung biến đổi quanh giá trị trung bình của phổ, không đổi giá trị trung bình.',
    'Mức sử dụng được giới hạn trong khoảng 0–100%.',
  ],
  formulas: [
    'u_i(κ) = mean + (u_i − mean) · κ, sau đó chuẩn hoá lại tổng',
    'κ < 1: phổ rộng; κ > 1: phổ hẹp (tập trung)',
  ],
  parameters: [],
  timing: {
    ecological: { unit: 'nhóm nguồn sống', step: 1, horizon: 4, label: 'Nhóm nguồn sống A–E' },
    animation: { frameMs: 280, description: 'Hoạt ảnh chỉ vẽ lại biểu đồ.' },
  },
  defaults: { concentration: 1 },
  run: (inputs: SimulationInputs): SimulationOutput => {
    const concentration = num(inputs.concentration, 1);
    const scaled = scaleDispersion(A03_BASE, concentration);
    const total = scaled.reduce((sum, value) => sum + value, 0) || 1;
    const usage = scaled.map((value) => round1((value / total) * 100));
    const peakIndex = usage.indexOf(Math.max(...usage));
    const lowIndex = usage.indexOf(Math.min(...usage));
    const average = round1(usage.reduce((sum, value) => sum + value, 0) / Math.max(1, usage.length));

    const charts: SimulationChart[] = [
      {
        id: 'a03-use-curve',
        title: 'Mức độ sử dụng các nhóm nguồn sống',
        xAxis: { label: 'Nhóm nguồn sống', unit: 'A–E' },
        yAxis: { label: 'Mức độ sử dụng', unit: '%' },
        labels: RESOURCE_GROUPS,
        series: [{ id: 'usage', label: 'Mức độ sử dụng (CALCULATED)', color: GREEN, values: usage, dataStatus: 'CALCULATED' }],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: 'Bộ số liệu giả định A03 (ASSUMED) → tính toán (CALCULATED).',
        note: 'Tổng mức sử dụng được chuẩn hoá; độ tập trung cao làm phổ hẹp lại.',
        formula: 'u_i(κ) = mean + (u_i − mean) · κ',
      },
    ];

    const metrics: SimulationMetric[] = [
      { label: 'Nhóm sử dụng nhiều nhất', value: `Nhóm ${RESOURCE_GROUPS[peakIndex]}`, note: `${usage[peakIndex]}%`, dataStatus: 'CALCULATED' },
      { label: 'Nhóm sử dụng ít nhất', value: `Nhóm ${RESOURCE_GROUPS[lowIndex]}`, note: `${usage[lowIndex]}%`, dataStatus: 'CALCULATED' },
      { label: 'Mức sử dụng trung bình', value: `${average}%`, dataStatus: 'CALCULATED' },
      {
        label: 'Độ tập trung',
        value: concentration > 1.2 ? 'Cao (phổ hẹp)' : concentration < 0.8 ? 'Thấp (phổ rộng)' : 'Trung bình',
        note: `κ = ${round1(concentration)}`,
        dataStatus: 'CALCULATED',
      },
    ];

    const parameters: ModelParameter[] = [
      { key: 'concentration', label: 'Độ tập trung sử dụng (κ)', kind: 'input', value: `${round1(concentration)}`, description: 'κ > 1 làm phổ hẹp lại quanh nhóm trung tâm.' },
      { key: 'base', label: 'Phổ sử dụng nền', kind: 'fixed', value: A03_BASE.join(', '), description: 'Dữ liệu giả định (ASSUMED) cho 5 nhóm nguồn sống.' },
    ];

    return { charts, metrics, parameters };
  },
};

/* ------------------------------------------------------------------ */
/* A04 – Chồng lấp ổ sinh thái                                         */
/* ------------------------------------------------------------------ */

const A04: SimulationDefinition = {
  unitId: 'A04',
  title: 'Sự chồng lấp ổ sinh thái',
  dataStatus: 'CALCULATED',
  source: 'Tính toán từ bộ số liệu giả định A04 (ASSUMED).',
  applicability:
    'Đo mức sử dụng chung nguồn sống. Chỉ số này không chứng minh cạnh tranh và không có ngưỡng kết luận loại trừ.',
  assumptions: [
    'Hai phổ sử dụng được đo trên cùng thang nhóm nguồn sống.',
    'Độ rộng ổ thay đổi quanh giá trị trung bình của phổ.',
    'Chưa xét yếu tố nguồn sống có bị giới hạn hay không.',
  ],
  formulas: [
    'p_i = u_i / Σu ; q_i = v_i / Σv',
    'O = Σ min(p_i, q_i)  (0 ≤ O ≤ 1)',
    'Kết luận cạnh tranh chỉ được xét khi có đủ ba điều kiện bằng chứng.',
  ],
  parameters: [],
  timing: {
    ecological: { unit: 'nhóm nguồn sống', step: 1, horizon: 4, label: 'Nhóm nguồn sống A–E' },
    animation: { frameMs: 280, description: 'Hoạt ảnh chỉ vẽ lại biểu đồ.' },
  },
  defaults: { breadthI: 1, breadthII: 1.3 },
  run: (inputs: SimulationInputs): SimulationOutput => {
    const breadthI = num(inputs.breadthI, 1);
    const breadthII = num(inputs.breadthII, 1.3);
    // Độ rộng ổ lớn hơn ⇒ phổ trải rộng hơn, nên truyền nghịch đảo hệ số tập trung.
    const profileI = scaleDispersion(A04_I, 1 / Math.max(0.2, breadthI)).map(round1);
    const profileII = scaleDispersion(A04_II, 1 / Math.max(0.2, breadthII)).map(round1);
    const overlap = round1(descriptiveOverlap(profileI, profileII) * 100) / 100;
    const shared = profileI.filter((value, index) => value > 0 && profileII[index] > 0).length;

    const charts: SimulationChart[] = [
      {
        id: 'a04-overlap',
        title: 'Phổ sử dụng nguồn sống của hai loài',
        xAxis: { label: 'Nhóm nguồn sống', unit: 'A–E' },
        yAxis: { label: 'Mức độ sử dụng', unit: '%' },
        labels: RESOURCE_GROUPS,
        series: [
          { id: 'species-i', label: 'Loài I (CALCULATED)', color: GREEN, values: profileI, dataStatus: 'CALCULATED' },
          { id: 'species-ii', label: 'Loài II (CALCULATED)', color: ORANGE, values: profileII, dataStatus: 'CALCULATED' },
        ],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: 'Bộ số liệu giả định A04 (ASSUMED) → tính toán (CALCULATED).',
        note: 'Chồng lấp cao chỉ là dấu hiệu tiềm năng sử dụng chung nguồn sống.',
        formula: 'O = Σ min(u_i/Σu, v_i/Σv)',
      },
    ];

    const metrics: SimulationMetric[] = [
      { label: 'Mức chồng lấp (0–1)', value: overlap.toFixed(2), note: 'Chỉ số mô tả, không phải ngưỡng cạnh tranh', dataStatus: 'CALCULATED' },
      { label: 'Số nhóm dùng chung', value: `${shared}/${RESOURCE_GROUPS.length}`, dataStatus: 'CALCULATED' },
      { label: 'Độ rộng ổ loài I', value: `${round1(breadthI)}×`, dataStatus: 'CALCULATED' },
      { label: 'Độ rộng ổ loài II', value: `${round1(breadthII)}×`, dataStatus: 'CALCULATED' },
    ];

    const parameters: ModelParameter[] = [
      { key: 'breadthI', label: 'Độ rộng ổ loài I', kind: 'input', value: `${round1(breadthI)}`, description: 'Hệ số mở rộng/thu hẹp quanh giá trị trung bình.' },
      { key: 'breadthII', label: 'Độ rộng ổ loài II', kind: 'input', value: `${round1(breadthII)}`, description: 'Hệ số mở rộng/thu hẹp quanh giá trị trung bình.' },
      { key: 'overlapIndex', label: 'Chỉ số chồng lấp', kind: 'derived', value: overlap.toFixed(2), description: 'Σ min(p_i, q_i) trên hai phổ đã chuẩn hoá.' },
    ];

    return { charts, metrics, parameters };
  },
};

/* ------------------------------------------------------------------ */
/* A05 – Cạnh tranh khi nguồn sống giới hạn                            */
/* ------------------------------------------------------------------ */

interface A05Dynamics {
  populationsI: number[];
  populationsII: number[];
  satisfiedI: number[];
  satisfiedII: number[];
}

function a05Dynamics(supply: number, populationI: number, populationII: number): A05Dynamics {
  const populationsI: number[] = [];
  const populationsII: number[] = [];
  const satisfiedI: number[] = [];
  const satisfiedII: number[] = [];
  let a = Math.max(0, populationI);
  let b = Math.max(0, populationII);
  const growthRate = 0.35;

  for (let generation = 0; generation <= A05_HORIZON; generation += 1) {
    const [allocA, allocB] = allocateLimitedResource(supply, [
      { speciesId: 'I', demand: a },
      { speciesId: 'II', demand: b },
    ]);
    populationsI.push(round1(a));
    populationsII.push(round1(b));
    satisfiedI.push(round1(a > 0 ? Math.min(100, (allocA.allocated / a) * 100) : 100));
    satisfiedII.push(round1(b > 0 ? Math.min(100, (allocB.allocated / b) * 100) : 100));
    if (generation === A05_HORIZON) break;
    const next = (population: number, allocated: number) => {
      const share = population > 0 ? Math.min(1, allocated / population) : 0;
      return Math.max(0, population * (1 + growthRate * (share - 0.45)));
    };
    a = next(a, allocA.allocated);
    b = next(b, allocB.allocated);
  }

  return { populationsI, populationsII, satisfiedI, satisfiedII };
}

const A05: SimulationDefinition = {
  unitId: 'A05',
  title: 'Cạnh tranh khi nguồn sống có giới hạn',
  dataStatus: 'CALCULATED',
  source: 'Mô hình động học giảng dạy của EcoVerse (CALCULATED).',
  applicability:
    'Minh hoạ nguyên tắc nguồn sống giới hạn và hệ quả lên hai quần thể. Không dùng để dự đoán loài nào bị loại trừ ngoài tự nhiên.',
  assumptions: [
    'Mỗi cá thể cần một đơn vị nguồn sống như nhau.',
    'Nguồn sống được phân bổ theo tỉ lệ nhu cầu của hai loài.',
    'Tăng trưởng theo thế hệ rời rạc, hệ số tăng trưởng 0,35; không xét nhập cư, dịch bệnh, biến động môi trường.',
    'Quy tắc phân bổ là giả định của mô hình, không phải cơ chế cạnh tranh duy nhất trong tự nhiên.',
  ],
  formulas: [
    'Nhu cầu_i(t) = N_i(t) · 1',
    'Phân bổ_i(t) = Nhu cầu_i(t) · min(1, S / Σ Nhu cầu(t))',
    'N_i(t+1) = N_i(t) · (1 + 0,35 · (min(1, Phân bổ_i/Nhu cầu_i) − 0,45))',
  ],
  parameters: [],
  timing: {
    ecological: { unit: 'thế hệ', step: 1, horizon: A05_HORIZON, label: 'Thời gian sinh thái (thế hệ)' },
    animation: { frameMs: 700, description: 'Hoạt ảnh chỉ vẽ lại biểu đồ; mỗi bước sinh thái do người học chủ động chạy.' },
  },
  defaults: { supply: 150, populationI: 100, populationII: 90 },
  run: (inputs: SimulationInputs, ecologicalTime: number): SimulationOutput => {
    const supply = Math.max(0, num(inputs.supply, 150));
    const populationI = Math.max(0, num(inputs.populationI, 100));
    const populationII = Math.max(0, num(inputs.populationII, 90));
    const generation = Math.max(0, Math.min(A05_HORIZON, Math.round(ecologicalTime)));
    const dynamics = a05Dynamics(supply, populationI, populationII);
    const demandTotal = populationI + populationII;
    const shortage = Math.max(0, demandTotal - supply);
    const labels = Array.from({ length: A05_HORIZON + 1 }, (_, index) => `${index}`);

    const charts: SimulationChart[] = [
      {
        id: 'a05-populations',
        title: 'Kích thước hai quần thể theo thế hệ',
        xAxis: { label: 'Thế hệ', unit: 'thế hệ' },
        yAxis: { label: 'Kích thước quần thể', unit: 'đơn vị tương đối' },
        labels,
        series: [
          { id: 'population-i', label: 'Quần thể loài I (CALCULATED)', color: GREEN, values: dynamics.populationsI, dataStatus: 'CALCULATED' },
          { id: 'population-ii', label: 'Quần thể loài II (CALCULATED)', color: ORANGE, values: dynamics.populationsII, dataStatus: 'CALCULATED' },
        ],
        dataStatus: 'CALCULATED',
        source: 'Mô hình động học EcoVerse (CALCULATED) với quy tắc phân bổ theo tỉ lệ nhu cầu.',
        note: 'Kết quả phụ thuộc quy tắc phân bổ của mô hình; không phải dự đoán loài bị loại trừ.',
        formula: 'N_i(t+1) = N_i(t) · (1 + 0,35 · (share_i − 0,45))',
      },
      {
        id: 'a05-satisfied',
        title: 'Tỉ lệ nhu cầu được đáp ứng theo thế hệ',
        xAxis: { label: 'Thế hệ', unit: 'thế hệ' },
        yAxis: { label: 'Nhu cầu được đáp ứng', unit: '%' },
        labels,
        series: [
          { id: 'satisfied-i', label: 'Loài I (CALCULATED)', color: GREEN, values: dynamics.satisfiedI, dataStatus: 'CALCULATED' },
          { id: 'satisfied-ii', label: 'Loài II (CALCULATED)', color: ORANGE, values: dynamics.satisfiedII, dataStatus: 'CALCULATED' },
        ],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: 'Tính từ phân bổ nguồn sống của mô hình (CALCULATED).',
        note: 'Khi tổng nhu cầu vượt nguồn sống, cả hai loài nhận ít hơn nhu cầu theo cùng tỉ lệ trong mô hình.',
      },
    ];

    const metrics: SimulationMetric[] = [
      { label: 'Nguồn sống có sẵn', value: `${supply}`, dataStatus: 'ASSUMED' },
      { label: 'Tổng nhu cầu ban đầu', value: `${demandTotal}`, note: shortage > 0 ? `Thiếu hụt ${round1(shortage)} đơn vị` : 'Chưa vượt nguồn sống', dataStatus: 'CALCULATED' },
      { label: 'Thế hệ đang xem', value: `Thế hệ ${generation}`, note: `${generation}/${A05_HORIZON}`, dataStatus: 'CALCULATED' },
      { label: 'Quần thể loài I', value: `${dynamics.populationsI[generation]}`, note: `${dynamics.satisfiedI[generation]}% nhu cầu được đáp ứng`, dataStatus: 'CALCULATED' },
      { label: 'Quần thể loài II', value: `${dynamics.populationsII[generation]}`, note: `${dynamics.satisfiedII[generation]}% nhu cầu được đáp ứng`, dataStatus: 'CALCULATED' },
    ];

    const parameters: ModelParameter[] = [
      { key: 'supply', label: 'Nguồn sống có sẵn (S)', kind: 'input', value: `${supply}`, description: 'Tổng nguồn sống phân bổ cho hai loài mỗi thế hệ.' },
      { key: 'populationI', label: 'Kích thước ban đầu loài I', kind: 'input', value: `${populationI}`, description: 'Số cá thể tương đối ở thế hệ 0.' },
      { key: 'populationII', label: 'Kích thước ban đầu loài II', kind: 'input', value: `${populationII}`, description: 'Số cá thể tương đối ở thế hệ 0.' },
      { key: 'needPerIndividual', label: 'Nhu cầu mỗi cá thể', kind: 'fixed', value: '1', description: 'Giả định hai loài có nhu cầu như nhau.' },
      { key: 'growthRate', label: 'Hệ số tăng trưởng', kind: 'fixed', value: '0,35', description: 'Mức phản hồi của quần thể theo tỉ lệ nhu cầu được đáp ứng.' },
      { key: 'allocationRule', label: 'Quy tắc phân bổ', kind: 'fixed', value: 'Theo tỉ lệ nhu cầu', description: 'Giả định của mô hình, không phải cơ chế duy nhất trong tự nhiên.' },
    ];

    return { charts, metrics, parameters };
  },
};

/* ------------------------------------------------------------------ */
/* A06 – Phân hoá ổ sinh thái (Hình 26.6)                              */
/* ------------------------------------------------------------------ */

const A06: SimulationDefinition = {
  unitId: 'A06',
  title: 'Phân hoá ổ sinh thái qua biểu đồ trước – sau',
  dataStatus: 'ASSUMED',
  source: A06_SOURCE,
  applicability:
    'Luyện đọc và so sánh hai biểu đồ cùng thang đo theo dữ liệu kiểm tra của SGK. Không dùng để suy ra tốc độ tiến hoá hay mức chồng lấp thực tế.',
  assumptions: [
    'Dữ liệu kiểm tra (ASSUMED): 5 nhóm kích thước thức ăn, thang 0–50%.',
    'Loài I giữ nguyên phổ sử dụng trong suốt quá trình.',
    'Phổ của loài II chuyển từ trạng thái trước sang trạng thái sau theo các bước thế hệ.',
  ],
  formulas: [
    'u_II(g) = u_trước + (u_sau − u_trước) · g / 12',
    'O(g) = Σ min(p_I, p_II(g)) với p là phổ đã chuẩn hoá',
  ],
  parameters: [],
  timing: {
    ecological: { unit: 'thế hệ', step: 1, horizon: A06_HORIZON, label: 'Thời gian sinh thái (thế hệ)' },
    animation: { frameMs: 700, description: 'Hoạt ảnh chỉ vẽ lại biểu đồ; thế hệ do người học chủ động chạy.' },
  },
  defaults: {},
  run: (_inputs: SimulationInputs, ecologicalTime: number): SimulationOutput => {
    const generation = Math.max(0, Math.min(A06_HORIZON, Math.round(ecologicalTime)));
    const ratio = generation / A06_HORIZON;
    const after = lerpProfile(A06_BEFORE, A06_AFTER, ratio).map(round1);
    const overlapBefore = round1(descriptiveOverlap(A06_I, A06_BEFORE) * 100) / 100;
    const overlapNow = round1(descriptiveOverlap(A06_I, after) * 100) / 100;
    const dominantBefore = FOOD_GROUPS[A06_BEFORE.indexOf(Math.max(...A06_BEFORE))];
    const dominantAfter = FOOD_GROUPS[after.indexOf(Math.max(...after))];
    const changeNature =
      generation === 0
        ? 'Thay đổi hành vi tức thời (0 thế hệ)'
        : generation >= A06_HORIZON
          ? 'Đã phân hoá ổ sinh thái qua nhiều thế hệ'
          : 'Đang phân hoá dần qua các thế hệ';

    const sharedChart = {
      xAxis: { label: 'Nhóm kích thước thức ăn', unit: 'nhóm' },
      yAxis: { label: 'Mức độ sử dụng thức ăn', unit: '%' },
      labels: FOOD_GROUPS,
      yMax: 50,
      dataStatus: 'ASSUMED' as const,
      source: A06_SOURCE,
    };

    const charts: SimulationChart[] = [
      {
        ...sharedChart,
        id: 'a06-before',
        title: 'Trước khi thay đổi cách sử dụng thức ăn',
        series: [
          { id: 'i-before', label: 'Loài I (ASSUMED)', color: GREEN, values: A06_I, dataStatus: 'ASSUMED' },
          { id: 'ii-before', label: 'Loài II trước (ASSUMED)', color: ORANGE, values: A06_BEFORE, dataStatus: 'ASSUMED' },
        ],
        note: 'Cùng nhóm kích thước, cùng thang đo 0–50% và cùng chú giải với biểu đồ bên cạnh.',
      },
      {
        ...sharedChart,
        id: 'a06-after',
        title: `Sau khi thay đổi – thế hệ ${generation}`,
        series: [
          { id: 'i-after', label: 'Loài I (ASSUMED)', color: GREEN, values: A06_I, dataStatus: 'ASSUMED' },
          { id: 'ii-after', label: 'Loài II sau (ASSUMED)', color: ORANGE, values: after, dataStatus: 'ASSUMED' },
        ],
        note:
          generation === A06_HORIZON
            ? 'Ở thế hệ 12, phổ của loài II trùng với dữ liệu kiểm tra “sau thay đổi”.'
            : 'Giá trị trung gian được nội suy từ dữ liệu kiểm tra trước và sau.',
        formula: 'u_II(g) = u_trước + (u_sau − u_trước) · g/12',
      },
    ];

    const metrics: SimulationMetric[] = [
      { label: 'Mức chồng lấp trước thay đổi', value: overlapBefore.toFixed(2), dataStatus: 'CALCULATED' },
      { label: `Mức chồng lấp ở thế hệ ${generation}`, value: overlapNow.toFixed(2), dataStatus: 'CALCULATED' },
      { label: 'Chênh lệch chồng lấp', value: (overlapBefore - overlapNow).toFixed(2), note: 'Giá trị dương: chồng lấp giảm', dataStatus: 'CALCULATED' },
      { label: 'Nhóm loài II tập trung (trước)', value: dominantBefore, dataStatus: 'ASSUMED' },
      { label: 'Nhóm loài II tập trung (hiện tại)', value: dominantAfter, dataStatus: 'CALCULATED' },
      { label: 'Tính chất thay đổi', value: changeNature, note: 'Chưa đủ căn cứ để kết luận tiến hoá di truyền', dataStatus: 'UNVERIFIED' },
    ];

    const parameters: ModelParameter[] = [
      { key: 'generation', label: 'Thế hệ đang xem (g)', kind: 'input', value: `${generation}`, description: 'Bước thời gian sinh thái 0–12.' },
      { key: 'speciesI', label: 'Phổ loài I', kind: 'fixed', value: A06_I.join(', '), description: 'Dữ liệu kiểm tra ASSUMED, không đổi.' },
      { key: 'speciesIIBefore', label: 'Phổ loài II trước', kind: 'fixed', value: A06_BEFORE.join(', '), description: 'Dữ liệu kiểm tra ASSUMED.' },
      { key: 'speciesIIAfter', label: 'Phổ loài II sau', kind: 'fixed', value: A06_AFTER.join(', '), description: 'Dữ liệu kiểm tra ASSUMED.' },
      { key: 'interpolation', label: 'Quy tắc nội suy', kind: 'fixed', value: 'Tuyến tính theo thế hệ', description: 'Chỉ dùng để hiển thị quá trình, không khẳng định cơ chế di truyền.' },
    ];

    return { charts, metrics, parameters };
  },
};

/* ------------------------------------------------------------------ */
/* A07 – Tổng hợp và hệ thống hoá                                      */
/* ------------------------------------------------------------------ */

const A07: SimulationDefinition = {
  unitId: 'A07',
  title: 'Tổng hợp và hệ thống hoá kiến thức về ổ sinh thái',
  dataStatus: 'CALCULATED',
  source: 'Tính toán từ hai phổ sử dụng giả định (ASSUMED) của mô hình giảng dạy.',
  applicability:
    'Luyện lập luận tổng hợp: phân biệt chồng lấp ổ sinh thái với cạnh tranh và với phân hoá ổ sinh thái.',
  assumptions: [
    'Hai loài chim cùng kiếm ăn trên một cây; phổ sử dụng được mô hình hoá theo 5 nhóm thức ăn.',
    'Cách khai thác “phân tách” làm hai đỉnh phổ lệch nhau trên trục nguồn sống.',
    'Độ khan hiếm thức ăn là tình huống giả định do người học bật/tắt.',
  ],
  formulas: [
    'u_cùng = [phổ hai loài trùng đỉnh]',
    'u_phân_tách = [hai đỉnh lệch nhau trên trục nguồn sống]',
    'Kết luận cạnh tranh = chồng lấp > 0 AND nguồn sống giới hạn AND có bằng chứng tác động bất lợi',
  ],
  parameters: [],
  timing: {
    ecological: { unit: 'nhóm nguồn sống', step: 1, horizon: 4, label: 'Nhóm nguồn sống' },
    animation: { frameMs: 280, description: 'Hoạt ảnh chỉ vẽ lại biểu đồ.' },
  },
  defaults: { forage: 'split', scarcity: true },
  run: (inputs: SimulationInputs): SimulationOutput => {
    const forage = text(inputs.forage, 'split');
    const scarcity = bool(inputs.scarcity, true);
    const same = usageProfile(5, 2, 1.1).map(round1);
    const splitI = usageProfile(5, 0.6, 0.9).map(round1);
    const splitII = usageProfile(5, 3.4, 0.9).map(round1);
    const profileI = forage === 'same' ? same : splitI;
    const profileII = forage === 'same' ? same : splitII;
    const overlap = round1(descriptiveOverlap(profileI, profileII) * 100) / 100;
    const labels = ['Rất nhỏ', 'Nhỏ', 'Trung bình', 'Lớn', 'Rất lớn'];

    const verdict =
      forage === 'same' && scarcity
        ? 'Có tiềm năng cạnh tranh – cần bằng chứng tác động bất lợi'
        : forage === 'same'
          ? 'Nguồn thức ăn dồi dào: chưa đủ căn cứ kết luận cạnh tranh'
          : 'Chồng lấp thấp: gợi ý phân hoá ổ sinh thái, cần kiểm chứng thêm';

    const charts: SimulationChart[] = [
      {
        id: 'a07-foraging',
        title: `Phổ sử dụng thức ăn – ${forage === 'same' ? 'cùng vị trí kiếm ăn' : 'phân tách vị trí kiếm ăn'}`,
        xAxis: { label: 'Nhóm thức ăn', unit: 'nhóm' },
        yAxis: { label: 'Mức độ sử dụng', unit: '%' },
        labels,
        series: [
          { id: 'bird-i', label: 'Loài chim I (CALCULATED)', color: GREEN, values: profileI, dataStatus: 'CALCULATED' },
          { id: 'bird-ii', label: 'Loài chim II (CALCULATED)', color: ORANGE, values: profileII, dataStatus: 'CALCULATED' },
        ],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: 'Mô hình phổ sử dụng giả định (ASSUMED → CALCULATED).',
        note: 'Chồng lấp thấp không tự động chứng minh phân hoá ổ sinh thái; cần dữ liệu thực địa.',
        formula: 'O = Σ min(p_i, q_i)',
      },
    ];

    const metrics: SimulationMetric[] = [
      { label: 'Vị trí kiếm ăn', value: forage === 'same' ? 'Trùng nhau' : 'Phân tách', dataStatus: 'ASSUMED' },
      { label: 'Nguồn thức ăn', value: scarcity ? 'Khan hiếm' : 'Dồi dào', dataStatus: 'ASSUMED' },
      { label: 'Mức chồng lấp (0–1)', value: overlap.toFixed(2), dataStatus: 'CALCULATED' },
      { label: 'Kết luận được phép', value: verdict, dataStatus: 'CALCULATED' },
    ];

    const parameters: ModelParameter[] = [
      { key: 'forage', label: 'Cách khai thác', kind: 'input', value: forage === 'same' ? 'Cùng vị trí' : 'Phân tách vị trí', description: 'Xác định hai phổ sử dụng có trùng đỉnh hay không.' },
      { key: 'scarcity', label: 'Nguồn thức ăn khan hiếm', kind: 'input', value: scarcity ? 'Có' : 'Không', description: 'Điều kiện cần để xem xét kết luận cạnh tranh.' },
      { key: 'verdictRule', label: 'Quy tắc kết luận', kind: 'fixed', value: 'Chồng lấp + nguồn sống giới hạn + tác động bất lợi', description: 'Không dùng ngưỡng chồng lấp tuỳ ý để kết luận loại trừ.' },
    ];

    return { charts, metrics, parameters };
  },
};

export const SIMULATIONS: Record<string, SimulationDefinition> = {
  // Module A sau khi gộp còn ba bài học thống nhất.
  A01: A01_MERGED,
  A02: A02_LESSON,
  A03: A03_LADYBIRD,
  // Các định nghĩa cũ được giữ lại để đọc được lịch sử phiên bản và dữ liệu
  // đã lưu của A04–A07; chúng không còn xuất hiện trên thanh điều hướng.
  A04,
  A05,
  A06,
  A07,
  A01_LEGACY,
  A02_LEGACY,
  A03_LEGACY,
};
