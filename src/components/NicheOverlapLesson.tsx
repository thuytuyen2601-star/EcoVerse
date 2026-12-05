import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Lock, RotateCcw, Save } from 'lucide-react';
import type { LessonTask, LessonUnit, SimulationChart, SimulationInputs } from '../types';
import { learningScripts } from '../data/learning';
import { getSimulation, resolveInputs, runSimulation } from '../engine/simulation';
import { MIN_ANALYZE_LENGTH, MIN_RECORD_LENGTH } from '../engine/progress';
import {
  clearTaskProgress,
  emptyTaskState,
  readTaskProgress,
  taskAnswersToRecord,
  writeTaskProgress,
  type TaskAnswerMap,
  type TaskAnswerState,
} from '../engine/taskProgress';
import { A02_SPECIES_I, A02_SPECIES_II_BEFORE, FOOD_GROUPS_A02 } from '../engine/modelsModuleA';
import ChartPanel from './ChartPanel';
import NicheDivergenceDiagram from './NicheDivergenceDiagram';

interface Props {
  unit: LessonUnit;
  onSave: (answers: Record<string, string>) => void;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
}

/** Vùng chồng lấp của hai loài, tính trực tiếp từ dữ liệu ASSUMED của Hình 26.6. */
const OVERLAP_GROUPS = FOOD_GROUPS_A02.map((label, index) => ({
  label,
  speciesI: A02_SPECIES_I[index],
  speciesII: A02_SPECIES_II_BEFORE[index],
}));

function isTaskComplete(task: LessonTask, state: TaskAnswerState): boolean {
  const recordOk = state.record.trim().length >= MIN_RECORD_LENGTH;
  const questionsOk = task.questions.length === 0 || state.analyze.trim().length >= MIN_ANALYZE_LENGTH;
  const situationsOk =
    !task.situations ||
    task.situations.length === 0 ||
    task.situations.every((item) => (state.situations[item.id] ?? '').trim().length >= MIN_RECORD_LENGTH);
  const touchedOk = task.visual !== 'competition' || state.touched;
  return recordOk && questionsOk && situationsOk && touchedOk;
}

