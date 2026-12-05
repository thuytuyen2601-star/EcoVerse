import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronRight,
  Lightbulb,
  Lock,
  RotateCcw,
  Save,
} from 'lucide-react';
import type {
  AnswerKey,
  AppMode,
  LearningProgress,
  LearningScript,
  PhaseId,
  TeacherSettings,
} from '../types';
import {
  MIN_ANALYZE_LENGTH,
  MIN_CONCLUDE_LENGTH,
  MIN_RECORD_LENGTH,
  PHASE_ORDER,
  completedPhaseCount,
  knowledgeUnlocked,
  phaseStatus,
  phaseUnlocked,
} from '../engine/progress';

interface Props {
  script: LearningScript;
  progress: LearningProgress;
  teacher: TeacherSettings;
  mode: AppMode;
  saved: boolean;
  onAcknowledge: (phase: 'mission' | 'observe') => void;
  onAnswer: (key: AnswerKey, value: string) => void;
  onReset: () => void;
  onSave: () => void;
}

type WizardId = 'mission' | 'practice' | 'record' | 'insight' | 'apply';

interface WizardStep {
  id: WizardId;
  title: string;
  phases: PhaseId[];
}

/** 5 bước gộp từ 8 pha học tập; mỗi bước chỉ mở khi bước trước đã hoàn thành. */
const WIZARD: WizardStep[] = [
  { id: 'mission', title: 'Nhiệm vụ', phases: ['mission'] },
  { id: 'practice', title: 'Thao tác & quan sát', phases: ['action', 'observe'] },
  { id: 'record', title: 'Ghi nhận', phases: ['record'] },
  { id: 'insight', title: 'Hình thành kiến thức', phases: ['analyze', 'conclude', 'knowledge'] },
  { id: 'apply', title: 'Vận dụng', phases: ['apply'] },
];

const LOCK_MESSAGE: Record<PhaseId, string> = {
  mission: '',
  action: 'Hãy xác nhận bạn đã đọc nhiệm vụ.',
  observe: 'Hãy xác nhận nhiệm vụ và thao tác mô phỏng ít nhất một lần.',
  record: 'Hãy quan sát biểu đồ và thao tác đủ số lần yêu cầu trước khi ghi nhận.',
  analyze: `Hãy ghi nhận kết quả (tối thiểu ${MIN_RECORD_LENGTH} ký tự) trước khi phân tích.`,
  conclude: `Hãy trả lời các câu hỏi phân tích (tối thiểu ${MIN_ANALYZE_LENGTH} ký tự) trước khi rút ra nhận xét.`,
  knowledge: `Hãy viết nhận xét của bạn (tối thiểu ${MIN_CONCLUDE_LENGTH} ký tự) để mở phần hình thành kiến thức.`,
  apply: 'Phần hình thành kiến thức mở sau khi bạn hoàn thành nhận xét.',
};

function phaseLabel(phase: PhaseId): string {
  const labels: Record<PhaseId, string> = {
    mission: 'Nhiệm vụ',
    action: 'Thao tác',
    observe: 'Quan sát',
    record: 'Ghi nhận',
    analyze: 'Phân tích',
    conclude: 'Rút ra nhận xét',
    knowledge: 'Hình thành kiến thức',
    apply: 'Vận dụng',
  };
  return labels[phase];
}

function AnswerBox({
  value,
  onChange,
  placeholder,
  min,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  min: number;
  id: string;
}) {
  const length = value.trim().length;
  return (
    <div className="answer-box">
      <label className="sr-only" htmlFor={id}>
        {placeholder}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={3}
      />
      <span className={`char-count ${length >= min ? 'ok' : ''}`}>
        {length}/{min} ký tự tối thiểu
      </span>
    </div>
  );
}

