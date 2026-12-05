import { useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  Droplets,
  Eye,
  EyeOff,
  FlaskConical,
  Info,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Thermometer,
} from 'lucide-react';
import LineChart from '../components/LineChart';
import LearningGuide from '../components/LearningGuide';
import KnowledgePanel from '../components/KnowledgePanel';
import { learningSteps } from '../data/learning';
import {
  allocateLimitedResource,
  descriptiveOverlap,
  illustrativeResponse,
  scaleDispersion,
  shiftProfile,
  usageProfile,
} from '../engine/ecology';
import illustrative from '../data/illustrative-data.json';
import type { LessonUnit, ObservationMetric } from '../types';

const foodGroups = ['Rất nhỏ', 'Nhỏ', 'Trung bình', 'Lớn', 'Rất lớn'];
const groups = ['A', 'B', 'C', 'D', 'E'];
const A03_BASE: number[] = illustrative.A03.use_values;
const A04_I: number[] = illustrative.A04.species_I;
const A04_II: number[] = illustrative.A04.species_II;
const A06_I: number[] = illustrative.A06.species_I;
const A06_II: number[] = illustrative.A06.species_II_after;
const A06_BEFORE: number[] = illustrative.A06.species_II_before;
const A01_RANGE = illustrative.A01.range as [number, number];

const factorPresets = [
  { id: 'cool', label: 'Loài ưa lạnh', optimum: 12, spread: 6 },
  { id: 'temperate', label: 'Loài ôn hoà', optimum: 20, spread: 10 },
  { id: 'warm', label: 'Loài ưa ấm', optimum: 28, spread: 7 },
];

const evidenceItems = [
  { key: 'limited', label: 'Nguồn sống bị giới hạn' },
  { key: 'shared', label: 'Hai loài cùng khai thác một nhóm nguồn sống' },
  { key: 'impact', label: 'Có bằng chứng tác động bất lợi lên nhau' },
];

const band = (value: number) =>
  value >= 70 ? 'Vùng thuận lợi cao' : value >= 35 ? 'Vùng trung bình' : 'Vùng kém thuận lợi';

interface Props {
  unit: LessonUnit;
  onSave: (answers: Record<number, string>) => void;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
}

