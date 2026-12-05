/**
 * Quy tắc mô hình cho Module A sau khi gộp thành 3 bài: A01, A02, A03.
 *
 * Nguyên tắc khoa học:
 *  - Chồng lấp ổ sinh thái chỉ là dữ liệu mô tả, KHÔNG tự động là cạnh tranh.
 *  - Cạnh tranh chỉ được kết luận khi nguồn sống bị giới hạn và gây bất lợi
 *    cho khả năng khai thác của ít nhất một loài.
 *  - Cạnh tranh loại trừ và phân li ổ sinh thái là hai hệ quả khác nhau.
 *  - Thay đổi hành vi trong mô phỏng không phải biến đổi di truyền qua các thế hệ.
 *
 * Mọi tham số là mô hình giảng dạy (ASSUMED) trừ khi ghi rõ TEXTBOOK.
 */
import type {
  ModelParameter,
  SimulationChart,
  SimulationDefinition,
  SimulationInputs,
  SimulationMetric,
  SimulationOutput,
} from '../types';
import { descriptiveOverlap, illustrativeResponse } from './ecology';

const num = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;
const text = (value: unknown, fallback: string): string =>
  typeof value === 'string' ? value : fallback;
const round1 = (value: number): number => Math.round(value * 10) / 10;
const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

const GREEN = '#4f7f5c';
const ORANGE = '#c8703c';
const BLUE = '#4b7fa8';
const PURPLE = '#7a5ea8';

const TEMP_LABELS = Array.from({ length: 9 }, (_, index) => String(index * 5));
const HUMIDITY_LABELS = ['0', '25', '50', '65', '80', '100'];

export const FOOD_GROUPS_A02 = ['Rất nhỏ', 'Nhỏ', 'Trung bình', 'Lớn', 'Rất lớn'];

/** Dữ liệu kiểm tra ASSUMED đúng theo Hình 26.6 SGK Sinh học 12 – Kết nối tri thức. */
export const A02_SPECIES_I = [10, 25, 45, 15, 5];
export const A02_SPECIES_II_BEFORE = [12, 24, 42, 18, 4];
export const A02_SPECIES_II_AFTER = [35, 30, 20, 10, 5];

const A02_SOURCE =
  'Dữ liệu kiểm tra ASSUMED theo Hình 26.6, SGK Sinh học 12 – Kết nối tri thức với cuộc sống.';
const CALCULATED_SOURCE = 'Tính toán từ quy tắc mô hình EcoVerse; tham số nền là dữ liệu giả định (ASSUMED).';

export const A01_SPECIES_OPTIONS: Record<string, { label: string; optimum: number; spread: number }> = {
  cool: { label: 'Loài ưa lạnh', optimum: 12, spread: 6 },
  temperate: { label: 'Loài ôn hoà', optimum: 20, spread: 10 },
  warm: { label: 'Loài ưa ấm', optimum: 28, spread: 7 },
};

const HUMIDITY_OPTIMUM = 65;
const HUMIDITY_SPREAD = 18;

/* ------------------------------------------------------------------ */
/* A01 – Khám phá ổ sinh thái (một nhân tố + ổ sinh thái chung)        */
/* ------------------------------------------------------------------ */