export default function LearningSteps({
  script,
  progress,
  teacher,
  mode,
  saved,
  onAcknowledge,
  onAnswer,
  onReset,
  onSave,
}: Props) {
  const [revealedHints, setRevealedHints] = useState(0);
  const [openStep, setOpenStep] = useState<WizardId | null>(null);

  const done = useMemo(
    () => completedPhaseCount(progress, script.minInteractions),
    [progress, script.minInteractions],
  );
  const knowledgeReady = knowledgeUnlocked(progress);
  const canSave =
    phaseUnlocked('apply', progress, script.minInteractions) && progress.answers.apply.trim().length >= 15;
  const hintsAllowed = mode === 'discovery' && teacher.guidance;

  const states = WIZARD.map((step) => {
    const statuses = step.phases.map((phase) => phaseStatus(phase, progress, script.minInteractions));
    if (statuses.every((status) => status === 'done')) return 'done' as const;
    if (statuses[0] === 'locked') return 'locked' as const;
    return 'open' as const;
  });
  const currentIndex = Math.max(0, states.findIndex((state) => state !== 'done'));
  const activeId = openStep ?? WIZARD[currentIndex].id;
  const firstLocked = states.findIndex((state) => state === 'locked');

  const renderPhase = (phase: PhaseId) => {
    switch (phase) {
      case 'mission':
        return (
          <>
            <p>{script.mission}</p>
            <button
              className="btn secondary small"
              onClick={() => onAcknowledge('mission')}
              disabled={progress.acknowledged.mission}
            >
              {progress.acknowledged.mission ? 'Đã xác nhận nhiệm vụ' : 'Tôi đã hiểu nhiệm vụ'}
            </button>
          </>
        );
      case 'action':
        return (
          <>
            <p>{script.action}</p>
            <p className="step-note">
              Số thao tác đã thực hiện: <strong>{progress.interactions}</strong>
              {progress.interactions < script.minInteractions
                ? ` · cần ít nhất ${script.minInteractions} thao tác`
                : ' · đã đủ điều kiện ghi nhận'}
            </p>
          </>
        );
      case 'observe':
        return (
          <>
            <ul className="observe-list">
              {script.observe.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <button
              className="btn secondary small"
              onClick={() => onAcknowledge('observe')}
              disabled={progress.acknowledged.observe || progress.interactions < 1}
            >
              {progress.acknowledged.observe
                ? 'Đã xác nhận quan sát'
                : progress.interactions < 1
                  ? 'Hãy thao tác mô phỏng trước'
                  : 'Tôi đã quan sát biểu đồ và số liệu'}
            </button>
          </>
        );
      case 'record':
        return (
          <>
            <p>{script.record}</p>
            <AnswerBox
              id="answer-record"
              value={progress.answers.record}
              onChange={(value) => onAnswer('record', value)}
              placeholder="Ghi lại số liệu/quan sát của bạn trước khi xem giải thích…"
              min={MIN_RECORD_LENGTH}
            />
          </>
        );
      case 'analyze':
        return (
          <>
            <ul className="question-list">
              {script.analyze.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
            <AnswerBox
              id="answer-analyze"
              value={progress.answers.analyze}
              onChange={(value) => onAnswer('analyze', value)}
              placeholder="Trả lời câu hỏi dẫn dắt bằng lập luận của bạn…"
              min={MIN_ANALYZE_LENGTH}
            />
          </>
        );
      case 'conclude':
        return (
          <>
            <p>{script.conclude}</p>
            <AnswerBox
              id="answer-conclude"
              value={progress.answers.conclude}
              onChange={(value) => onAnswer('conclude', value)}
              placeholder="Tự phát biểu nhận xét/quy luật bạn rút ra…"
              min={MIN_CONCLUDE_LENGTH}
            />
          </>
        );
      case 'knowledge':
        return (
          <>
            {!teacher.explanations ? (
              <p className="step-note">
                Giáo viên đang tắt phần giải thích khoa học. Bạn vẫn có thể tiếp tục phần vận dụng.
              </p>
            ) : (
              <div className="knowledge-body">
                <p>{script.knowledge}</p>
                {script.textbook && (
                  <p className="textbook-note">
                    <BookOpen size={14} /> {script.textbook}
                  </p>
                )}
              </div>
            )}
            {!knowledgeReady && <p className="step-locked">Hoàn thành nhận xét để mở nội dung.</p>}
          </>
        );
      case 'apply':
        return (
          <>
            <p>{script.apply}</p>
            <AnswerBox
              id="answer-apply"
              value={progress.answers.apply}
              onChange={(value) => onAnswer('apply', value)}
              placeholder="Vận dụng vào tình huống mới…"
              min={15}
            />
            <div className="step-actions">
              <button className="btn primary small" onClick={onSave} disabled={!canSave}>
                <Save size={14} />
                {saved ? 'Đã lưu kết quả' : 'Lưu kết quả bài học'}
              </button>
              <button
                className="btn ghost small"
                onClick={() => {
                  setOpenStep(null);
                  onReset();
                }}
              >
                <RotateCcw size={14} />
                Làm lại
              </button>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="learning-steps">
      <div className="steps-head">
        <div>
          <span className="eyebrow">NHIỆM VỤ HỌC TẬP</span>
          <h2>
            Bước {Math.min(currentIndex + 1, WIZARD.length)}/{WIZARD.length}
          </h2>
        </div>
        <span className="steps-progress">{done}/8</span>
      </div>

      <div className="steps-bar" aria-hidden="true">
        {PHASE_ORDER.map((phase) => (
          <span
            key={phase}
            className={`steps-bar-seg ${phaseStatus(phase, progress, script.minInteractions)}`}
          />
        ))}
      </div>

      <ol className="wizard-list">
        {WIZARD.map((step, index) => {
          const state = states[index];
          const expanded = activeId === step.id && state !== 'locked';
          return (
            <li key={step.id} className={`wizard-step ${state} ${expanded ? 'expanded' : ''}`}>
              <button
                className="wizard-step-head"
                onClick={() => setOpenStep(step.id)}
                disabled={state === 'locked'}
                aria-expanded={expanded}
              >
                <span className="wizard-index">
                  {state === 'done' ? <Check size={12} /> : index + 1}
                </span>
                <span className="wizard-title">{step.title}</span>
                {state === 'locked' && <Lock size={13} className="wizard-lock" />}
                {state !== 'locked' && <ChevronRight size={14} className="wizard-chev" />}
              </button>

              {expanded && (
                <div className="wizard-step-body">
                  {step.phases.map((phase) => (
                    <div key={phase} className="wizard-phase">
                      {step.phases.length > 1 && (
                        <span className="wizard-phase-label">{phaseLabel(phase)}</span>
                      )}
                      {renderPhase(phase)}
                    </div>
                  ))}
                </div>
              )}

              {state === 'locked' && index === firstLocked && (
                <p className="wizard-lock-msg">{LOCK_MESSAGE[step.phases[0]]}</p>
              )}
            </li>
          );
        })}
      </ol>

      {hintsAllowed && (
        <div className="hint-box compact">
          <div className="hint-head">
            <Lightbulb size={14} />
            <strong>Gợi ý</strong>
            <span className="hint-level">Mức {Math.min(revealedHints, 3)}/3</span>
          </div>
          {revealedHints > 0 && (
            <ul className="hint-list">
              {script.hints.slice(0, revealedHints).map((hint, index) => (
                <li key={hint}>
                  <strong>Mức {index + 1}:</strong> {hint}
                </li>
              ))}
            </ul>
          )}
          <button
            className="link-btn"
            onClick={() => setRevealedHints((value) => Math.min(3, value + 1))}
            disabled={revealedHints >= 3}
          >
            {revealedHints >= 3 ? 'Đã mở hết gợi ý' : 'Mở gợi ý mức tiếp theo'}
          </button>
        </div>
      )}
    </div>
  );
}
