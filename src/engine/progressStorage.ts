import type { LearningProgress } from '../types';
import { emptyProgress } from './progress';

const storageKey = (unitId: string) => `ecoverse-progress-${unitId}`;

/** Đọc tiến trình đã lưu; dữ liệu hỏng hoặc thiếu trường được đưa về mặc định. */
export function readStoredProgress(unitId: string): LearningProgress {
  try {
    const raw = globalThis.window?.localStorage?.getItem(storageKey(unitId));
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    const base = emptyProgress();
    return {
      acknowledged: {
        mission: Boolean(parsed.acknowledged?.mission),
        observe: Boolean(parsed.acknowledged?.observe),
      },
      interactions: Number.isFinite(parsed.interactions) ? Number(parsed.interactions) : 0,
      answers: { ...base.answers, ...(parsed.answers ?? {}) },
    };
  } catch {
    return emptyProgress();
  }
}

export function writeStoredProgress(unitId: string, progress: LearningProgress): void {
  try {
    globalThis.window?.localStorage?.setItem(storageKey(unitId), JSON.stringify(progress));
  } catch {
    /* Trình duyệt riêng tư có thể chặn localStorage. */
  }
}

export function clearStoredProgress(unitId: string): void {
  try {
    globalThis.window?.localStorage?.removeItem(storageKey(unitId));
  } catch {
    /* bỏ qua */
  }
}