export const A01_MERGED: SimulationDefinition = {
  unitId: 'A01',
  title: 'Khám phá ổ sinh thái theo một nhân tố và ổ sinh thái chung',
  dataStatus: 'CALCULATED',
  source: CALCULATED_SOURCE,
  applicability:
    'Minh hoạ giới hạn sinh thái theo một nhân tố và cách nhiều nhân tố cùng tạo nên ổ sinh thái chung. Không dùng để xác định giới hạn thực tế của một loài cụ thể.',
  assumptions: [
    'Phản ứng theo mỗi nhân tố có dạng chuông đối xứng quanh giá trị tối ưu.',
    'Khi xét nhiều nhân tố, mức phù hợp chung lấy theo nhân tố bất lợi nhất (quy tắc min).',
    'Các nhân tố khác ngoài hai nhân tố đang khảo sát được giữ không đổi.',
  ],
  formulas: [
    'P(T) = 100 · exp(−0,5 · ((T − T_opt) / s)²)',
    'P_chung = min(P_nhiệt, P_ẩm)',
    'Độ rộng ổ sinh thái = số khoảng giá trị có P_chung ≥ 70%',
  ],
  parameters: [],
  timing: {
    ecological: { unit: 'giá trị nhân tố', step: 5, horizon: 40, label: 'Nhiệt độ (°C)' },
    animation: { frameMs: 320, description: 'Hoạt ảnh chỉ vẽ lại biểu đồ, không đổi kết quả.' },
  },
  defaults: { species: 'temperate', temperature: 20, humidity: 65, factor: 'temperature' },
  run: (inputs: SimulationInputs): SimulationOutput => {
    const key = text(inputs.species, 'temperate');
    const species = A01_SPECIES_OPTIONS[key] ?? A01_SPECIES_OPTIONS.temperate;
    const temperature = num(inputs.temperature, 20);
    const humidity = num(inputs.humidity, HUMIDITY_OPTIMUM);

    const tempCurve = TEMP_LABELS.map((label) =>
      round1(illustrativeResponse(Number(label), species.optimum, species.spread)),
    );
    const humidityCurve = HUMIDITY_LABELS.map((label) =>
      round1(illustrativeResponse(Number(label), HUMIDITY_OPTIMUM, HUMIDITY_SPREAD)),
    );
    const tempSuit = round1(illustrativeResponse(temperature, species.optimum, species.spread));
    const humiditySuit = round1(
      illustrativeResponse(humidity, HUMIDITY_OPTIMUM, HUMIDITY_SPREAD),
    );
    const combined = round1(Math.min(tempSuit, humiditySuit));
    const limiting = tempSuit <= humiditySuit ? 'Nhiệt độ' : 'Độ ẩm';
    const combinedCurve = tempCurve.map((value) => round1(Math.min(value, humiditySuit)));
    const nicheWidth = combinedCurve.filter((value) => value >= 70).length * 5;

    const charts: SimulationChart[] = [
      {
        id: 'a01-response',
        title: `Ổ sinh thái theo một nhân tố – ${species.label}`,
        xAxis: { label: 'Nhiệt độ', unit: '°C' },
        yAxis: { label: 'Mức độ phù hợp', unit: '%' },
        labels: TEMP_LABELS,
        series: [
          {
            id: 'suitability',
            label: 'Mức độ phù hợp (CALCULATED)',
            color: GREEN,
            values: tempCurve,
            dataStatus: 'CALCULATED',
          },
        ],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: CALCULATED_SOURCE,
        note: 'Khoảng giá trị có mức phù hợp cao chính là vùng thuận lợi của nhân tố đang khảo sát.',
        formula: 'P(T) = 100 · exp(−0,5 · ((T − T_opt)/s)²)',
      },
      {
        id: 'a01-humidity',
        title: 'Phản ứng theo độ ẩm',
        xAxis: { label: 'Độ ẩm', unit: '%' },
        yAxis: { label: 'Mức độ phù hợp', unit: '%' },
        labels: HUMIDITY_LABELS,
        series: [
          {
            id: 'humidity',
            label: 'Mức độ phù hợp (CALCULATED)',
            color: BLUE,
            values: humidityCurve,
            dataStatus: 'CALCULATED',
          },
        ],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: CALCULATED_SOURCE,
        note: 'Nhân tố thứ hai được giữ ở giá trị đang chọn để tính mức phù hợp chung.',
        formula: 'P(H) = 100 · exp(−0,5 · ((H − H_opt)/s_H)²)',
      },
      {
        id: 'a01-combined',
        title: 'Ổ sinh thái chung hình thành từ hai nhân tố',
        xAxis: { label: 'Nhiệt độ', unit: '°C' },
        yAxis: { label: 'Mức độ phù hợp chung', unit: '%' },
        labels: TEMP_LABELS,
        series: [
          {
            id: 'temp-alone',
            label: 'Phản ứng riêng theo nhiệt độ (CALCULATED)',
            color: GREEN,
            values: tempCurve,
            dataStatus: 'CALCULATED',
          },
          {
            id: 'combined',
            label: 'Ổ sinh thái chung (CALCULATED)',
            color: PURPLE,
            values: combinedCurve,
            dataStatus: 'CALCULATED',
          },
        ],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: CALCULATED_SOURCE,
        note: `Độ ẩm đang chọn: ${humidity}%. Khi độ ẩm là nhân tố giới hạn, vùng phù hợp chung thấp hơn phản ứng riêng theo nhiệt độ.`,
        formula: 'P_chung = min(P_nhiệt, P_ẩm)',
      },
    ];

    const metrics: SimulationMetric[] = [
      { label: 'Nhiệt độ đang xét', value: `${temperature} °C`, note: `${tempSuit}% phù hợp`, dataStatus: 'CALCULATED' },
      { label: 'Độ ẩm đang xét', value: `${humidity}%`, note: `${humiditySuit}% phù hợp`, dataStatus: 'CALCULATED' },
      { label: 'Mức phù hợp chung', value: `${combined}%`, note: 'Lấy theo nhân tố bất lợi nhất', dataStatus: 'CALCULATED' },
      { label: 'Nhân tố đang giới hạn', value: limiting, dataStatus: 'CALCULATED' },
      { label: 'Độ rộng vùng phù hợp chung', value: `${nicheWidth} °C`, note: 'Số khoảng nhiệt độ có mức phù hợp chung ≥ 70%', dataStatus: 'CALCULATED' },
    ];

    const parameters: ModelParameter[] = [
      { key: 'species', label: 'Loài minh hoạ', kind: 'input', value: species.label, description: 'Mỗi loài có nhiệt độ tối ưu và độ rộng phản ứng khác nhau.' },
      { key: 'temperature', label: 'Nhiệt độ', unit: '°C', kind: 'input', value: `${temperature}`, description: 'Nhân tố thứ nhất.' },
      { key: 'humidity', label: 'Độ ẩm', unit: '%', kind: 'input', value: `${humidity}`, description: 'Nhân tố thứ hai.' },
      { key: 'rule', label: 'Quy tắc tổ hợp', kind: 'fixed', value: 'min(P_nhiệt, P_ẩm)', description: 'Nhân tố bất lợi nhất quyết định ổ sinh thái chung.' },
    ];

    return { charts, metrics, parameters };
  },
};

