import type { LearningProgress } from '../types';
import { emptyProgress } from './progress';
import { LEGACY_SOURCES, isModuleAUnit, mergeLearningProgress } from './unitMigration';

const storageKey = (unitId: string) => `ecoverse-progress-${unitId}`;

/** Đọc một bản ghi thô; dữ liệu hỏng hoặc thiếu trường được đưa về mặc định. */
function readRaw(unitId: string): LearningProgress | null {
  try {
    const raw = globalThis.window?.localStorage?.getItem(storageKey(unitId));
    if (!raw) return null;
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
    return null;
  }
}

/**
 * Đọc tiến trình đã lưu. Với Module A, tiến trình của các bài cũ (A01–A07)
 * được gộp tự động vào bài mới tương ứng (xem src/engine/unitMigration.ts).
 */
export function readStoredProgress(unitId: string): LearningProgress {
  if (isModuleAUnit(unitId)) {
    const entries: { unitId: string; progress: LearningProgress }[] = [];
    for (const source of LEGACY_SOURCES[unitId]) {
      const progress = readRaw(source);
      if (progress) entries.push({ unitId: source, progress });
    }
    return entries.length === 0 ? emptyProgress() : mergeLearningProgress(entries);
  }
  return readRaw(unitId) ?? emptyProgress();
}

export function writeStoredProgress(unitId: string, progress: LearningProgress): void {
  try {
    globalThis.window?.localStorage?.setItem(storageKey(unitId), JSON.stringify(progress));
  } catch {
    /* Trình duyệt riêng tư có thể chặn localStorage. */
  }
}

/** Xoá tiến trình của bài và của mọi bài cũ đã được gộp vào bài đó. */
export function clearStoredProgress(unitId: string): void {
  try {
    const keys = isModuleAUnit(unitId) ? LEGACY_SOURCES[unitId] : [unitId];
    for (const key of keys) globalThis.window?.localStorage?.removeItem(storageKey(key));
  } catch {
    /* bỏ qua */
  }
}