function ModuleExplorer({ unit, onSave, inspectorOpen }: Props) {
  /* ---------------- A01 – phản ứng theo một nhân tố ---------------- */
  const [preset, setPreset] = useState(1);
  const [temperature, setTemperature] = useState(20);

  /* ---------------- A02 – nhiều nhân tố ---------------- */
  const [twoTemp, setTwoTemp] = useState(20);
  const [humidity, setHumidity] = useState(65);

  /* ---------------- A03/A04 – nguồn sống ---------------- */
  const [focus, setFocus] = useState(1);
  const [selectedGroup, setSelectedGroup] = useState(2);
  const [showSecond, setShowSecond] = useState(true);

  /* ---------------- A04 – bằng chứng ---------------- */
  const [evidence, setEvidence] = useState<Record<string, boolean>>({});

  /* ---------------- A05 – cạnh tranh ---------------- */
  const [supply, setSupply] = useState(150);
  const [demandI, setDemandI] = useState(100);
  const [demandII, setDemandII] = useState(90);

  /* ---------------- A06 – phân hoá ---------------- */
  const [shift, setShift] = useState(0);

  /* ---------------- A07 – tình huống ---------------- */
  const [forage, setForage] = useState<'same' | 'split'>('split');
  const [foodScarce, setFoodScarce] = useState(true);

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [hintOpen, setHintOpen] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [saved, setSaved] = useState(false);

  const steps = learningSteps[unit.id] ?? [];

  const factor = factorPresets[preset];
  const temps = useMemo(() => Array.from({ length: 9 }, (_, index) => A01_RANGE[0] + index * 5), []);
  const curve = useMemo(
    () => temps.map((value) => illustrativeResponse(value, factor.optimum, factor.spread)),
    [temps, factor.optimum, factor.spread],
  );
  const suitability = illustrativeResponse(temperature, factor.optimum, factor.spread);

  const usage = useMemo(() => scaleDispersion(A03_BASE, focus), [focus]);
  const peakIndex = usage.indexOf(Math.max(...usage));
  const average = usage.reduce((sum, value) => sum + value, 0) / usage.length;

  const overlapBefore = descriptiveOverlap(A04_I, A04_II);
  const sharedGroups = A04_I.map((value, index) => value > 0 && A04_II[index] > 0).filter(Boolean).length;
  const evidenceCount = evidenceItems.filter((item) => evidence[item.key]).length;

  const allocation = allocateLimitedResource(supply, [
    { speciesId: 'Loài I', demand: demandI },
    { speciesId: 'Loài II', demand: demandII },
  ]);
  const totalDemand = demandI + demandII;
  const shortage = Math.max(0, totalDemand - supply);

  const afterProfile = useMemo(() => shiftProfile(A06_II, shift), [shift]);
  const overlapA06 = descriptiveOverlap(A06_I, afterProfile);
  const dominantAfter = foodGroups[afterProfile.indexOf(Math.max(...afterProfile))];
  const dominantBefore = foodGroups[A06_BEFORE.indexOf(Math.max(...A06_BEFORE))];

  const metrics: ObservationMetric[] = useMemo(() => {
    switch (unit.id) {
      case 'A01':
        return [
          { label: 'Nhiệt độ đang xét', value: `${temperature} °C` },
          { label: 'Mức độ phù hợp', value: `${suitability.toFixed(0)}%`, note: band(suitability) },
          { label: 'Vùng thuận lợi trong mô hình', value: `${factor.optimum - factor.spread}–${factor.optimum + factor.spread} °C` },
          { label: 'Nhân tố giữ cố định', value: 'Không đổi (chỉ nhiệt độ thay đổi)' },
        ];
      case 'A02':
        return [
          { label: 'Nhiệt độ', value: `${twoTemp} °C`, note: `${illustrativeResponse(twoTemp, 20, 10).toFixed(0)}% phù hợp` },
          { label: 'Độ ẩm', value: `${humidity}%`, note: `${illustrativeResponse(humidity, 65, 35).toFixed(0)}% phù hợp` },
          {
            label: 'Mức phù hợp tổ hợp (minh hoạ)',
            value: `${Math.min(
              illustrativeResponse(twoTemp, 20, 10),
              illustrativeResponse(humidity, 65, 35),
            ).toFixed(0)}%`,
            note: 'Lấy mức thấp hơn của hai nhân tố',
          },
          { label: 'Nhân tố đang khảo sát', value: 'Nhiệt độ và độ ẩm' },
        ];
      case 'A03':
        return [
          { label: 'Nhóm đang chọn', value: `Nhóm ${groups[selectedGroup]}`, note: `${usage[selectedGroup].toFixed(0)}% mức sử dụng` },
          { label: 'Nhóm sử dụng nhiều nhất', value: `Nhóm ${groups[peakIndex]}`, note: `${usage[peakIndex].toFixed(0)}%` },
          { label: 'Mức sử dụng trung bình', value: `${average.toFixed(0)}%` },
          { label: 'Độ tập trung', value: focus > 1.2 ? 'Cao (hẹp)' : focus < 0.8 ? 'Thấp (rộng)' : 'Trung bình' },
        ];
      case 'A04':
        return [
          { label: 'Mức chồng lấp (0–1)', value: overlapBefore.toFixed(2), note: 'Chỉ số mô tả, không phải ngưỡng cạnh tranh' },
          { label: 'Số nhóm dùng chung', value: `${sharedGroups}/${groups.length}` },
          { label: 'Bằng chứng đã xác nhận', value: `${evidenceCount}/3` },
          {
            label: 'Kết luận được phép',
            value: evidenceCount === 3 ? 'Đủ điều kiện để xem xét kết luận cạnh tranh' : 'Chưa đủ bằng chứng để kết luận cạnh tranh',
          },
        ];
      case 'A05':
        return [
          { label: 'Nguồn sống có sẵn', value: `${supply}` },
          { label: 'Tổng nhu cầu', value: `${totalDemand}`, note: shortage > 0 ? `Thiếu hụt ${shortage}` : 'Nhu cầu được đáp ứng đủ' },
          ...allocation.map((item) => ({
            label: item.speciesId,
            value: `${item.allocated.toFixed(0)} được đáp ứng`,
            note: item.unmet > 0 ? `Thiếu ${item.unmet.toFixed(0)}` : 'Không thiếu hụt',
          })),
        ];
      case 'A06':
        return [
          { label: 'Mức chồng lấp ban đầu', value: descriptiveOverlap(A06_I, A06_BEFORE).toFixed(2) },
          { label: 'Mức chồng lấp sau phân hoá', value: overlapA06.toFixed(2) },
          { label: 'Nhóm loài II tập trung (ban đầu)', value: dominantBefore },
          { label: 'Nhóm loài II tập trung (sau)', value: dominantAfter },
        ];
      case 'A07':
        return [
          { label: 'Vị trí kiếm ăn', value: forage === 'same' ? 'Trùng nhau' : 'Phân tách' },
          { label: 'Nguồn thức ăn', value: foodScarce ? 'Khan hiếm' : 'Dồi dào' },
          {
            label: 'Khả năng cạnh tranh trong tình huống',
            value: forage === 'same' && foodScarce ? 'Có thể xảy ra' : 'Ít khả năng / cần thêm bằng chứng',
          },
          {
            label: 'Cần thu thập',
            value: forage === 'same' ? 'Mức độ khan hiếm và tác động giữa hai loài' : 'Vị trí và loại thức ăn thực tế',
          },
        ];
      default:
        return [];
    }
  }, [
    unit.id,
    temperature,
    suitability,
    factor.optimum,
    factor.spread,
    twoTemp,
    humidity,
    selectedGroup,
    usage,
    peakIndex,
    average,
    focus,
    overlapBefore,
    sharedGroups,
    evidenceCount,
    supply,
    totalDemand,
    shortage,
    allocation,
    overlapA06,
    dominantAfter,
    dominantBefore,
    forage,
    foodScarce,
  ]);

  const resetAll = () => {
    setPreset(1);
    setTemperature(20);
    setTwoTemp(20);
    setHumidity(65);
    setFocus(1);
    setSelectedGroup(2);
    setShowSecond(true);
    setEvidence({});
    setSupply(150);
    setDemandI(100);
    setDemandII(90);
    setShift(0);
    setForage('split');
    setFoodScarce(true);
    setStepIndex(0);
    setAnswers({});
    setHintOpen(false);
    setSaved(false);
  };

  const exportResults = () => {
    const cell = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const rows = [
      ['Bài', 'Quan sát', 'Giá trị'],
      ...metrics.map((metric) => [unit.id, metric.label, metric.value]),
      ...Object.entries(answers).map(([index, value]) => [unit.id, `Trả lời bước ${Number(index) + 1}`, value]),
    ];
    const csv = '\uFEFF' + rows.map((row) => row.map(cell).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `EcoVerse-${unit.id}-ket-qua.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const chartValues = () => {
    if (unit.id === 'A01') return curve;
    if (unit.id === 'A03') return usage;
    return A04_I;
  };

  return (
    <div className={`lesson-workspace ${inspectorOpen ? '' : 'inspector-hidden'}`}>
      <section className="panel zone-sim" aria-label="Khu vực mô phỏng">
        <div className="sim-head">
          <div>
            <span className="eyebrow">
              {unit.id} · MÔ PHỎNG TƯƠNG TÁC
            </span>
            <h2>{unit.title}</h2>
          </div>
          <div className="sim-head-right">
            <span className="data-badge">Dữ liệu: giả định minh hoạ</span>
            <button className="icon-btn" onClick={exportResults} title="Xuất kết quả CSV" aria-label="Xuất kết quả CSV">
              <Download size={16} />
            </button>
          </div>
        </div>

        {unit.id === 'A01' && (
          <div className="sim-body">
            <div className="chip-row" role="group" aria-label="Chọn loài minh hoạ">
              {factorPresets.map((item, index) => (
                <button
                  key={item.id}
                  className={`chip ${preset === index ? 'active' : ''}`}
                  onClick={() => setPreset(index)}
                  aria-pressed={preset === index}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="chart-wrap">
              <div className="chart-heading">
                <div>
                  <strong>Phản ứng theo nhiệt độ</strong>
                  <span>Trục tung: mức độ phù hợp (%)</span>
                </div>
                <span className="mini-tag">Đỉnh mô hình: {factor.optimum} °C</span>
              </div>
              <LineChart
                labels={temps.map((value) => `${value}°`)}
                series={[{ name: 'Mức độ phù hợp', values: curve, color: '#4f7f5c' }]}
                highlightIndex={Math.round((temperature - A01_RANGE[0]) / 5)}
                xAxisLabel="Nhiệt độ (°C)"
                yAxisLabel="Mức độ phù hợp (%)"
                onSelectIndex={(index) => setTemperature(temps[index])}
              />
            </div>
            <p className="scientific-note">
              <Info size={15} />
              Đường cong là mô hình giảng dạy giả định. Giới hạn sinh thái thực tế của mỗi loài phụ thuộc nhiều nhân tố và
              cần dữ liệu thực nghiệm.
            </p>
          </div>
        )}

        {unit.id === 'A02' && (
          <div className="sim-body">
            <div className="dual-charts">
              <div className="mini-chart">
                <div className="chart-heading">
                  <strong>Nhiệt độ</strong>
                  <span className="mini-tag">{twoTemp} °C</span>
                </div>
                <LineChart
                  labels={temps.map((value) => `${value}°`)}
                  series={[
                    {
                      name: 'Phù hợp',
                      values: temps.map((value) => illustrativeResponse(value, 20, 10)),
                      color: '#c8703c',
                    },
                  ]}
                  highlightIndex={Math.round((twoTemp - A01_RANGE[0]) / 5)}
                  xAxisLabel="Nhiệt độ (°C)"
                  yAxisLabel="Mức độ phù hợp (%)"
                  compact
                  onSelectIndex={(index) => setTwoTemp(temps[index])}
                />
              </div>
              <div className="mini-chart">
                <div className="chart-heading">
                  <strong>Độ ẩm</strong>
                  <span className="mini-tag">{humidity}%</span>
                </div>
                <LineChart
                  labels={['0', '25', '50', '65', '80', '100']}
                  series={[
                    {
                      name: 'Phù hợp',
                      values: [0, 25, 50, 65, 80, 100].map((value) => illustrativeResponse(value, 65, 35)),
                      color: '#4b7fa8',
                    },
                  ]}
                  highlightIndex={[0, 25, 50, 65, 80, 100].reduce(
                    (best, value, index, list) =>
                      Math.abs(value - humidity) < Math.abs(list[best] - humidity) ? index : best,
                    0,
                  )}
                  xAxisLabel="Độ ẩm (%)"
                  yAxisLabel="Mức độ phù hợp (%)"
                  compact
                  onSelectIndex={(index) => setHumidity([0, 25, 50, 65, 80, 100][index])}
                />
              </div>
            </div>
            <p className="scientific-note">
              <Info size={15} />
              Hai đồ thị dùng cùng thang đo để so sánh. Mức phù hợp tổ hợp chỉ là minh hoạ nguyên tắc nhiều nhân tố cùng
              tác động.
            </p>
          </div>
        )}

        {(unit.id === 'A03' || unit.id === 'A04') && (
          <div className="sim-body">
            <div className="chart-wrap">
              <div className="chart-heading">
                <div>
                  <strong>Mức độ sử dụng nguồn sống</strong>
                  <span>Chạm vào nhóm để xem chi tiết</span>
                </div>
                {unit.id === 'A04' && (
                  <button className="text-btn" onClick={() => setShowSecond((value) => !value)}>
                    {showSecond ? <EyeOff size={14} /> : <Eye size={14} />}
                    {showSecond ? 'Ẩn loài II' : 'Hiện loài II'}
                  </button>
                )}
              </div>
              <LineChart
                labels={groups.map((group) => `Nhóm ${group}`)}
                series={[
                  { name: 'Loài I', values: unit.id === 'A03' ? usage : A04_I, color: '#4f7f5c' },
                  {
                    name: 'Loài II',
                    values: A04_II,
                    color: '#c8703c',
                    visible: unit.id === 'A04' && showSecond,
                  },
                ]}
                highlightIndex={selectedGroup}
                xAxisLabel="Nhóm nguồn sống"
                yAxisLabel="Mức độ sử dụng (%)"
                onSelectIndex={setSelectedGroup}
              />
              <div className="chart-legend">
                <span>
                  <i className="legend-line green" /> Loài I
                </span>
                {unit.id === 'A04' && showSecond && (
                  <span>
                    <i className="legend-line orange" /> Loài II
                  </span>
                )}
              </div>
            </div>

            {unit.id === 'A04' && (
              <div className="evidence-block">
                <strong>Điều kiện cần kiểm tra trước khi kết luận cạnh tranh</strong>
                <div className="evidence-list">
                  {evidenceItems.map((item) => (
                    <label key={item.key} className="check-row">
                      <input
                        type="checkbox"
                        checked={Boolean(evidence[item.key])}
                        onChange={(event) =>
                          setEvidence((current) => ({ ...current, [item.key]: event.target.checked }))
                        }
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
                <p className={`evidence-verdict ${evidenceCount === 3 ? 'ok' : ''}`}>
                  {evidenceCount === 3
                    ? 'Đã đủ ba điều kiện để xem xét kết luận có cạnh tranh trong tình huống này.'
                    : 'Chồng lấp chỉ là dấu hiệu tiềm năng. Cần thêm bằng chứng về nguồn sống giới hạn và tác động bất lợi.'}
                </p>
              </div>
            )}

            <button className="text-btn" onClick={() => setShowTable((value) => !value)}>
              <BarChart3 size={14} />
              {showTable ? 'Ẩn bảng số liệu' : 'Xem bảng số liệu'}
            </button>
            {showTable && (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Nhóm</th>
                      <th>Loài I</th>
                      {unit.id === 'A04' && <th>Loài II</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {groups.map((group, index) => (
                      <tr key={group}>
                        <td>Nhóm {group}</td>
                        <td>{(unit.id === 'A03' ? usage : A04_I)[index].toFixed(0)}%</td>
                        {unit.id === 'A04' && <td>{A04_II[index].toFixed(0)}%</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="scientific-note">
              <Info size={15} />
              {unit.id === 'A04'
                ? 'Sự chồng lấp ổ sinh thái không tự động chứng minh cạnh tranh.'
                : 'Đường cong sử dụng nguồn sống mô tả cách loài khai thác các nhóm tài nguyên trong mô hình.'}
            </p>
          </div>
        )}

        {unit.id === 'A05' && (
          <div className="sim-body">
            <div className="resource-results">
              {allocation.map((item) => (
                <div key={item.speciesId} className="resource-row">
                  <div className="resource-row-head">
                    <strong>{item.speciesId}</strong>
                    <span>
                      {item.allocated.toFixed(0)}/{item.demand}
                    </span>
                  </div>
                  <div className="meter">
                    <span
                      className={item.unmet > 0 ? 'warn' : ''}
                      style={{ width: `${Math.min(100, (item.allocated / Math.max(1, item.demand)) * 100)}%` }}
                    />
                  </div>
                  <small>{item.unmet > 0 ? `Thiếu ${item.unmet.toFixed(0)} đơn vị nhu cầu` : 'Đáp ứng đủ nhu cầu'}</small>
                </div>
              ))}
            </div>
            <p className="scientific-note">
              <Info size={15} />
              Quy tắc phân bổ theo tỉ lệ nhu cầu chỉ là minh hoạ. Cạnh tranh thực tế còn phụ thuộc cơ chế khai thác và
              điều kiện môi trường.
            </p>
          </div>
        )}

        {unit.id === 'A06' && (
          <div className="sim-body">
            <div className="dual-charts">
              <div className="mini-chart">
                <div className="chart-heading">
                  <strong>Trạng thái ban đầu</strong>
                  <span className="mini-tag">Loài I và loài II</span>
                </div>
                <LineChart
                  labels={foodGroups}
                  series={[
                    { name: 'Loài I', values: A06_I, color: '#4f7f5c' },
                    { name: 'Loài II', values: A06_BEFORE, color: '#c8703c' },
                  ]}
                  xAxisLabel="Nhóm kích thước thức ăn"
                  yAxisLabel="Mức độ sử dụng (%)"
                  compact
                />
              </div>
              <div className="mini-chart">
                <div className="chart-heading">
                  <strong>Sau khi loài II phân hoá</strong>
                  <span className="mini-tag">Mức chồng lấp {overlapA06.toFixed(2)}</span>
                </div>
                <LineChart
                  labels={foodGroups}
                  series={[
                    { name: 'Loài I', values: A06_I, color: '#4f7f5c' },
                    { name: 'Loài II (sau)', values: afterProfile, color: '#c8703c' },
                  ]}
                  xAxisLabel="Nhóm kích thước thức ăn"
                  yAxisLabel="Mức độ sử dụng (%)"
                  compact
                />
              </div>
            </div>
            <div className="chart-legend">
              <span>
                <i className="legend-line green" /> Loài I
              </span>
              <span>
                <i className="legend-line orange" /> Loài II
              </span>
            </div>
            <p className="scientific-note">
              <Info size={15} />
              Dữ liệu giả định để luyện đọc và so sánh biểu đồ, không phải kết quả thực nghiệm.
            </p>
          </div>
        )}

        {unit.id === 'A07' && (
          <div className="sim-body">
            <div className="scenario-card">
              <div className="scenario-species">
                <span className="scenario-icon">
                  <FlaskConical size={18} />
                </span>
                <div>
                  <strong>Hai loài chim cùng kiếm ăn trên một cây</strong>
                  <small>Loài thứ nhất tìm thức ăn ở cành nhỏ, loài thứ hai ở thân cây.</small>
                </div>
              </div>
              <div className="chip-row" role="group" aria-label="Chọn cách khai thác nguồn sống">
                <button
                  className={`chip ${forage === 'same' ? 'active' : ''}`}
                  onClick={() => setForage('same')}
                  aria-pressed={forage === 'same'}
                >
                  Cùng vị trí kiếm ăn
                </button>
                <button
                  className={`chip ${forage === 'split' ? 'active' : ''}`}
                  onClick={() => setForage('split')}
                  aria-pressed={forage === 'split'}
                >
                  Phân tách vị trí
                </button>
              </div>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={foodScarce}
                  onChange={(event) => setFoodScarce(event.target.checked)}
                />
                <span>Nguồn thức ăn đang khan hiếm</span>
              </label>
            </div>
            <div className="scenario-note">
              <strong>Gợi ý lập luận</strong>
              <p>
                {forage === 'same' && foodScarce
                  ? 'Hai loài khai thác cùng một nguồn thức ăn khan hiếm ở cùng vị trí: cần thu thập bằng chứng về tác động bất lợi trước khi kết luận cạnh tranh.'
                  : 'Khi vị trí kiếm ăn hoặc nguồn thức ăn khác nhau, mức chồng lấp giảm và cạnh tranh có thể giảm theo. Hãy nêu bằng chứng cần thu thập để kiểm chứng.'}
              </p>
            </div>
          </div>
        )}
      </section>

      <aside className="panel zone-inspector" aria-label="Bảng điều khiển và kết quả">
        <div className="inspector-head">
          <div>
            <span className="eyebrow">VÙNG 3 · BẢNG ĐIỀU KHIỂN</span>
            <h2>Thao tác &amp; ghi nhận</h2>
          </div>
          <SlidersHorizontal size={18} />
        </div>

        <div className="inspector-section">
          <span className="section-title">Điều khiển mô phỏng</span>

          {unit.id === 'A01' && (
            <div className="control-block">
              <div className="control-row">
                <label htmlFor="temp">
                  <Thermometer size={15} /> Nhiệt độ
                </label>
                <strong>{temperature} °C</strong>
              </div>
              <input
                id="temp"
                type="range"
                min={A01_RANGE[0]}
                max={A01_RANGE[1]}
                step={1}
                value={temperature}
                onChange={(event) => setTemperature(Number(event.target.value))}
              />
              <div className="range-labels">
                <span>{A01_RANGE[0]} °C</span>
                <span>{A01_RANGE[1]} °C</span>
              </div>
              <div className="metric-box">
                <span>Mức độ phù hợp</span>
                <strong>{suitability.toFixed(0)}%</strong>
                <small>{band(suitability)}</small>
              </div>
            </div>
          )}

          {unit.id === 'A02' && (
            <>
              <div className="control-block">
                <div className="control-row">
                  <label htmlFor="two-temp">
                    <Thermometer size={15} /> Nhiệt độ
                  </label>
                  <strong>{twoTemp} °C</strong>
                </div>
                <input
                  id="two-temp"
                  type="range"
                  min={A01_RANGE[0]}
                  max={A01_RANGE[1]}
                  step={1}
                  value={twoTemp}
                  onChange={(event) => setTwoTemp(Number(event.target.value))}
                />
              </div>
              <div className="control-block">
                <div className="control-row">
                  <label htmlFor="humidity">
                    <Droplets size={15} /> Độ ẩm
                  </label>
                  <strong>{humidity}%</strong>
                </div>
                <input
                  id="humidity"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={humidity}
                  onChange={(event) => setHumidity(Number(event.target.value))}
                />
              </div>
            </>
          )}

          {(unit.id === 'A03' || unit.id === 'A04') && (
            <>
              <div className="control-block">
                <div className="control-row">
                  <label htmlFor="focus">Độ tập trung sử dụng</label>
                  <strong>{focus.toFixed(1)}×</strong>
                </div>
                <input
                  id="focus"
                  type="range"
                  min={0.3}
                  max={2.2}
                  step={0.1}
                  value={focus}
                  onChange={(event) => setFocus(Number(event.target.value))}
                />
                <div className="range-labels">
                  <span>Rộng</span>
                  <span>Hẹp</span>
                </div>
              </div>
              <div className="chip-row" role="group" aria-label="Chọn nhóm nguồn sống">
                {groups.map((group, index) => (
                  <button
                    key={group}
                    className={`chip small ${selectedGroup === index ? 'active' : ''}`}
                    onClick={() => setSelectedGroup(index)}
                    aria-pressed={selectedGroup === index}
                  >
                    {group}
                  </button>
                ))}
              </div>
            </>
          )}

          {unit.id === 'A05' && (
            <>
              <div className="control-block">
                <div className="control-row">
                  <label htmlFor="supply">Nguồn sống có sẵn</label>
                  <strong>{supply}</strong>
                </div>
                <input
                  id="supply"
                  type="range"
                  min={40}
                  max={260}
                  step={5}
                  value={supply}
                  onChange={(event) => setSupply(Number(event.target.value))}
                />
              </div>
              <div className="control-block">
                <div className="control-row">
                  <label htmlFor="demand-i">Nhu cầu loài I</label>
                  <strong>{demandI}</strong>
                </div>
                <input
                  id="demand-i"
                  type="range"
                  min={0}
                  max={200}
                  step={5}
                  value={demandI}
                  onChange={(event) => setDemandI(Number(event.target.value))}
                />
              </div>
              <div className="control-block">
                <div className="control-row">
                  <label htmlFor="demand-ii">Nhu cầu loài II</label>
                  <strong>{demandII}</strong>
                </div>
                <input
                  id="demand-ii"
                  type="range"
                  min={0}
                  max={200}
                  step={5}
                  value={demandII}
                  onChange={(event) => setDemandII(Number(event.target.value))}
                />
              </div>
              <p className={`control-note ${shortage > 0 ? 'warn' : ''}`}>
                {shortage > 0
                  ? `Tổng nhu cầu vượt nguồn sống ${shortage} đơn vị — xuất hiện thiếu hụt.`
                  : 'Tổng nhu cầu chưa vượt nguồn sống có sẵn.'}
              </p>
            </>
          )}

          {unit.id === 'A06' && (
            <div className="control-block">
              <div className="control-row">
                <label htmlFor="shift">Dịch chuyển ổ sinh thái của loài II</label>
                <strong>{shift.toFixed(1)}</strong>
              </div>
              <input
                id="shift"
                type="range"
                min={-1.5}
                max={1.5}
                step={0.1}
                value={shift}
                onChange={(event) => setShift(Number(event.target.value))}
              />
              <div className="range-labels">
                <span>Về nhóm nhỏ</span>
                <span>Về nhóm lớn</span>
              </div>
              <p className="control-note">Giá trị 0 tương ứng trạng thái sau phân hoá trong dữ liệu giả định.</p>
            </div>
          )}

          {unit.id === 'A07' && (
            <p className="control-note">Thay đổi tình huống trực tiếp trong khu mô phỏng để thử các lập luận.</p>
          )}

          <div className="control-buttons">
            <button className="btn secondary full" onClick={resetAll}>
              <RotateCcw size={15} /> Đặt lại
            </button>
          </div>
        </div>

        <div className="inspector-section">
          <span className="section-title">
            <BarChart3 size={14} /> Kết quả quan sát
          </span>
          <div className="result-list">
            {metrics.map((metric) => (
              <div key={metric.label} className="result-row">
                <span>{metric.label}</span>
                <strong>{metric.value}</strong>
                {metric.note && <small>{metric.note}</small>}
              </div>
            ))}
          </div>
        </div>

        <LearningGuide
          steps={steps}
          index={stepIndex}
          onIndex={setStepIndex}
          answers={answers}
          onAnswer={(value) => {
            setAnswers((current) => ({ ...current, [stepIndex]: value }));
            setSaved(false);
          }}
          hintOpen={hintOpen}
          onToggleHint={() => setHintOpen((open) => !open)}
          onSave={() => {
            onSave(answers);
            setSaved(true);
          }}
          saved={saved}
        />

        {steps[stepIndex] && <KnowledgePanel text={steps[stepIndex].knowledge} />}

        <div className="inspector-section">
          <span className="section-title">
            <Save size={14} /> Lưu trữ kết quả
          </span>
          <button className="btn primary full" onClick={() => {
            onSave(answers);
            setSaved(true);
          }}>
            <Save size={15} /> {saved ? 'Đã lưu kết quả' : 'Lưu kết quả bài học'}
          </button>
          <p className="control-note">
            Kết quả được lưu trong trình duyệt của bạn (localStorage). Không có dữ liệu nào được gửi lên máy chủ.
          </p>
        </div>
      </aside>

      <span className="chart-source" aria-hidden="true">
        {chartValues().length > 0 ? 'EcoVerse · mô hình giảng dạy' : ''}
      </span>
    </div>
  );
}

export default ModuleExplorer;