/* ------------------------------------------------------------------ */
/* A02 – Chồng lấp, cạnh tranh và phân li ổ sinh thái (4 nhiệm vụ)     */
/* ------------------------------------------------------------------ */

const A02_GENERATIONS = Array.from({ length: 13 }, (_, index) => String(index));
const A02_SUPPLY_LABELS = ['40', '80', '120', '160', '200', '240', '320', '400'];
const A02_DEMAND_I = 90;
const A02_DEMAND_II = 110;
const A02_SUPPLY_SHARE_I = 0.55;
const A02_SUPPLY_SHARE_II = 0.45;

const satisfiedAt = (supply: number, demand: number, share: number): number =>
  round1(clamp((supply * share * 100) / demand, 0, 100));

function exclusionSeries(supply: number, dominance: number): { i: number[]; ii: number[] } {
  const shareII = clamp(dominance, 0.5, 0.95);
  const shareI = 1 - shareII;
  const populationsI: number[] = [100];
  const populationsII: number[] = [60];
  for (let generation = 1; generation <= 12; generation += 1) {
    const satI = satisfiedAt(supply, A02_DEMAND_I, shareI);
    const satII = satisfiedAt(supply, A02_DEMAND_II, shareII);
    const previousI = populationsI[generation - 1];
    const previousII = populationsII[generation - 1];
    const nextI = previousI * (1 + (satI / 100 - 0.6) * 1.2);
    const nextII = previousII * (1 + (satII / 100 - 0.6) * 1.2) * (1 - previousII / 200);
    populationsI.push(nextI < 1 ? 0 : Math.round(nextI));
    populationsII.push(Math.round(clamp(nextII, 0, 200)));
  }
  return { i: populationsI, ii: populationsII };
}

