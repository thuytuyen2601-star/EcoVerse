import type {
  ModelParameter,
  SimulationChart,
  SimulationDefinition,
  SimulationInputs,
  SimulationOutput,
} from '../types';
import { HOST_PLANTS, STAGES, getStage } from '../data/ladybird';

const TEMP_OPTIMUM = 28;
const TEMP_BREADTH = 5.5;
const ECO_HORIZON = 30;
const ECO_STEP = 1;

function num(inputs: SimulationInputs, key: string, fallback: number): number {
  const raw = inputs[key];
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/** Hàm đáp ứng nhiệt độ dạng chuông; 0 ngoài khoảng sống. */
export function temperatureFactor(temperature: number): number {
  if (temperature < 8 || temperature > 40) return 0;
  const value = Math.exp(-((temperature - TEMP_OPTIMUM) ** 2) / (2 * TEMP_BREADTH ** 2));
  return Math.max(0, Math.min(1, value));
}

/** Độ ẩm ảnh hưởng hoạt động và tỉ lệ nở; không nhân vào thời gian phát triển. */
export function humidityFactor(humidity: number): number {
  const clamped = Math.max(0, Math.min(100, humidity));
  return 0.55 + 0.45 * (clamped / 100);
}

/**
 * Phản ứng chức năng kiểu Holling II: số con mồi bị ăn mỗi ngày phụ thuộc mật độ
 * con mồi, nhưng bị giới hạn bởi sức ăn tối đa của giai đoạn.
 */
export function functionalResponse(preyDensity: number, maxConsumption: number): number {
  const attackRate = 0.09;
  const handling = 0.018;
  const density = Math.max(0, preyDensity);
  const holling = (attackRate * density) / (1 + attackRate * handling * density);
  return Math.min(maxConsumption, holling * 12);
}

function stageLabel(stageId: string): string {
  return getStage(stageId).name;
}

function developmentDays(stageId: string, temperature: number): number {
  const stage = getStage(stageId);
  const factor = temperatureFactor(temperature);
  if (factor <= 0.05) return Number.POSITIVE_INFINITY;
  return Math.round((stage.durationDays / factor) * 10) / 10;
}

function totalLifeCycle(temperature: number): number {
  return STAGES.reduce((sum, stage) => sum + developmentDays(stage.id, temperature), 0);
}

function dailyConsumption(stageId: string, temperature: number, humidity: number, preyDensity: number): number {
  const stage = getStage(stageId);
  if (stage.consumptionPerDay <= 0) return 0;
  const capacity = stage.consumptionPerDay * temperatureFactor(temperature) * humidityFactor(humidity);
  return Math.round(functionalResponse(preyDensity, capacity) * 10) / 10;
}

function lifeCycleChart(temperature: number): SimulationChart {
  return {
    id: 'stage-duration',
    title: 'Thời gian phát triển của từng giai đoạn',
    xAxis: { label: 'Giai đoạn phát triển', unit: 'giai đoạn' },
    yAxis: { label: 'Thời gian phát triển', unit: 'ngày' },
    labels: STAGES.map((stage) => stage.name),
    series: [
      {
        id: 'duration',
        label: `Thời gian ở ${temperature} °C`,
        color: '#2c5282',
        values: STAGES.map((stage) => {
          const days = developmentDays(stage.id, temperature);
          return Number.isFinite(days) ? days : 0;
        }),
        dataStatus: 'CALCULATED',
      },
    ],
    dataStatus: 'CALCULATED',
    source: 'Tính từ thời gian phát triển chuẩn ở 25 °C (ASSUMED) nhân nghịch đảo hàm đáp ứng nhiệt độ.',
    note: 'Giá trị 0 nghĩa là nhiệt độ nằm ngoài khoảng phát triển của loài.',
  };
}

function progressChart(temperature: number): SimulationChart {
  const labels: string[] = [];
  const values: number[] = [];
  const total = totalLifeCycle(temperature);
  let accumulated = 0;
  let day = 0;
  const stageDays = STAGES.map((stage) => developmentDays(stage.id, temperature));
  while (day <= 30) {
    labels.push(String(day));
    values.push(total > 0 && Number.isFinite(total) ? Math.round((accumulated / total) * 1000) / 10 : 0);
    const stageIndex = STAGES.findIndex((_, index) => {
      let boundary = 0;
      for (let i = 0; i <= index; i += 1) boundary += stageDays[i];
      return day < boundary;
    });
    if (stageIndex >= 0) accumulated = day + 1;
    day += 1;
  }
  return {
    id: 'lifecycle-progress',
    title: 'Tiến độ hoàn thành vòng đời theo ngày',
    xAxis: { label: 'Ngày', unit: 'ngày' },
    yAxis: { label: 'Tỉ lệ hoàn thành vòng đời', unit: '%' },
    labels,
    series: [
      { id: 'progress', label: 'Tiến độ', color: '#2f855a', values, dataStatus: 'CALCULATED' },
    ],
    dataStatus: 'CALCULATED',
    source: 'Cộng dồn thời gian phát triển các giai đoạn theo nhiệt độ đang chọn.',
    note: 'Đường đạt 100% khi trưởng thành xuất hiện.',
  };
}

function consumptionByStageChart(temperature: number, humidity: number, preyDensity: number): SimulationChart {
  return {
    id: 'consumption-by-stage',
    title: 'Sức ăn mỗi ngày theo giai đoạn',
    xAxis: { label: 'Giai đoạn', unit: 'giai đoạn' },
    yAxis: { label: 'Số rệp ăn mỗi ngày', unit: 'con/ngày' },
    labels: STAGES.map((stage) => stage.name),
    series: [
      {
        id: 'consumption',
        label: `Ở ${temperature} °C, độ ẩm ${humidity}%`,
        color: '#b7791f',
        values: STAGES.map((stage) => dailyConsumption(stage.id, temperature, humidity, preyDensity)),
        dataStatus: 'CALCULATED',
      },
    ],
    dataStatus: 'CALCULATED',
    source: 'Sức ăn tối đa (ASSUMED) × đáp ứng nhiệt độ × đáp ứng độ ẩm, giới hạn bởi phản ứng chức năng Holling II.',
    note: 'Trứng và nhộng không ăn nên bằng 0.',
  };
}

function cumulativeChart(temperature: number, humidity: number, preyDensity: number): SimulationChart {
  const larvae = STAGES.filter((stage) => stage.id.startsWith('larva'));
  const labels: string[] = [];
  const values: number[] = [];
  let total = 0;
  let day = 0;
  const entries = larvae.map((stage) => ({
    days: developmentDays(stage.id, temperature),
    perDay: dailyConsumption(stage.id, temperature, humidity, preyDensity),
  }));
  const totalDays = entries.reduce((sum, entry) => sum + (Number.isFinite(entry.days) ? entry.days : 0), 0);
  const capped = Math.min(30, Math.ceil(totalDays));
  for (day = 0; day <= capped; day += 1) {
    let consumed = 0;
    let cursor = 0;
    entries.forEach((entry) => {
      if (!Number.isFinite(entry.days)) return;
      const start = cursor;
      const end = cursor + entry.days;
      const overlap = Math.max(0, Math.min(day, end) - start);
      consumed += overlap * entry.perDay;
      cursor = end;
    });
    total = Math.round(consumed * 10) / 10;
    labels.push(String(day));
    values.push(total);
  }
  return {
    id: 'cumulative-consumption',
    title: 'Tổng lượng rệp tiêu thụ tích luỹ của ấu trùng',
    xAxis: { label: 'Ngày', unit: 'ngày' },
    yAxis: { label: 'Số rệp tiêu thụ tích luỹ', unit: 'con' },
    labels,
    series: [{ id: 'cumulative', label: 'Tiêu thụ tích luỹ', color: '#742a2a', values, dataStatus: 'CALCULATED' }],
    dataStatus: 'CALCULATED',
    source: 'Tích phân sức ăn mỗi ngày theo thời gian phát triển của bốn tuổi ấu trùng.',
    note: 'Chỉ tính giai đoạn ấu trùng; trưởng thành ăn suốt đời trưởng thành nên không gộp vào đây.',
  };
}

function temperatureCurveChart(): SimulationChart {
  const labels: string[] = [];
  const series = STAGES.filter((stage) => stage.id.startsWith('larva')).map((stage, index) => ({
    id: stage.id,
    label: stage.name,
    color: ['#9ae6b4', '#68d391', '#38a169', '#22543d'][index] ?? '#2f855a',
    values: [] as number[],
    dataStatus: 'CALCULATED' as const,
  }));
  for (let temperature = 12; temperature <= 38; temperature += 2) {
    labels.push(String(temperature));
    STAGES.filter((stage) => stage.id.startsWith('larva')).forEach((stage, index) => {
      series[index].values.push(dailyConsumption(stage.id, temperature, 75, 120));
    });
  }
  return {
    id: 'temperature-response',
    title: 'Sức ăn thay đổi theo nhiệt độ',
    xAxis: { label: 'Nhiệt độ', unit: '°C' },
    yAxis: { label: 'Số rệp ăn mỗi ngày', unit: 'con/ngày' },
    labels,
    series,
    dataStatus: 'CALCULATED',
    source: 'Hàm đáp ứng nhiệt độ dạng chuông, đỉnh 28 °C; hệ số ASSUMED.',
    note: 'Ngoài khoảng 8–40 °C, sức ăn bằng 0 trong mô hình.',
  };
}

function functionalResponseChart(): SimulationChart {
  const labels: string[] = [];
  const larva4: number[] = [];
  const adult: number[] = [];
  for (const density of [5, 10, 20, 40, 80, 120, 200, 300]) {
    labels.push(String(density));
    larva4.push(dailyConsumption('larva4', 28, 75, density));
    adult.push(dailyConsumption('adult', 28, 75, density));
  }
  return {
    id: 'functional-response',
    title: 'Hiệu quả bắt mồi theo mật độ rệp',
    xAxis: { label: 'Mật độ rệp', unit: 'con/cây' },
    yAxis: { label: 'Số rệp ăn mỗi ngày', unit: 'con/ngày' },
    labels,
    series: [
      { id: 'larva4', label: 'Ấu trùng tuổi 4', color: '#2b6cb0', values: larva4, dataStatus: 'CALCULATED' },
      { id: 'adult', label: 'Trưởng thành', color: '#b7791f', values: adult, dataStatus: 'CALCULATED' },
    ],
    dataStatus: 'CALCULATED',
    source: 'Phản ứng chức năng Holling II với a = 0,09 và Th = 0,018 (ASSUMED).',
    note: 'Đường cong bão hoà: tăng mật độ rệp không làm sức ăn tăng mãi.',
  };
}

function baseParameters(inputs: SimulationInputs): ModelParameter[] {
  const temperature = num(inputs, 'temperature', 27);
  const humidity = num(inputs, 'humidity', 75);
  const preyDensity = num(inputs, 'preyDensity', 120);
  const host = HOST_PLANTS.find((plant) => plant.id === String(inputs.host)) ?? HOST_PLANTS[0];
  return [
    {
      key: 'temperature',
      label: 'Nhiệt độ',
      unit: '°C',
      kind: 'input',
      description: 'Chi phối tốc độ phát triển và sức ăn qua hàm đáp ứng dạng chuông.',
      value: String(temperature),
    },
    {
      key: 'humidity',
      label: 'Độ ẩm',
      unit: '%',
      kind: 'input',
      description: 'Ảnh hưởng hoạt động tìm mồi và tỉ lệ nở của trứng.',
      value: String(humidity),
    },
    {
      key: 'preyDensity',
      label: 'Mật độ rệp',
      unit: 'con/cây',
      kind: 'input',
      description: 'Đầu vào của phản ứng chức năng; mật độ cao làm sức ăn bão hoà.',
      value: String(preyDensity),
    },
    {
      key: 'host',
      label: 'Cây chủ',
      kind: 'input',
      description: 'Chỉ mô tả nơi sống và nguồn rệp, không thay đổi hệ số mô hình.',
      value: host.name,
    },
    {
      key: 'topt',
      label: 'Nhiệt độ tối ưu của mô hình',
      unit: '°C',
      kind: 'fixed',
      description: 'Giá trị giả định dùng cho hàm đáp ứng, không phải số đo của loài.',
      value: String(TEMP_OPTIMUM),
    },
    {
      key: 'breadth',
      label: 'Độ rộng đáp ứng nhiệt',
      unit: '°C',
      kind: 'fixed',
      description: 'Độ lệch chuẩn của hàm chuông (ASSUMED).',
      value: String(TEMP_BREADTH),
    },
  ];
}

function makeDefinition(
  unitId: string,
  title: string,
  defaults: SimulationInputs,
  assumptions: string[],
  build: (inputs: SimulationInputs, time: number) => SimulationOutput,
): SimulationDefinition {
  return {
    unitId,
    title,
    dataStatus: 'ASSUMED',
    source:
      'Đặc điểm hình thái và vòng đời theo Hodek và cộng sự (2012); tập con mồi theo Omkar & Pervez (2004); các giá trị định lượng là ASSUMED.',
    applicability:
      'Dùng để so sánh định tính và bán định lượng giữa các giai đoạn và điều kiện môi trường. Không dùng để dự báo mức tiêu thụ ngoài đồng ruộng.',
    assumptions: [
      'Thời gian phát triển và sức ăn lấy từ một bộ giá trị giả định ở 25 °C, sau đó điều chỉnh theo nhiệt độ.',
      'Không xét kí sinh, bệnh và bị ăn thịt trong lúc tính sức ăn.',
      'Mật độ rệp được coi là ổn định trong ngày tính.',
      ...assumptions,
    ],
    formulas: [
      'Thời gian phát triển (ngày) = thời gian chuẩn ở 25 °C / f(T), với f(T) = exp(−(T−28)²/(2·5,5²))',
      'Sức ăn/ngày = min(sức ăn tối đa · f(T) · f(H), phản ứng chức năng)',
      'Phản ứng chức năng (Holling II) = 12 · (0,09·N)/(1 + 0,09·0,018·N)',
      'Tiêu thụ tích luỹ = ∫ sức ăn/ngày dt trên các tuổi ấu trùng',
    ],
    parameters: [],
    timing: {
      ecological: { unit: 'ngày', step: ECO_STEP, horizon: ECO_HORIZON, label: 'Mỗi bước là một ngày' },
      animation: { frameMs: 600, description: 'Tốc độ phát lại vòng đời; chỉ phục vụ hiển thị.' },
    },
    defaults,
    run: build,
  };
}

export const LADYBIRD_SIMULATIONS: Record<string, SimulationDefinition> = {
  C01: makeDefinition(
    'C01',
    'Vòng đời và hình thái bọ rùa sáu đốm',
    { temperature: 27, humidity: 75 },
    ['Trứng và nhộng không tiêu thụ thức ăn trong mô hình.'],
    (inputs, time) => {
      const temperature = num(inputs, 'temperature', 27);
      const humidity = num(inputs, 'humidity', 75);
      const total = totalLifeCycle(temperature);
      const stageDays = STAGES.map((stage) => developmentDays(stage.id, temperature));
      const finite = stageDays.filter((value) => Number.isFinite(value));
      const longest = STAGES[finite.length ? stageDays.indexOf(Math.max(...finite)) : 0];
      return {
        charts: [lifeCycleChart(temperature), progressChart(temperature)],
        metrics: [
          {
            label: 'Tổng thời gian trứng → trưởng thành',
            value: Number.isFinite(total) ? `${total.toFixed(1)} ngày` : 'Không hoàn thành vòng đời',
            note: Number.isFinite(total) ? `Ở ${temperature} °C` : 'Nhiệt độ nằm ngoài khoảng phát triển',
            dataStatus: 'CALCULATED',
          },
          {
            label: 'Giai đoạn dài nhất',
            value: longest?.name ?? '—',
            note: Number.isFinite(total) ? `${Math.max(...finite).toFixed(1)} ngày` : '—',
            dataStatus: 'CALCULATED',
          },
          {
            label: 'Số giai đoạn trong vòng đời',
            value: `${STAGES.length} giai đoạn`,
            note: 'Trứng, 4 tuổi ấu trùng, nhộng, trưởng thành',
            dataStatus: 'TEXTBOOK',
          },
          {
            label: 'Thời gian sinh thái đã trôi',
            value: `${Math.min(time, ECO_HORIZON)} ngày`,
            note: 'Chỉ ảnh hưởng phần phát lại, không đổi kết quả tính',
            dataStatus: 'CALCULATED',
          },
        ],
        parameters: baseParameters(inputs),
      };
    },
  ),
  C02: makeDefinition(
    'C02',
    'So sánh sức ăn giữa các giai đoạn',
    { temperature: 27, humidity: 75, preyDensity: 120, stage: 'larva4' },
    ['Sức ăn của trưởng thành tính theo ngày, không cộng dồn cả đời trưởng thành.'],
    (inputs, time) => {
      const temperature = num(inputs, 'temperature', 27);
      const humidity = num(inputs, 'humidity', 75);
      const preyDensity = num(inputs, 'preyDensity', 120);
      const stageId = String(inputs.stage ?? 'larva4');
      const larvaTotal = cumulativeTotal(temperature, humidity, preyDensity);
      const perDay = dailyConsumption(stageId, temperature, humidity, preyDensity);
      const firstInstar = dailyConsumption('larva1', temperature, humidity, preyDensity);
      return {
        charts: [consumptionByStageChart(temperature, humidity, preyDensity), cumulativeChart(temperature, humidity, preyDensity)],
        metrics: [
          {
            label: `Sức ăn của ${stageLabel(stageId)}`,
            value: `${perDay.toFixed(1)} rệp/ngày`,
            note: `Ở ${temperature} °C, mật độ rệp ${preyDensity} con/cây`,
            dataStatus: 'CALCULATED',
          },
          {
            label: 'Tổng rệp ấu trùng ăn để hoàn thành 4 tuổi',
            value: `${larvaTotal.toFixed(0)} con`,
            note: 'Tổng hợp trên thời gian phát triển từng tuổi',
            dataStatus: 'CALCULATED',
          },
          {
            label: 'Tuổi 4 ăn gấp tuổi 1',
            value: firstInstar > 0 ? `${(perDay / firstInstar).toFixed(1)} lần` : '—',
            note: 'Tỉ số tại điều kiện đang chọn, không phải hằng số của loài',
            dataStatus: 'CALCULATED',
          },
          {
            label: 'Ngày sinh thái đã trôi',
            value: `${Math.min(time, ECO_HORIZON)} ngày`,
            dataStatus: 'CALCULATED',
          },
        ],
        parameters: baseParameters(inputs),
      };
    },
  ),
  C03: makeDefinition(
    'C03',
    'Môi trường, cây chủ và hành vi tìm mồi',
    { temperature: 27, humidity: 75, preyDensity: 120, host: 'cassava' },
    [
      'Cây chủ chỉ mô tả bối cảnh sinh cảnh; mô hình không có hệ số riêng cho từng loài cây.',
      'Hiệu quả tìm mồi không xét kiến bảo vệ rệp — tương tác này cần dữ liệu riêng.',
    ],
    (inputs, time) => {
      const temperature = num(inputs, 'temperature', 27);
      const humidity = num(inputs, 'humidity', 75);
      const preyDensity = num(inputs, 'preyDensity', 120);
      const host = HOST_PLANTS.find((plant) => plant.id === String(inputs.host)) ?? HOST_PLANTS[0];
      const adultEat = dailyConsumption('adult', temperature, humidity, preyDensity);
      const maxAdult = getStage('adult').consumptionPerDay * temperatureFactor(temperature) * humidityFactor(humidity);
      const efficiency = maxAdult > 0 ? Math.min(100, (adultEat / maxAdult) * 100) : 0;
      const total = totalLifeCycle(temperature);
      return {
        charts: [temperatureCurveChart(), functionalResponseChart()],
        metrics: [
          {
            label: 'Hiệu quả tìm và bắt mồi',
            value: `${efficiency.toFixed(0)}%`,
            note: `So với sức ăn tối đa ở ${temperature} °C, độ ẩm ${humidity}%`,
            dataStatus: 'CALCULATED',
          },
          {
            label: 'Trưởng thành ăn mỗi ngày',
            value: `${adultEat.toFixed(1)} rệp/ngày`,
            note: `Mật độ rệp ${preyDensity} con/cây`,
            dataStatus: 'CALCULATED',
          },
          {
            label: 'Thời gian vòng đời ở nhiệt độ này',
            value: Number.isFinite(total) ? `${total.toFixed(1)} ngày` : 'Không hoàn thành',
            dataStatus: 'CALCULATED',
          },
          {
            label: 'Cây chủ đang chọn',
            value: host.name,
            note: host.note,
            dataStatus: 'ASSUMED',
          },
          {
            label: 'Ngày sinh thái đã trôi',
            value: `${Math.min(time, ECO_HORIZON)} ngày`,
            dataStatus: 'CALCULATED',
          },
        ],
        parameters: baseParameters(inputs),
      };
    },
  ),
};

function cumulativeTotal(temperature: number, humidity: number, preyDensity: number): number {
  return STAGES.filter((stage) => stage.id.startsWith('larva')).reduce((sum, stage) => {
    const days = developmentDays(stage.id, temperature);
    if (!Number.isFinite(days)) return sum;
    return sum + days * dailyConsumption(stage.id, temperature, humidity, preyDensity);
  }, 0);
}

export const LADYBIRD_UNITS = Object.keys(LADYBIRD_SIMULATIONS);
