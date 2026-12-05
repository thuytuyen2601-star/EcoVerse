import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  GraduationCap,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { AnswerKey, AppMode, LessonUnit, SimulationInputs, TeacherSettings } from '../types';
import { learningScripts } from '../data/learning';
import { getSimulation, resolveInputs, runSimulation } from '../engine/simulation';
import { useLearningProgress } from '../engine/useLearningProgress';
import { useRunHistory } from '../engine/useRunHistory';
import { useSimulationClock } from '../engine/useSimulationClock';
import ChartPanel from '../components/ChartPanel';
import DataStatusBadge from '../components/DataStatusBadge';
import LearningSteps from '../components/LearningSteps';
import SciencePanel from '../components/SciencePanel';
import InteractionCard from '../components/InteractionCard';
import LifeCycleView from '../components/LifeCycleView';
import EcosystemMap from '../components/EcosystemMap';
import NicheOverlapLesson from '../components/NicheOverlapLesson';
import { getInteraction } from '../data/interactions';
import { STAGES, HOST_PLANTS } from '../data/ladybird';
import { TROPHIC_GROUP_INFO, getEcosystem } from '../data/ecosystems';
import { describeInteractionForUnit } from '../engine/interactions';
import { ecosystemIdForUnit, resourceIndex } from '../engine/ecosystems';
import { A03_HOSTS } from '../engine/modelsModuleA';

interface Props {
  unit: LessonUnit;
  onSave: (answers: Record<string, string>) => void;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
}

interface Control {
  key: string;
  label: string;
  help: string;
  kind: 'range' | 'select' | 'toggle';
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: { value: string; label: string }[];
  advanced?: boolean;
}

