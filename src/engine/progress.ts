/**
 * Quy tắc mở khoá tiến trình 8 bước.
 *
 * Nguyên tắc: học sinh phải tự thao tác và ghi nhận trước khi được xem phần
 * hình thành kiến thức. Không bước nào tự động mở vì người học chỉ kéo thanh
 * trượt mà không ghi lại kết quả.
 */
import type { AnswerKey, LearningProgress, PhaseId } from '../types';

export const PHASE_ORDER: PhaseId[] = [
  'mission',
  'action',
  'observe',
  'record',
  'analyze',
  'conclude',
  'knowledge',
  'apply',
];

export const MIN_RECORD_LENGTH = 20;
export const MIN_ANALYZE_LENGTH = 20;
export const MIN_CONCLUDE_LENGTH = 15;

export function emptyProgress(): LearningProgress {
  return {
    acknowledged: { mission: false, observe: false },
    interactions: 0,
    answers: { record: '', analyze: '', conclude: '', apply: '' },
  };
}

const filled = (value: string | undefined, min: number): boolean => (value ?? '').trim().length >= min;

export function knowledgeUnlocked(progress: LearningProgress): boolean {
  return filled(progress.answers.conclude, MIN_CONCLUDE_LENGTH);
}

export function phaseUnlocked(
  phase: PhaseId,
  progress: LearningProgress,
  minInteractions = 2,
): boolean {
  const requiredInteractions = Math.max(1, minInteractions);
  switch (phase) {
    case 'mission':
      return true;
    case 'action':
      return progress.acknowledged.mission;
    case 'observe':
      return progress.acknowledged.mission && progress.interactions >= 1;
    case 'record':
      return progress.acknowledged.observe && progress.interactions >= requiredInteractions;
    case 'analyze':
      return filled(progress.answers.record, MIN_RECORD_LENGTH);
    case 'conclude':
      return filled(progress.answers.analyze, MIN_ANALYZE_LENGTH);
    case 'knowledge':
      return knowledgeUnlocked(progress);
    case 'apply':
      return knowledgeUnlocked(progress);
    default:
      return false;
  }
}

export function phaseStatus(
  phase: PhaseId,
  progress: LearningProgress,
  minInteractions = 2,
): 'done' | 'current' | 'locked' {
  if (!phaseUnlocked(phase, progress, minInteractions)) return 'locked';
  const index = PHASE_ORDER.indexOf(phase);
  const next = PHASE_ORDER[index + 1];
  if (!next) return 'done';
  return phaseUnlocked(next, progress, minInteractions) ? 'done' : 'current';
}

export function nextLockedPhase(
  progress: LearningProgress,
  minInteractions = 2,
): PhaseId | null {
  return PHASE_ORDER.find((phase) => !phaseUnlocked(phase, progress, minInteractions)) ?? null;
}

export function completedPhaseCount(progress: LearningProgress, minInteractions = 2): number {
  return PHASE_ORDER.filter((phase) => phaseStatus(phase, progress, minInteractions) === 'done').length;
}

export function answerKeyForPhase(phase: PhaseId): AnswerKey | null {
  return phase === 'record' || phase === 'analyze' || phase === 'conclude' || phase === 'apply'
    ? phase
    : null;
}

/** Gợi ý theo mức: mức càng cao càng cụ thể nhưng không cho sẵn đáp án. */
export function hintLevel(progress: LearningProgress): 0 | 1 | 2 | 3 {
  const used = progress.interactions;
  if (used >= 4) return 3;
  if (used >= 2) return 2;
  return 1;
}
