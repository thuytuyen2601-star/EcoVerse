/**
 * Lưu tiến trình theo từng nhiệm vụ của chuỗi nhiệm vụ nối tiếp (A02).
 *
 * Mỗi nhiệm vụ giữ nội dung học sinh đã viết, các câu trả lời tình huống và
 * trạng thái hoàn thành. Bản ghi tách khỏi `LearningProgress` 8 bước để chuỗi
 * nhiệm vụ không mở khoá nhầm các bước của bài khác.
 */
import type { LearningProgress } from '../types';

export interface TaskAnswerState {
  record: string;
  analyze: string;
  /** Câu trả lời riêng cho từng tình huống (id tình huống → nội dung). */
  situations: Record<string, string>;
  /** Học sinh đã thao tác trên mô phỏng của nhiệm vụ này chưa. */
  touched: boolean;
  completed: boolean;
}

export type TaskAnswerMap = Record<string, TaskAnswerState>;

const KEY_PREFIX = 'ecoverse-task-progress:';
const LEGACY_KEY_PREFIX = 'eco-lab-task-progress:';

export const emptyTaskState = (): TaskAnswerState => ({
  record: '',
  analyze: '',
  situations: {},
  touched: false,
  completed: false,
});

export function readTaskProgress(unitId: string): TaskAnswerMap {
  if (typeof localStorage === 'undefined') return {};
  for (const key of [`${KEY_PREFIX}${unitId}`, `${LEGACY_KEY_PREFIX}${unitId}`]) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as TaskAnswerMap;
      if (!parsed || typeof parsed !== 'object') continue;
      const next: TaskAnswerMap = {};
      for (const [taskId, value] of Object.entries(parsed)) {
        if (!value || typeof value !== 'object') continue;
        next[taskId] = {
          ...emptyTaskState(),
          ...value,
          situations: typeof value.situations === 'object' && value.situations ? value.situations : {},
        };
      }
      return next;
    } catch {
      // Dữ liệu hỏng: bỏ qua để trang không lỗi.
    }
  }
  return {};
}

export function writeTaskProgress(unitId: string, map: TaskAnswerMap): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(`${KEY_PREFIX}${unitId}`, JSON.stringify(map));
  } catch {
    // Hết dung lượng hoặc bị chặn: không làm hỏng luồng học.
  }
}

export function clearTaskProgress(unitId: string): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(`${KEY_PREFIX}${unitId}`);
    localStorage.removeItem(`${LEGACY_KEY_PREFIX}${unitId}`);
  } catch {
    // Bỏ qua.
  }
}

/** Quy đổi tiến trình nhiệm vụ sang bản ghi kết quả đã lưu (attempts). */
export function taskAnswersToRecord(map: TaskAnswerMap): Record<string, string> {
  const record: Record<string, string> = {};
  for (const [taskId, state] of Object.entries(map)) {
    if (state.record.trim()) record[`${taskId}.record`] = state.record.trim();
    if (state.analyze.trim()) record[`${taskId}.analyze`] = state.analyze.trim();
    for (const [situationId, value] of Object.entries(state.situations)) {
      if (value.trim()) record[`${taskId}.situation.${situationId}`] = value.trim();
    }
  }
  return record;
}

/** Tiến trình tổng hợp để lưu vào bảng `attempts` / `attempt_answers`. */
export function taskAnswersToLearningProgress(map: TaskAnswerMap): LearningProgress {
  const states = Object.values(map);
  const record = states.map((state) => state.record.trim()).filter(Boolean).join('\n\n');
  const analyze = states.map((state) => state.analyze.trim()).filter(Boolean).join('\n\n');
  const situations = states
    .flatMap((state) => Object.values(state.situations))
    .map((value) => value.trim())
    .filter(Boolean)
    .join('\n\n');
  return {
    acknowledged: { mission: states.length > 0, observe: states.some((state) => state.touched) },
    interactions: states.filter((state) => state.touched).length,
    answers: {
      record,
      analyze: [analyze, situations].filter(Boolean).join('\n\n'),
      conclude: '',
      apply: '',
    },
  };
}