const CONTROLS: Record<string, Control[]> = {
  A01: [
    {
      key: 'species',
      label: 'Loài minh hoạ',
      help: 'Mỗi loài có nhiệt độ tối ưu và độ rộng phản ứng khác nhau.',
      kind: 'select',
      options: [
        { value: 'cool', label: 'Loài ưa lạnh' },
        { value: 'temperate', label: 'Loài ôn hoà' },
        { value: 'warm', label: 'Loài ưa ấm' },
      ],
    },
    {
      key: 'temperature',
      label: 'Nhiệt độ',
      help: 'Nhân tố sinh thái đang khảo sát.',
      kind: 'range',
      min: 0,
      max: 40,
      step: 5,
      unit: '°C',
    },
    {
      key: 'humidity',
      label: 'Độ ẩm',
      help: 'Nhân tố thứ hai – dùng để dựng ổ sinh thái chung từ nhiều nhân tố.',
      kind: 'range',
      min: 0,
      max: 100,
      step: 5,
      unit: '%',
    },
  ],
  A02: [
    {
      key: 'supply',
      label: 'Nguồn sống có sẵn',
      help: 'Tổng nguồn sống chia cho hai loài mỗi thế hệ (dùng trong nhiệm vụ 2).',
      kind: 'range',
      min: 40,
      max: 400,
      step: 20,
    },
  ],
  A03: [
    {
      key: 'temperature',
      label: 'Nhiệt độ',
      help: 'Nhân tố vật lý ảnh hưởng trực tiếp đến hoạt động của bọ rùa sáu đốm.',
      kind: 'range',
      min: 0,
      max: 40,
      step: 5,
      unit: '°C',
    },
    {
      key: 'humidity',
      label: 'Độ ẩm',
      help: 'Ảnh hưởng đến tỉ lệ sống và hiệu quả tìm mồi.',
      kind: 'range',
      min: 0,
      max: 100,
      step: 5,
      unit: '%',
    },
    {
      key: 'preyDensity',
      label: 'Mật độ rệp',
      help: 'Nguồn thức ăn của bọ rùa sáu đốm.',
      kind: 'range',
      min: 0,
      max: 100,
      step: 5,
      unit: 'con/cây',
    },
    {
      key: 'host',
      label: 'Cây chủ',
      help: 'Cấu trúc tán lá ảnh hưởng đến hiệu quả tìm mồi.',
      kind: 'select',
      options: Object.entries(A03_HOSTS).map(([value, info]) => ({ value, label: info.label })),
    },
  ],
  A04: [
    {
      key: 'breadthI',
      label: 'Độ rộng ổ loài I',
      help: 'Hệ số mở rộng/thu hẹp phổ sử dụng của loài I.',
      kind: 'range',
      min: 0.4,
      max: 2,
      step: 0.1,
    },
    {
      key: 'breadthII',
      label: 'Độ rộng ổ loài II',
      help: 'Hệ số mở rộng/thu hẹp phổ sử dụng của loài II.',
      kind: 'range',
      min: 0.4,
      max: 2,
      step: 0.1,
      advanced: true,
    },
  ],
  A05: [
    {
      key: 'supply',
      label: 'Nguồn sống có sẵn mỗi thế hệ',
      help: 'Tổng nguồn sống chia cho hai loài trong mỗi thế hệ.',
      kind: 'range',
      min: 40,
      max: 400,
      step: 10,
    },
    {
      key: 'populationI',
      label: 'Kích thước ban đầu loài I',
      help: 'Số cá thể tương đối ở thế hệ 0.',
      kind: 'range',
      min: 0,
      max: 200,
      step: 5,
      advanced: true,
    },
    {
      key: 'populationII',
      label: 'Kích thước ban đầu loài II',
      help: 'Số cá thể tương đối ở thế hệ 0.',
      kind: 'range',
      min: 0,
      max: 200,
      step: 5,
      advanced: true,
    },
  ],
  A06: [],
  A07: [
    {
      key: 'forage',
      label: 'Cách khai thác của hai loài',
      help: 'Hai loài có thể kiếm ăn cùng vị trí hoặc phân tách vị trí trên cây.',
      kind: 'select',
      options: [
        { value: 'split', label: 'Phân tách vị trí kiếm ăn' },
        { value: 'same', label: 'Cùng vị trí kiếm ăn' },
      ],
    },
    {
      key: 'scarcity',
      label: 'Nguồn thức ăn khan hiếm',
      help: 'Điều kiện cần để xem xét kết luận cạnh tranh.',
      kind: 'toggle',
    },
  ],
  B01: interactionControls('B01'),
  B02: interactionControls('B02'),
  B03: interactionControls('B03'),
  C01: [
    { key: 'temperature', label: 'Nhiệt độ', help: 'Ảnh hưởng trực tiếp đến tốc độ phát triển.', kind: 'range', min: 15, max: 36, step: 1, unit: '°C' },
    { key: 'humidity', label: 'Độ ẩm', help: 'Ảnh hưởng đến tỉ lệ sống của trứng và nhộng.', kind: 'range', min: 20, max: 100, step: 5, unit: '%' },
  ],
  C02: [
    { key: 'temperature', label: 'Nhiệt độ', help: 'Điều chỉnh sức ăn của từng giai đoạn.', kind: 'range', min: 15, max: 36, step: 1, unit: '°C' },
    { key: 'preyDensity', label: 'Mật độ rệp trên cây', help: 'Số con rệp có sẵn trên một cây chủ.', kind: 'range', min: 10, max: 300, step: 10, unit: 'con/cây' },
    {
      key: 'stage',
      label: 'Giai đoạn đang xét',
      help: 'Chọn giai đoạn để so sánh sức ăn.',
      kind: 'select',
      options: STAGES.map((stage) => ({ value: stage.id, label: stage.name })),
    },
  ],
  C03: [
    { key: 'temperature', label: 'Nhiệt độ', help: 'Nhiệt độ môi trường quan sát.', kind: 'range', min: 15, max: 36, step: 1, unit: '°C' },
    { key: 'humidity', label: 'Độ ẩm', help: 'Ảnh hưởng đến hiệu quả tìm mồi.', kind: 'range', min: 20, max: 100, step: 5, unit: '%' },
    { key: 'preyDensity', label: 'Mật độ rệp trên cây', help: 'Nguồn thức ăn sẵn có.', kind: 'range', min: 10, max: 300, step: 10, unit: 'con/cây' },
    {
      key: 'host',
      label: 'Cây chủ',
      help: 'Nơi bọ rùa tìm kiếm rệp.',
      kind: 'select',
      options: HOST_PLANTS.map((plant) => ({ value: plant.id, label: plant.name })),
    },
  ],
  D01: ecosystemControls(),
  D02: ecosystemControls(),
  D03: ecosystemControls(),
  D04: ecosystemControls(),
};