export default function NicheOverlapLesson({ unit, onSave, inspectorOpen, onToggleInspector }: Props) {
  const script = learningScripts[unit.id];
  const tasks = script?.tasks ?? [];
  const definition = getSimulation(unit.id);

  const [inputs, setInputs] = useState<SimulationInputs>(() =>
    definition ? resolveInputs(definition) : {},
  );
  const [taskIndex, setTaskIndex] = useState(0);
  const [answers, setAnswers] = useState<TaskAnswerMap>(() => readTaskProgress(unit.id));
  const [saved, setSaved] = useState(false);
  const [overlapOn, setOverlapOn] = useState(true);
  const [situation, setSituation] = useState(() => tasks[2]?.situations?.[0]?.id ?? 'A');

  useEffect(() => {
    writeTaskProgress(unit.id, answers);
  }, [unit.id, answers]);

  const run = useMemo(
    () => (definition ? runSimulation(unit.id, inputs, taskIndex) : null),
    [definition, unit.id, inputs, taskIndex],
  );

  const chartOf = useCallback(
    (id: string): SimulationChart | undefined => run?.charts.find((chart) => chart.id === id),
    [run],
  );

  const task = tasks[taskIndex];
  const state = answers[task?.id ?? ''] ?? emptyTaskState();

  const patch = useCallback((taskId: string, changes: Partial<TaskAnswerState>) => {
    setAnswers((prev) => ({
      ...prev,
      [taskId]: { ...emptyTaskState(), ...prev[taskId], ...changes },
    }));
    setSaved(false);
  }, []);

  const markTouched = useCallback(
    (taskId: string) => {
      setAnswers((prev) => {
        const current = prev[taskId] ?? emptyTaskState();
        if (current.touched) return prev;
        return { ...prev, [taskId]: { ...current, touched: true } };
      });
    },
    [],
  );

  const completedCount = tasks.filter((item) => {
    const itemState = answers[item.id] ?? emptyTaskState();
    return itemState.completed || isTaskComplete(item, itemState);
  }).length;

  const canAdvance = task ? isTaskComplete(task, state) : false;
  const unlocked = (index: number) =>
    index === 0 ||
    tasks.slice(0, index).every((item) => {
      const itemState = answers[item.id] ?? emptyTaskState();
      return itemState.completed || isTaskComplete(item, itemState);
    });

  const finishTask = useCallback(() => {
    if (!task) return;
    if (taskIndex < tasks.length - 1) {
      patch(task.id, { completed: true });
      setTaskIndex((index) => Math.min(index + 1, tasks.length - 1));
      return;
    }
    patch(task.id, { completed: true });
    onSave(taskAnswersToRecord({ ...answers, [task.id]: { ...state, completed: true } }));
    setSaved(true);
  }, [answers, onSave, patch, state, task, taskIndex, tasks.length]);

  const saveResults = useCallback(() => {
    onSave(taskAnswersToRecord(answers));
    setSaved(true);
  }, [answers, onSave]);

  const resetLesson = useCallback(() => {
    clearTaskProgress(unit.id);
    setAnswers({});
    setTaskIndex(0);
    setSaved(false);
    setOverlapOn(true);
    if (definition) setInputs(resolveInputs(definition));
  }, [definition, unit.id]);

  if (!script || !definition || !run || !task) {
    return (
      <section className="lesson-wizard">
        <p className="development-message">Bài học này chưa sẵn sàng.</p>
      </section>
    );
  }

  const supply = Number(inputs.supply ?? 240);
  const dominance = Number(inputs.dominance ?? 0.7);
  const activeSituation = task.situations?.find((item) => item.id === situation) ?? task.situations?.[0];

  return (
    <section className="lesson-wizard">
      <header className="lesson-head">
        <div className="lesson-head-text">
          <p className="breadcrumb">Module A · Ổ sinh thái · Bài gộp A03–A06 cũ</p>
          <h2>{unit.title}</h2>
          <p className="lesson-sub">{unit.subtitle}</p>
        </div>
        <div className="lesson-head-actions">
          <button type="button" className="btn ghost" onClick={onToggleInspector}>
            {inspectorOpen ? 'Ẩn ghi chú khoa học' : 'Ghi chú khoa học'}
          </button>
          <button type="button" className="btn ghost" onClick={resetLesson}>
            <RotateCcw size={14} /> Làm lại
          </button>
          <button type="button" className="btn" onClick={saveResults}>
            <Save size={14} /> Lưu kết quả
          </button>
        </div>
      </header>

      {saved ? (
        <p className="backend-notice">
          Đã lưu kết quả vào tiến trình học tập của bài A02 (không ghi đè dữ liệu Supabase cũ).
        </p>
      ) : null}

      <ol className="task-stepper">
        {tasks.map((item, index) => {
          const itemState = answers[item.id] ?? emptyTaskState();
          const done = itemState.completed || isTaskComplete(item, itemState);
          const open = unlocked(index);
          const active = index === taskIndex;
          return (
            <li
              key={item.id}
              className={`task-step${active ? ' is-active' : ''}${done ? ' is-done' : ''}${
                open ? '' : ' is-locked'
              }`}
            >
              <button
                type="button"
                className="task-step-btn"
                onClick={() => (open ? setTaskIndex(index) : undefined)}
                disabled={!open}
                aria-current={active ? 'step' : undefined}
              >
                <span className="task-step-index">
                  {done ? <Check size={13} /> : open ? index + 1 : <Lock size={12} />}
                </span>
                <span className="task-step-title">{item.title}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="task-progress" role="status">
        Hoàn thành {completedCount}/{tasks.length} nhiệm vụ · Mỗi nhiệm vụ chỉ mở khi nhiệm vụ trước đã có
        nhận xét và câu trả lời.
      </div>

      <article className="task-card">
        <header className="task-card-head">
          <h3>{task.title}</h3>
          <span className="data-badge">{task.dataStatus}</span>
        </header>

        <div className="task-grid">
          <div className="task-block">
            <p className="task-label">Nhiệm vụ</p>
            <p>{task.mission}</p>
            <p className="task-label">Thao tác</p>
            <p>{task.action}</p>
            <p className="task-label">Quan sát</p>
            <ul className="task-observe">
              {task.observe.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="task-visual">
            {task.visual === 'overlap' && chartOf('a02-overlap') ? (
              <>
                <ChartPanel chart={chartOf('a02-overlap')!} hideTechnical={!inspectorOpen} />
                <div className="task-controls">
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => setOverlapOn((value) => !value)}
                  >
                    {overlapOn ? 'Ẩn vùng chồng lấp' : 'Hiện vùng chồng lấp'}
                  </button>
                </div>
                {overlapOn ? (
                  <table className="data-table overlap-table">
                    <caption>Vùng chồng lấp – cùng nhóm kích thước thức ăn (ASSUMED)</caption>
                    <thead>
                      <tr>
                        <th scope="col">Nhóm thức ăn</th>
                        <th scope="col">Loài I (%)</th>
                        <th scope="col">Loài II (%)</th>
                        <th scope="col">Cả hai cùng sử dụng</th>
                      </tr>
                    </thead>
                    <tbody>
                      {OVERLAP_GROUPS.map((row) => (
                        <tr key={row.label}>
                          <td>{row.label}</td>
                          <td>{row.speciesI}</td>
                          <td>{row.speciesII}</td>
                          <td>{row.speciesI > 0 && row.speciesII > 0 ? 'Có' : 'Không'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : null}
              </>
            ) : null}

            {task.visual === 'competition' && chartOf('a02-competition') ? (
              <>
                <ChartPanel chart={chartOf('a02-competition')!} hideTechnical={!inspectorOpen} />
                <div className="task-controls">
                  <label className="control">
                    <span className="control-label">Nguồn sống có sẵn: {supply}</span>
                    <input
                      type="range"
                      min={40}
                      max={400}
                      step={20}
                      value={supply}
                      onChange={(event) => {
                        setInputs((prev) => ({ ...prev, supply: Number(event.target.value) }));
                        markTouched(task.id);
                      }}
                    />
                    <span className="control-help">
                      Kéo xuống mức khan hiếm để thấy khả năng khai thác của mỗi loài bị giảm.
                    </span>
                  </label>
                </div>
                <ul className="task-metrics">
                  {run.metrics.map((metric) => (
                    <li key={metric.label}>
                      <span>{metric.label}</span>
                      <strong>{metric.value}</strong>
                    </li>
                  ))}
                </ul>
                {!state.touched ? (
                  <p className="task-hint">Hãy thao tác thanh nguồn sống ít nhất một lần để mở khoá nhiệm vụ.</p>
                ) : null}
              </>
            ) : null}

            {task.visual === 'compare' && task.situations ? (
              <>
                <div className="situation-tabs" role="tablist" aria-label="Tình huống">
                  {task.situations.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={activeSituation?.id === item.id}
                      className={`situation-tab${activeSituation?.id === item.id ? ' is-active' : ''}`}
                      onClick={() => setSituation(item.id)}
                    >
                      {item.title}
                    </button>
                  ))}
                </div>

                {activeSituation ? (
                  <>
                    <p className="task-hint">{activeSituation.description}</p>

                    {activeSituation.id === 'A' ? (
                      <>
                        {chartOf('a02-exclusion') ? (
                          <ChartPanel chart={chartOf('a02-exclusion')!} hideTechnical={!inspectorOpen} />
                        ) : null}
                        <div className="task-controls">
                          <label className="control">
                            <span className="control-label">
                              Ưu thế khai thác của loài II: {Math.round(dominance * 100)}%
                            </span>
                            <input
                              type="range"
                              min={50}
                              max={95}
                              step={5}
                              value={Math.round(dominance * 100)}
                              onChange={(event) => {
                                setInputs((prev) => ({
                                  ...prev,
                                  dominance: Number(event.target.value) / 100,
                                }));
                                markTouched(task.id);
                              }}
                            />
                            <span className="control-help">
                              Ưu thế càng cao, loài I càng suy giảm nhanh và bị loại khỏi môi trường sống.
                            </span>
                          </label>
                        </div>
                      </>
                    ) : (
                      <div className="compare-charts">
                        {chartOf('a02-before') ? (
                          <ChartPanel chart={chartOf('a02-before')!} hideTechnical={!inspectorOpen} />
                        ) : null}
                        {chartOf('a02-after') ? (
                          <ChartPanel chart={chartOf('a02-after')!} hideTechnical={!inspectorOpen} />
                        ) : null}
                      </div>
                    )}

                    <div className="task-questions">
                      {activeSituation.questions.map((question, index) => (
                        <p key={question} className="task-question">
                          <span className="question-index">{index + 1}.</span> {question}
                        </p>
                      ))}
                      <textarea
                        className="answer-input"
                        rows={4}
                        value={state.situations[activeSituation.id] ?? ''}
                        onChange={(event) =>
                          patch(task.id, {
                            situations: {
                              ...state.situations,
                              [activeSituation.id]: event.target.value,
                            },
                          })
                        }
                        placeholder={`Trả lời cho ${activeSituation.title}…`}
                      />
                      <p className="answer-label">
                        {(state.situations[activeSituation.id] ?? '').trim().length}/{MIN_RECORD_LENGTH} ký tự tối thiểu
                      </p>
                    </div>
                  </>
                ) : null}
              </>
            ) : null}

            {task.visual === 'divergence' ? <NicheDivergenceDiagram dataStatus={task.dataStatus} /> : null}
          </div>
        </div>

        <div className="task-answer">
          <label className="answer-label" htmlFor={`${task.id}-record`}>
            {task.recordPrompt}
          </label>
          <textarea
            id={`${task.id}-record`}
            className="answer-input"
            rows={3}
            value={state.record}
            onChange={(event) => patch(task.id, { record: event.target.value })}
            placeholder="Ghi nhận của em…"
          />
          <p className="answer-label">
            {state.record.trim().length}/{MIN_RECORD_LENGTH} ký tự tối thiểu
          </p>

          {task.questions.length > 0 ? (
            <div className="task-questions">
              {task.questions.map((question, index) => (
                <p key={question} className="task-question">
                  <span className="question-index">{index + 1}.</span> {question}
                </p>
              ))}
              <textarea
                className="answer-input"
                rows={4}
                value={state.analyze}
                onChange={(event) => patch(task.id, { analyze: event.target.value })}
                placeholder="Trả lời các câu hỏi trên…"
              />
              <p className="answer-label">
                {state.analyze.trim().length}/{MIN_ANALYZE_LENGTH} ký tự tối thiểu
              </p>
            </div>
          ) : null}
        </div>

        {state.completed || isTaskComplete(task, state) ? (
          <div className="task-knowledge">
            <p className="task-label">Hình thành kiến thức</p>
            <p>{task.knowledge}</p>
            {task.textbook ? <p className="task-source">{task.textbook}</p> : null}
          </div>
        ) : (
          <p className="task-hint">
            Hoàn thành nhận xét và câu trả lời để mở phần hình thành kiến thức và nhiệm vụ tiếp theo.
          </p>
        )}

        <div className="task-actions">
          <button
            type="button"
            className="btn ghost"
            onClick={() => setTaskIndex((index) => Math.max(0, index - 1))}
            disabled={taskIndex === 0}
          >
            <ChevronLeft size={14} /> Nhiệm vụ trước
          </button>
          <button type="button" className="btn" onClick={finishTask} disabled={!canAdvance}>
            {taskIndex < tasks.length - 1 ? (
              <>
                Hoàn thành nhiệm vụ <ChevronRight size={14} />
              </>
            ) : (
              <>
                Hoàn thành bài học <Check size={14} />
              </>
            )}
          </button>
        </div>
      </article>

      {inspectorOpen ? (
        <aside className="task-science">
          <h4>Ghi chú khoa học</h4>
          <p>
            <strong>Nguồn:</strong> {definition.source}
          </p>
          <p>
            <strong>Phạm vi áp dụng:</strong> {definition.applicability}
          </p>
          <ul className="assumption-list">
            {definition.assumptions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </aside>
      ) : null}
    </section>
  );
}
