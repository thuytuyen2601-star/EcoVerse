import { CheckCircle2, ChevronLeft, ChevronRight, Lightbulb, Save } from 'lucide-react';
import type { LearningStep } from '../types';

interface Props {
  steps: LearningStep[];
  index: number;
  onIndex: (index: number) => void;
  answers: Record<number, string>;
  onAnswer: (value: string) => void;
  hintOpen: boolean;
  onToggleHint: () => void;
  onSave: () => void;
  saved: boolean;
}

export default function LearningGuide({
  steps,
  index,
  onIndex,
  answers,
  onAnswer,
  hintOpen,
  onToggleHint,
  onSave,
  saved,
}: Props) {
  if (steps.length === 0) {
    return (
      <div className="learning-card">
        <div className="learning-head">
          <strong>Nhiệm vụ học tập</strong>
        </div>
        <p className="control-note">Bài học này chưa có nhiệm vụ học tập được phát hành.</p>
      </div>
    );
  }

  const step = steps[index] ?? steps[0];
  const completed = steps.every((_, position) => (answers[position] ?? '').trim().length > 0);

  return (
    <div className="learning-card">
      <div className="learning-head">
        <strong>Nhiệm vụ học tập</strong>
        <span className="step-counter">
          Bước {index + 1}/{steps.length}
        </span>
      </div>

      <div className="step-track" role="tablist" aria-label="Các bước học tập">
        {steps.map((item, position) => (
          <button
            key={item.title}
            role="tab"
            aria-selected={position === index}
            aria-label={`Bước ${position + 1}: ${item.title}`}
            className={`step-dot ${position === index ? 'active' : ''} ${
              (answers[position] ?? '').trim() ? 'done' : ''
            }`}
            onClick={() => onIndex(position)}
          />
        ))}
      </div>

      <h3 className="task-title">{step.title}</h3>
      <p className="task-prompt">{step.prompt}</p>

      <label className="answer-label" htmlFor="answer">
        Ghi nhận của em
      </label>
      <textarea
        id="answer"
        className="answer-input"
        rows={3}
        value={answers[index] ?? ''}
        onChange={(event) => onAnswer(event.target.value)}
        placeholder="Viết quan sát hoặc kết luận của em…"
      />

      <button className="text-btn" onClick={onToggleHint} aria-expanded={hintOpen}>
        <Lightbulb size={14} /> {hintOpen ? 'Ẩn gợi ý' : 'Xem gợi ý'}
      </button>
      {hintOpen && <p className="hint-box">{step.hint}</p>}

      <div className="learning-actions">
        <button className="btn ghost" onClick={() => onIndex(Math.max(0, index - 1))} disabled={index === 0}>
          <ChevronLeft size={15} /> Trước
        </button>
        <button
          className="btn ghost"
          onClick={() => onIndex(Math.min(steps.length - 1, index + 1))}
          disabled={index === steps.length - 1}
        >
          Sau <ChevronRight size={15} />
        </button>
      </div>

      <button className="btn primary full" onClick={onSave}>
        {saved ? <CheckCircle2 size={15} /> : <Save size={15} />}
        {saved ? 'Đã lưu kết quả' : 'Lưu kết quả bài học'}
      </button>
      {!completed && <p className="control-note">Ghi nhận đủ {steps.length} bước để hoàn thành nhiệm vụ.</p>}
      {completed && <p className="complete-note">Đã ghi nhận đủ các bước của nhiệm vụ.</p>}
    </div>
  );
}