/** Điều khiển cho Module B: chọn quan hệ, cường độ tương tác và nguồn sống. */
function interactionControls(unitId: string): Control[] {
  return [
    {
      key: 'relation',
      label: 'Quan hệ đang mô phỏng',
      help: 'Mỗi quan hệ có cơ chế và tác động riêng; chọn để so sánh trực tiếp.',
      kind: 'select',
      options: describeInteractionForUnit(unitId).map((id) => ({
        value: id,
        label: getInteraction(id).name,
      })),
    },
    {
      key: 'intensity',
      label: 'Cường độ tương tác',
      help: 'Mức độ tiếp xúc giữa hai loài; 100% là mức tham chiếu.',
      kind: 'range',
      min: 0,
      max: 200,
      step: 10,
      unit: '%',
    },
    {
      key: 'supply',
      label: 'Nguồn sống sẵn có',
      help: 'Lượng nguồn sống chung mà hai loài cùng sử dụng.',
      kind: 'range',
      min: 40,
      max: 200,
      step: 10,
      unit: '%',
      advanced: true,
    },
  ];
}

/** Điều khiển cho Module D: mùa, áp lực con người và nhóm sinh vật hiển thị. */
function ecosystemControls(): Control[] {
  return [
    {
      key: 'season',
      label: 'Mùa',
      help: 'Mùa khô và mùa mưa làm thay đổi mức sẵn có của nguồn sống.',
      kind: 'select',
      options: [
        { value: 'dry', label: 'Mùa khô' },
        { value: 'rainy', label: 'Mùa mưa' },
      ],
    },
    {
      key: 'pressure',
      label: 'Áp lực con người',
      help: 'Mức khai thác và chia cắt sinh cảnh (0–100%).',
      kind: 'range',
      min: 0,
      max: 100,
      step: 5,
      unit: '%',
    },
    {
      key: 'group',
      label: 'Nhóm sinh vật hiển thị',
      help: 'Lọc danh sách loài theo nhóm dinh dưỡng.',
      kind: 'select',
      options: [
        { value: 'all', label: 'Tất cả nhóm' },
        ...Object.entries(TROPHIC_GROUP_INFO).map(([key, info]) => ({ value: key, label: info.label })),
      ],
    },
  ];
}

const TIME_DRIVEN = new Set([
  'A05',
  'A06',
  'B01',
  'B02',
  'B03',
  'C01',
  'C02',
  'C03',
  'D01',
  'D02',
  'D03',
  'D04',
]);
const MODE_KEY = 'ecoverse-mode';
const TEACHER_KEY = 'ecoverse-teacher-settings';

function readMode(): AppMode {
  try {
    return window.localStorage.getItem(MODE_KEY) === 'science' ? 'science' : 'discovery';
  } catch {
    return 'discovery';
  }
}