export const A02_LESSON: SimulationDefinition = {
  unitId: 'A02',
  title: 'Chồng lấp, cạnh tranh và phân li ổ sinh thái',
  dataStatus: 'ASSUMED',
  source: A02_SOURCE,
  applicability:
    'Chuỗi 4 nhiệm vụ luyện phân biệt chồng lấp ổ sinh thái với cạnh tranh thực tế, và phân biệt cạnh tranh loại trừ với phân li ổ sinh thái. Không dùng để dự đoán số phận thực tế của một loài.',
  assumptions: [
    'Hai loài sử dụng 5 nhóm kích thước thức ăn theo dữ liệu kiểm tra ASSUMED của Hình 26.6.',
    'Khi nguồn sống không giới hạn, mô hình không tạo ra cạnh tranh dù hai ổ sinh thái chồng lấp.',
    'Cạnh tranh loại trừ trong mô hình cần cả nguồn sống giới hạn và ưu thế khai thác không cân bằng.',
    'Phân li ổ sinh thái được biểu diễn bằng phổ sử dụng trước và sau; đây không phải phép ngoại suy tốc độ tiến hoá.',
  ],
  formulas: [
    'Nhu cầu được đáp ứng (%) = min(100, nguồn sống · tỉ lệ chia / nhu cầu)',
    'Quần thể thế hệ sau = quần thể trước · (1 + (mức đáp ứng − 0,6) · 1,2)',
    'Chồng lấp mô tả O = Σ min(p_I, p_II) với p là phổ đã chuẩn hoá',
  ],
  parameters: [],
  timing: {
    ecological: { unit: 'nhiệm vụ', step: 1, horizon: 3, label: 'Nhiệm vụ 1–4' },
    animation: { frameMs: 500, description: 'Mỗi nhiệm vụ hiển thị một biểu đồ riêng; không có thanh trượt thời gian tiến hoá.' },
  },
  defaults: { supply: 120, dominance: 0.75 },
  run: (inputs: SimulationInputs, ecologicalTime: number): SimulationOutput => {
    const taskIndex = clamp(Math.round(ecologicalTime), 0, 3);
    const supply = num(inputs.supply, 120);
    const dominance = num(inputs.dominance, 0.75);

    const demandTotal = A02_DEMAND_I + A02_DEMAND_II;
    const shortage = Math.max(0, demandTotal - supply);
    const satI = satisfiedAt(supply, A02_DEMAND_I, A02_SUPPLY_SHARE_I);
    const satII = satisfiedAt(supply, A02_DEMAND_II, A02_SUPPLY_SHARE_II);

    const overlapIndex = round1(descriptiveOverlap(A02_SPECIES_I, A02_SPECIES_II_BEFORE) * 100) / 100;
    const overlapAfter = round1(descriptiveOverlap(A02_SPECIES_I, A02_SPECIES_II_AFTER) * 100) / 100;
    const sharedGroups = A02_SPECIES_I.filter(
      (value, index) => value > 0 && A02_SPECIES_II_BEFORE[index] > 0,
    ).length;

    const dynamics = exclusionSeries(supply, dominance);
    const excluded = dynamics.i[dynamics.i.length - 1] === 0;

    const sharedAxes = {
      xAxis: { label: 'Nhóm kích thước thức ăn', unit: 'nhóm' },
      yAxis: { label: 'Mức độ sử dụng nguồn sống', unit: '%' },
      labels: FOOD_GROUPS_A02,
      yMax: 50,
      dataStatus: 'ASSUMED' as const,
      source: A02_SOURCE,
    };

    const charts: SimulationChart[] = [
      {
        ...sharedAxes,
        id: 'a02-overlap',
        title: 'Đường cong sử dụng nguồn sống của hai loài (Hình 26.6)',
        series: [
          { id: 'species-i', label: 'Loài I (ASSUMED)', color: GREEN, values: A02_SPECIES_I, dataStatus: 'ASSUMED' },
          { id: 'species-ii', label: 'Loài II (ASSUMED)', color: ORANGE, values: A02_SPECIES_II_BEFORE, dataStatus: 'ASSUMED' },
        ],
        note: `Hai đường cong gần trùng nhau ở nhóm “Nhỏ” và “Trung bình”; có ${sharedGroups}/${FOOD_GROUPS_A02.length} nhóm cả hai loài cùng sử dụng. Chồng lấp chỉ là dữ liệu mô tả, chưa phải bằng chứng cạnh tranh.`,
      },
      {
        id: 'a02-competition',
        title: 'Nhu cầu được đáp ứng khi nguồn sống bị giới hạn',
        xAxis: { label: 'Nguồn sống có sẵn mỗi thế hệ', unit: 'đơn vị tương đối' },
        yAxis: { label: 'Nhu cầu được đáp ứng', unit: '%' },
        labels: A02_SUPPLY_LABELS,
        series: [
          {
            id: 'satisfied-i',
            label: 'Loài I (CALCULATED)',
            color: GREEN,
            values: A02_SUPPLY_LABELS.map((label) =>
              satisfiedAt(Number(label), A02_DEMAND_I, A02_SUPPLY_SHARE_I),
            ),
            dataStatus: 'CALCULATED',
          },
          {
            id: 'satisfied-ii',
            label: 'Loài II (CALCULATED)',
            color: ORANGE,
            values: A02_SUPPLY_LABELS.map((label) =>
              satisfiedAt(Number(label), A02_DEMAND_II, A02_SUPPLY_SHARE_II),
            ),
            dataStatus: 'CALCULATED',
          },
        ],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: CALCULATED_SOURCE,
        note: 'Khi tổng nhu cầu vượt nguồn sống, cả hai loài đều không đáp ứng đủ nhu cầu. Tỉ lệ chia 55/45 là giả định của mô hình, không phải số liệu thực địa.',
        formula: 'Đáp ứng (%) = min(100, S · tỉ lệ chia / nhu cầu)',
      },
      {
        id: 'a02-exclusion',
        title: 'Cạnh tranh loại trừ khi nguồn sống giới hạn và ưu thế không cân bằng',
        xAxis: { label: 'Thế hệ', unit: 'thế hệ' },
        yAxis: { label: 'Kích thước quần thể', unit: 'đơn vị tương đối' },
        labels: A02_GENERATIONS,
        series: [
          { id: 'population-i', label: 'Loài I (CALCULATED)', color: GREEN, values: dynamics.i, dataStatus: 'CALCULATED' },
          { id: 'population-ii', label: 'Loài II (CALCULATED)', color: ORANGE, values: dynamics.ii, dataStatus: 'CALCULATED' },
        ],
        yMax: 200,
        dataStatus: 'CALCULATED',
        source: CALCULATED_SOURCE,
        note: `Ưu thế khai thác của loài II: ${Math.round(clamp(dominance, 0.5, 0.95) * 100)}%. Loài I ${excluded ? 'bị loại khỏi môi trường sống trong mô hình' : 'vẫn còn trong môi trường sống'}.`,
        formula: 'N_{t+1} = N_t · (1 + (mức đáp ứng − 0,6) · 1,2)',
      },
      {
        ...sharedAxes,
        id: 'a02-before',
        title: 'Trước khi phân li ổ sinh thái',
        series: [
          { id: 'i-before', label: 'Loài I (ASSUMED)', color: GREEN, values: A02_SPECIES_I, dataStatus: 'ASSUMED' },
          { id: 'ii-before', label: 'Loài II trước (ASSUMED)', color: ORANGE, values: A02_SPECIES_II_BEFORE, dataStatus: 'ASSUMED' },
        ],
        note: 'Cùng nhóm phân loại và cùng thang đo 0–50% với biểu đồ “sau khi phân li”.',
      },
      {
        ...sharedAxes,
        id: 'a02-after',
        title: 'Sau khi phân li ổ sinh thái',
        series: [
          { id: 'i-after', label: 'Loài I (ASSUMED)', color: GREEN, values: A02_SPECIES_I, dataStatus: 'ASSUMED' },
          { id: 'ii-after', label: 'Loài II sau (ASSUMED)', color: ORANGE, values: A02_SPECIES_II_AFTER, dataStatus: 'ASSUMED' },
        ],
        note: 'Loài II chuyển sang nhóm thức ăn rất nhỏ và nhỏ; mức chồng lấp với loài I giảm.',
      },
    ];

    const metrics: SimulationMetric[] = [
      { label: 'Nhiệm vụ đang xem', value: `Nhiệm vụ ${taskIndex + 1}`, dataStatus: 'CALCULATED' },
      { label: 'Số nhóm cả hai loài cùng sử dụng', value: `${sharedGroups}/${FOOD_GROUPS_A02.length}`, dataStatus: 'ASSUMED' },
      { label: 'Mức chồng lấp mô tả (0–1)', value: overlapIndex.toFixed(2), note: 'Chỉ số mô tả, không phải ngưỡng cạnh tranh', dataStatus: 'CALCULATED' },
      { label: 'Nguồn sống có sẵn', value: `${supply}`, dataStatus: 'ASSUMED' },
      { label: 'Tổng nhu cầu của hai loài', value: `${demandTotal}`, note: shortage > 0 ? `Thiếu hụt ${shortage} đơn vị` : 'Nguồn sống chưa bị giới hạn', dataStatus: 'CALCULATED' },
      { label: 'Nhu cầu được đáp ứng – loài I', value: `${satI}%`, dataStatus: 'CALCULATED' },
      { label: 'Nhu cầu được đáp ứng – loài II', value: `${satII}%`, dataStatus: 'CALCULATED' },
      {
        label: 'Kết luận cạnh tranh',
        value:
          shortage > 0
            ? 'Có cơ sở để xét cạnh tranh: nguồn sống giới hạn và mức đáp ứng giảm'
            : 'Chưa đủ căn cứ kết luận cạnh tranh: nguồn sống chưa giới hạn',
        dataStatus: 'CALCULATED',
      },
      { label: 'Mức chồng lấp sau phân li', value: overlapAfter.toFixed(2), note: `Giảm ${(overlapIndex - overlapAfter).toFixed(2)} so với trước`, dataStatus: 'CALCULATED' },
    ];

    const parameters: ModelParameter[] = [
      { key: 'supply', label: 'Nguồn sống có sẵn (S)', kind: 'input', value: `${supply}`, description: 'Tổng nguồn sống chia cho hai loài mỗi thế hệ.' },
      { key: 'dominance', label: 'Ưu thế khai thác của loài II', kind: 'input', value: `${Math.round(clamp(dominance, 0.5, 0.95) * 100)}%`, description: 'Chỉ dùng cho tình huống cạnh tranh loại trừ.' },
      { key: 'demand', label: 'Nhu cầu mỗi thế hệ', kind: 'fixed', value: `Loài I ${A02_DEMAND_I} · Loài II ${A02_DEMAND_II}`, description: 'Nhu cầu tương đối, giữ cố định trong bài.' },
      { key: 'verdictRule', label: 'Quy tắc kết luận cạnh tranh', kind: 'fixed', value: 'Chồng lấp + nguồn sống giới hạn + tác động bất lợi', description: 'Không dùng ngưỡng chồng lấp tuỳ ý để kết luận.' },
    ];

    return { charts, metrics, parameters };
  },
};