function readTeacher(): TeacherSettings {
  try {
    const raw = window.localStorage.getItem(TEACHER_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return {
      guidance: parsed?.guidance !== false,
      explanations: parsed?.explanations !== false,
    };
  } catch {
    return { guidance: true, explanations: true };
  }
}

function nearestIndex(labels: string[], value: number): number {
  let best = 0;
  let bestDiff = Number.POSITIVE_INFINITY;
  labels.forEach((label, index) => {
    const diff = Math.abs(Number(label) - value);
    if (Number.isFinite(diff) && diff < bestDiff) {
      bestDiff = diff;
      best = index;
    }
  });
  return best;
}

export default function ModuleExplorer({ unit, onSave, inspectorOpen, onToggleInspector }: Props) {
  const definition = getSimulation(unit.id);
  const script = learningScripts[unit.id];
  const [mode, setMode] = useState<AppMode>(readMode);
  const [teacher, setTeacher] = useState<TeacherSettings>(readTeacher);
  const [inputs, setInputs] = useState<SimulationInputs>(() =>
    definition ? resolveInputs(definition) : {},
  );
  const [selectedGroup, setSelectedGroup] = useState(0);
  const [saved, setSaved] = useState(false);

  const { progress, acknowledge, addInteraction, setAnswer, reset } = useLearningProgress(unit.id);
  const { runs, saveRun, clearRuns } = useRunHistory(unit.id);
  const timeDriven = TIME_DRIVEN.has(unit.id);
  const clock = useSimulationClock(definition, timeDriven);

  useEffect(() => {
    if (definition) setInputs(resolveInputs(definition));
    setSelectedGroup(0);
    setSaved(false);
  }, [definition, unit.id]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MODE_KEY, mode);
    } catch {
      /* Bỏ qua khi trình duyệt chặn lưu trữ. */
    }
  }, [mode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(TEACHER_KEY, JSON.stringify(teacher));
    } catch {
      /* Bỏ qua khi trình duyệt chặn lưu trữ. */
    }
  }, [teacher]);

  const run = useMemo(
    () => (definition ? runSimulation(unit.id, inputs, clock.time) : null),
    [definition, inputs, clock.time, unit.id],
  );

  const updateInput = useCallback(
    (key: string, value: number | string | boolean) => {
      setInputs((current) => ({ ...current, [key]: value }));
      addInteraction();
    },
    [addInteraction],
  );

  const handleAnswer = useCallback(
    (key: AnswerKey, value: string) => setAnswer(key, value),
    [setAnswer],
  );

  const handleSave = useCallback(() => {
    onSave({ ...progress.answers });
    setSaved(true);
  }, [onSave, progress.answers]);

  if (unit.id === 'A02') {
    return (
      <NicheOverlapLesson
        unit={unit}
        onSave={onSave}
        inspectorOpen={inspectorOpen}
        onToggleInspector={onToggleInspector}
      />
    );
  }

  if (!definition || !run || !script) {
    return (
      <div className="development-view">
        <div className="development-icon">
          <FlaskConical size={30} />
        </div>
        <h2>Mô phỏng đang được hoàn thiện</h2>
        <p>Bài học này chưa có bộ máy mô phỏng tương ứng.</p>
      </div>
    );
  }

  const controls = (CONTROLS[unit.id] ?? []).filter(
    (control) => mode === 'science' || !control.advanced,
  );

  const highlightFor = (chartId: string, labels: string[]): number | undefined => {
    if (chartId === 'a01-response') return nearestIndex(labels, Number(inputs.temperature));
    if (chartId === 'a01-humidity') return nearestIndex(labels, Number(inputs.humidity));
    if (chartId === 'a03-prey') return nearestIndex(labels, Number(inputs.preyDensity));
    if (unit.id === 'A05') return nearestIndex(labels, clock.time);
    return undefined;
  };

  const relationSpecs = unit.id.startsWith('B')
    ? describeInteractionForUnit(unit.id).map((id) => getInteraction(id))
    : [];
  const activeRelation =
    relationSpecs.find((spec) => spec.id === String(inputs.relation)) ?? relationSpecs[0] ?? null;
  const ecosystem = unit.id.startsWith('D') ? getEcosystem(ecosystemIdForUnit(unit.id)) : null;
  const resourceByZone = ecosystem
    ? Object.fromEntries(
        ecosystem.zones.map((zone) => [
          zone.id,
          resourceIndex(ecosystem, zone.id, String(inputs.season ?? 'dry'), Number(inputs.pressure ?? 20)),
        ]),
      )
    : undefined;

  const labView = (
    <>
      {activeRelation && (
        <InteractionCard
          spec={activeRelation}
          options={relationSpecs}
          onSelect={(id) => updateInput('relation', id)}
        />
      )}
      {unit.id.startsWith('C') && (
        <LifeCycleView
          elapsedDays={clock.time}
          activeStage={typeof inputs.stage === 'string' ? inputs.stage : undefined}
          onSelectStage={(id) => updateInput('stage', id)}
        />
      )}
      {ecosystem && <EcosystemMap ecosystem={ecosystem} resourceByZone={resourceByZone} />}
    </>
  );

  return (
    <div className={`lesson-workspace ${inspectorOpen ? '' : 'inspector-hidden'}`}>
      <section className="panel zone-sim" aria-label="Khu vực mô phỏng">
        <div className="sim-head">
          <div className="sim-head-text">
            <span className="eyebrow">
              MODULE {unit.id.charAt(0)} · {unit.id}
            </span>
            <h2>{unit.title}</h2>
            <p>{unit.subtitle}</p>
          </div>
          <div className="sim-head-tools">
            <div className="mode-switch" role="group" aria-label="Chọn chế độ làm việc">
              <button
                className={mode === 'discovery' ? 'active' : ''}
                aria-pressed={mode === 'discovery'}
                onClick={() => setMode('discovery')}
              >
                <GraduationCap size={15} />
                Khám phá
              </button>
              <button
                className={mode === 'science' ? 'active' : ''}
                aria-pressed={mode === 'science'}
                onClick={() => setMode('science')}
              >
                <FlaskConical size={15} />
                Khoa học
              </button>
            </div>
            <button className="btn ghost small" onClick={onToggleInspector} aria-pressed={inspectorOpen}>
              {inspectorOpen ? 'Mở rộng khu mô phỏng' : 'Mở bảng điều khiển'}
            </button>
          </div>
        </div>

        {mode === 'science' && (
        <div className="teacher-switches" aria-label="Công tắc dành cho giáo viên">
          <span className="teacher-label">Giáo viên</span>
          <label className="switch">
            <input
              type="checkbox"
              checked={teacher.guidance}
              onChange={(event) => setTeacher((current) => ({ ...current, guidance: event.target.checked }))}
            />
            <span>Hướng dẫn &amp; gợi ý</span>
          </label>
          <label className="switch">
            <input
              type="checkbox"
              checked={teacher.explanations}
              onChange={(event) =>
                setTeacher((current) => ({ ...current, explanations: event.target.checked }))
              }
            />
            <span>Giải thích khoa học</span>
          </label>
          <span className="teacher-mode">
            Chế độ: <strong>{mode === 'discovery' ? 'Học sinh' : 'Giáo viên / nghiên cứu'}</strong>
          </span>
        </div>
        )}

        <div className="sim-body">
          <div className="sim-controls">
            <div className="controls-head">
              <h3>
                <SlidersHorizontal size={16} /> Điều kiện mô phỏng
              </h3>
              <button
                className="btn ghost small"
                onClick={() => {
                  setInputs(resolveInputs(definition));
                  clock.reset();
                  setSelectedGroup(0);
                }}
              >
                <RotateCcw size={14} />
                Đặt lại
              </button>
            </div>

            {controls.length === 0 && (
              <p className="control-note">
                Bài này chỉ điều khiển bằng thời gian sinh thái. Dùng nút chạy thế hệ bên dưới để xem quá trình
                thay đổi.
              </p>
            )}

            {controls.map((control) => {
              const value = inputs[control.key];
              if (control.kind === 'select') {
                return (
                  <label key={control.key} className="control">
                    <span className="control-label">{control.label}</span>
                    <select
                      value={String(value)}
                      onChange={(event) => updateInput(control.key, event.target.value)}
                    >
                      {control.options?.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <span className="control-help">{control.help}</span>
                  </label>
                );
              }
              if (control.kind === 'toggle') {
                return (
                  <label key={control.key} className="control toggle">
                    <input
                      type="checkbox"
                      checked={Boolean(value)}
                      onChange={(event) => updateInput(control.key, event.target.checked)}
                    />
                    <span className="control-label">{control.label}</span>
                    <span className="control-help">{control.help}</span>
                  </label>
                );
              }
              return (
                <label key={control.key} className="control">
                  <span className="control-label">
                    {control.label}
                    <output>
                      {Number(value)}
                      {control.unit ? ` ${control.unit}` : ''}
                    </output>
                  </span>
                  <input
                    type="range"
                    min={control.min}
                    max={control.max}
                    step={control.step}
                    value={Number(value)}
                    onChange={(event) => updateInput(control.key, Number(event.target.value))}
                  />
                  <span className="control-help">{control.help}</span>
                </label>
              );
            })}

            {timeDriven && (
              <div className="time-controls">
                <div className="time-head">
                  <span className="control-label">
                    Thời gian sinh thái
                    <output>
                      {clock.time} / {clock.horizon} {definition.timing.ecological.unit}
                    </output>
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={definition.timing.ecological.horizon}
                  step={definition.timing.ecological.step}
                  value={clock.time}
                  onChange={(event) => {
                    clock.setTime(Number(event.target.value));
                    addInteraction();
                  }}
                />
                <div className="time-buttons">
                  <button
                    className="btn ghost small"
                    onClick={() => {
                      clock.stepBack();
                      addInteraction();
                    }}
                    disabled={clock.time <= 0}
                  >
                    <ChevronLeft size={14} /> Lùi
                  </button>
                  <button className="btn secondary small" onClick={clock.togglePlay}>
                    {clock.playing ? <Pause size={14} /> : <Play size={14} />}
                    {clock.playing ? 'Tạm dừng' : 'Chạy tự động'}
                  </button>
                  <button
                    className="btn secondary small"
                    onClick={() => {
                      clock.stepForward();
                      addInteraction();
                    }}
                    disabled={clock.atEnd}
                  >
                    Tiến <ChevronRight size={14} />
                  </button>
                </div>
                <p className="control-help">
                  Hoạt ảnh chỉ quyết định nhịp vẽ ({definition.timing.animation.frameMs} ms/khung); kết quả mô
                  hình do bước thời gian sinh thái quyết định.
                </p>
              </div>
            )}

            <div className="metric-list">
              <h3>Số liệu quan sát</h3>
              {run.metrics.map((metric) => (
                <div key={metric.label} className="metric-row">
                  <div>
                    <span className="metric-label">{metric.label}</span>
                    {metric.note && <span className="metric-note">{metric.note}</span>}
                  </div>
                  <div className="metric-value">
                    <strong>{metric.value}</strong>
                    {metric.dataStatus && <DataStatusBadge status={metric.dataStatus} compact />}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="sim-stage">
            {labView}

            <div className={`chart-grid ${run.charts.length > 1 ? 'two' : ''}`}>
              {run.charts.map((chart) => (
                <ChartPanel
                  key={chart.id}
                  chart={chart}
                  highlightIndex={highlightFor(chart.id, chart.labels)}
                  hideTechnical={mode === 'discovery'}
                  onSelectIndex={
                    unit.id === 'A03'
                      ? (index) => {
                          setSelectedGroup(index);
                          addInteraction();
                        }
                      : undefined
                  }
                />
              ))}
            </div>

            {mode === 'science' && (
              <SciencePanel
                definition={definition}
                run={run}
                runs={runs}
                onSaveRun={() => saveRun(run)}
                onClearRuns={clearRuns}
              />
            )}
          </div>
        </div>
      </section>

      <aside className="panel zone-inspector" aria-label="Nhiệm vụ học tập và tiến trình">
        <LearningSteps
          script={script}
          progress={progress}
          teacher={teacher}
          mode={mode}
          saved={saved}
          onAcknowledge={acknowledge}
          onAnswer={handleAnswer}
          onReset={() => {
            reset();
            setSaved(false);
          }}
          onSave={handleSave}
        />
      </aside>
    </div>
  );
}