/* ------------------------------------------------------------------ */
/* A03 – Khám phá và vận dụng: bọ rùa sáu đốm                          */
/* ------------------------------------------------------------------ */

export const A03_HOSTS: Record<string, { label: string; factor: number }> = {
  bean: { label: 'Cây đậu', factor: 1 },
  cucumber: { label: 'Cây dưa chuột', factor: 0.95 },
  rose: { label: 'Cây hồng', factor: 0.85 },
};

const PREY_LABELS = ['10', '30', '60', '90', '120', '160', '200', '260', '300'];
const PREY_HALF_SATURATION = 80;

export const A03_LADYBIRD: SimulationDefinition = {
  unitId: 'A03',
  title: 'Ổ sinh thái của bọ rùa sáu đốm – khám phá và vận dụng',
  dataStatus: 'ASSUMED',
  source:
    'Tham số giảng dạy ASSUMED lấy cảm hứng từ ví dụ bọ rùa sáu đốm (Menochilus sexmaculatus) trong SGK Sinh học 12 – Kết nối tri thức; không phải số liệu thực nghiệm.',
  applicability:
    'Phân tích các nhân tố liên quan đến ổ sinh thái của một loài cụ thể và luyện vận dụng vào tình huống thực tiễn. Không dùng để dự báo mật độ bọ rùa ngoài đồng ruộng.',
  assumptions: [
    'Nhiệt độ tối ưu cho hoạt động của bọ rùa lấy bằng 27 °C theo mô hình giảng dạy.',
    'Độ ẩm tối ưu 70%; ngoài khoảng thuận lợi, hiệu quả tìm mồi giảm.',
    'Sức ăn tăng theo mật độ rệp nhưng bão hoà (không tuyến tính).',
    'Cây chủ ảnh hưởng đến hiệu quả tìm mồi qua cấu trúc tán lá.',
  ],
  formulas: [
    'P(T) = 100 · exp(−0,5 · ((T − 27)/6)²)',
    'P(H) = 100 · exp(−0,5 · ((H − 70)/20)²)',
    'P_rệp = 100 · N / (N + 80)',
    'P_chung = min(P_nhiệt, P_ẩm, P_rệp · hệ số cây chủ)',
  ],
  parameters: [],
  timing: {
    ecological: { unit: 'giá trị nhân tố', step: 10, horizon: 300, label: 'Mật độ rệp (con/cây)' },
    animation: { frameMs: 320, description: 'Hoạt ảnh chỉ vẽ lại biểu đồ, không đổi kết quả.' },
  },
  defaults: { temperature: 27, humidity: 70, preyDensity: 120, host: 'bean' },
  run: (inputs: SimulationInputs): SimulationOutput => {
    const temperature = num(inputs.temperature, 27);
    const humidity = num(inputs.humidity, 70);
    const preyDensity = num(inputs.preyDensity, 120);
    const hostKey = text(inputs.host, 'bean');
    const host = A03_HOSTS[hostKey] ?? A03_HOSTS.bean;

    const tempCurve = TEMP_LABELS.map((label) => round1(illustrativeResponse(Number(label), 27, 6)));
    const humidityCurve = HUMIDITY_LABELS.map((label) =>
      round1(illustrativeResponse(Number(label), 70, 20)),
    );
    const preyCurve = PREY_LABELS.map((label) =>
      round1((100 * Number(label)) / (Number(label) + PREY_HALF_SATURATION)),
    );

    const tempSuit = round1(illustrativeResponse(temperature, 27, 6));
    const humiditySuit = round1(illustrativeResponse(humidity, 70, 20));
    const preySuit = round1(((100 * preyDensity) / (preyDensity + PREY_HALF_SATURATION)) * host.factor);
    const combined = round1(Math.min(tempSuit, humiditySuit, preySuit));

    const factors = [
      { label: 'Nhiệt độ', value: tempSuit },
      { label: 'Độ ẩm', value: humiditySuit },
      { label: 'Thức ăn (rệp) và cây chủ', value: preySuit },
    ].sort((a, b) => a.value - b.value);
    const limiting = factors[0].label;

    const combinedCurve = tempCurve.map((value) => round1(Math.min(value, humiditySuit, preySuit)));
    const nicheWidth = combinedCurve.filter((value) => value >= 70).length * 5;

    const charts: SimulationChart[] = [
      {
        id: 'a03-temperature',
        title: 'Ảnh hưởng của nhiệt độ đến hoạt động của bọ rùa sáu đốm',
        xAxis: { label: 'Nhiệt độ', unit: '°C' },
        yAxis: { label: 'Mức độ phù hợp', unit: '%' },
        labels: TEMP_LABELS,
        series: [
          { id: 'temperature', label: 'Mức độ phù hợp (CALCULATED)', color: ORANGE, values: tempCurve, dataStatus: 'CALCULATED' },
        ],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: 'Tham số giảng dạy ASSUMED; tính theo quy tắc mô hình EcoVerse.',
        note: 'Ngoài khoảng nhiệt độ thuận lợi, bọ rùa giảm hoạt động tìm mồi.',
      },
      {
        id: 'a03-humidity',
        title: 'Ảnh hưởng của độ ẩm',
        xAxis: { label: 'Độ ẩm', unit: '%' },
        yAxis: { label: 'Mức độ phù hợp', unit: '%' },
        labels: HUMIDITY_LABELS,
        series: [
          { id: 'humidity', label: 'Mức độ phù hợp (CALCULATED)', color: BLUE, values: humidityCurve, dataStatus: 'CALCULATED' },
        ],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: 'Tham số giảng dạy ASSUMED; tính theo quy tắc mô hình EcoVerse.',
        note: 'Độ ẩm ảnh hưởng đến tỉ lệ sống của trứng, nhộng và hiệu quả tìm mồi.',
      },
      {
        id: 'a03-prey',
        title: 'Sức ăn theo mật độ rệp trên cây chủ',
        xAxis: { label: 'Mật độ rệp', unit: 'con/cây' },
        yAxis: { label: 'Nhu cầu thức ăn được đáp ứng', unit: '%' },
        labels: PREY_LABELS,
        series: [
          { id: 'prey', label: 'Mức đáp ứng thức ăn (CALCULATED)', color: GREEN, values: preyCurve, dataStatus: 'CALCULATED' },
        ],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: 'Tham số giảng dạy ASSUMED; tính theo quy tắc mô hình EcoVerse.',
        note: `Cây chủ đang chọn: ${host.label} (hệ số hiệu quả ${host.factor}). Sức ăn tăng chậm dần khi mật độ rệp đã cao.`,
      },
      {
        id: 'a03-niche',
        title: 'Ổ sinh thái chung của bọ rùa theo ba nhóm nhân tố',
        xAxis: { label: 'Nhiệt độ', unit: '°C' },
        yAxis: { label: 'Mức độ phù hợp chung', unit: '%' },
        labels: TEMP_LABELS,
        series: [
          { id: 'combined', label: 'Ổ sinh thái chung (CALCULATED)', color: PURPLE, values: combinedCurve, dataStatus: 'CALCULATED' },
        ],
        yMax: 100,
        dataStatus: 'CALCULATED',
        source: 'Tổ hợp ba nhóm nhân tố theo quy tắc min; tham số nền ASSUMED.',
        note: `Đang giới hạn bởi: ${limiting}. Vùng phù hợp chung rộng ${nicheWidth} °C trong dải 0–40 °C.`,
        formula: 'P_chung = min(P_nhiệt, P_ẩm, P_rệp · hệ số cây chủ)',
      },
    ];

    const metrics: SimulationMetric[] = [
      { label: 'Nhiệt độ đang xét', value: `${temperature} °C`, note: `${tempSuit}% phù hợp`, dataStatus: 'CALCULATED' },
      { label: 'Độ ẩm đang xét', value: `${humidity}%`, note: `${humiditySuit}% phù hợp`, dataStatus: 'CALCULATED' },
      { label: 'Mật độ rệp', value: `${preyDensity} con/cây`, note: `${preySuit}% nhu cầu thức ăn được đáp ứng`, dataStatus: 'CALCULATED' },
      { label: 'Cây chủ', value: host.label, dataStatus: 'ASSUMED' },
      { label: 'Mức phù hợp chung', value: `${combined}%`, dataStatus: 'CALCULATED' },
      { label: 'Nhân tố đang giới hạn', value: limiting, dataStatus: 'CALCULATED' },
      { label: 'Độ rộng ổ sinh thái theo nhiệt độ', value: `${nicheWidth} °C`, note: 'Số khoảng nhiệt độ có mức phù hợp chung ≥ 70%', dataStatus: 'CALCULATED' },
    ];

    const parameters: ModelParameter[] = [
      { key: 'temperature', label: 'Nhiệt độ', unit: '°C', kind: 'input', value: `${temperature}`, description: 'Nhân tố vật lý ảnh hưởng trực tiếp đến hoạt động.' },
      { key: 'humidity', label: 'Độ ẩm', unit: '%', kind: 'input', value: `${humidity}`, description: 'Ảnh hưởng đến tỉ lệ sống và hiệu quả tìm mồi.' },
      { key: 'preyDensity', label: 'Mật độ rệp', unit: 'con/cây', kind: 'input', value: `${preyDensity}`, description: 'Nguồn thức ăn của bọ rùa.' },
      { key: 'host', label: 'Cây chủ', kind: 'input', value: host.label, description: 'Cấu trúc tán lá ảnh hưởng đến hiệu quả tìm mồi.' },
      { key: 'rule', label: 'Quy tắc tổ hợp', kind: 'fixed', value: 'min(P_nhiệt, P_ẩm, P_rệp)', description: 'Nhân tố bất lợi nhất quyết định ổ sinh thái chung.' },
    ];

    return { charts, metrics, parameters };
  },
};
