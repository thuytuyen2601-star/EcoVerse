/**
 * Lớp ánh xạ tiến trình học tập của Module A.
 *
 * Module A trước đây có 7 bài (A01–A07) và đã được gộp thành 3 bài. Lớp này
 * quy đổi mọi tiến trình cũ — trong localStorage hoặc trong bảng `attempts` /
 * `attempt_answers` trên Supabase — sang A01–A03 mới mà không gây lỗi trang và
 * không làm mất nội dung học sinh đã viết.
 *
 * Quy tắc gộp:
 *  - A01 ← A01 + A02 cũ (ổ sinh thái một nhân tố + nhiều nhân tố).
 *  - A02 ← A03 + A04 + A05 + A06 cũ (chuỗi 4 nhiệm vụ).
 *  - A03 ← A07 cũ (tổng kết và vận dụng, nay kèm ví dụ bọ rùa sáu đốm).
 */
import type { LearningProgress, SavedAttempt } from '../types';

export const MODULE_A_UNIT_IDS = ['A01', 'A02', 'A03'] as const;
export type ModuleAUnitId = (typeof MODULE_A_UNIT_IDS)[number];

/** Các mã bài cũ có thể còn trong dữ liệu người dùng. */
export const LEGACY_MODULE_A_UNITS = ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07'] as const;

/** Ánh xạ mã bài cũ → mã bài mới. */
export const LEGACY_UNIT_MAP: Record<string, ModuleAUnitId> = {
  A01: 'A01',
  A02: 'A01',
  A03: 'A02',
  A04: 'A02',
  A05: 'A02',
  A06: 'A02',
  A07: 'A03',
};

/** Các bài cũ được gộp vào mỗi bài mới. */
export const LEGACY_SOURCES: Record<ModuleAUnitId, string[]> = {
  A01: ['A01', 'A02'],
  A02: ['A02', 'A03', 'A04', 'A05', 'A06'],
  A03: ['A03', 'A07'],
};

export const MIGRATION_NOTES: Record<ModuleAUnitId, string> = {
  A01: 'A01 mới gộp A01 và A02 cũ.',
  A02: 'A02 mới gộp A03–A06 cũ thành 4 nhiệm vụ nối tiếp.',
  A03: 'A03 mới gộp A07 cũ và thêm ví dụ bọ rùa sáu đốm.',
};

export function isModuleAUnit(unitId: string): unitId is ModuleAUnitId {
  return (MODULE_A_UNIT_IDS as readonly string[]).includes(unitId);
}

/** Quy đổi một mã bài bất kỳ sang bài mới (không thuộc Module A thì giữ nguyên). */
export function migrateUnitId(unitId: string): string {
  const key = unitId.trim().toUpperCase();
  return LEGACY_UNIT_MAP[key] ?? unitId;
}

const ANSWER_KEYS = ['record', 'analyze', 'conclude', 'apply'] as const;

function mergeAnswers(entries: { unitId: string; progress: LearningProgress }[]): LearningProgress['answers'] {
  const answers: LearningProgress['answers'] = { record: '', analyze: '', conclude: '', apply: '' };
  for (const key of ANSWER_KEYS) {
    const parts: string[] = [];
    for (const entry of entries) {
      const value = entry.progress.answers?.[key]?.trim();
      if (!value) continue;
      const tagged = entries.length > 1 ? `[${entry.unitId}] ${value}` : value;
      if (!parts.includes(tagged)) parts.push(tagged);
    }
    answers[key] = parts.join('\n\n');
  }
  return answers;
}

/** Gộp nhiều tiến trình cũ thành một tiến trình cho bài mới. */
export function mergeLearningProgress(entries: { unitId: string; progress: LearningProgress }[]): LearningProgress {
  if (entries.length === 0) {
    return { acknowledged: { mission: false, observe: false }, interactions: 0, answers: { record: '', analyze: '', conclude: '', apply: '' } };
  }
  return {
    acknowledged: {
      mission: entries.some((entry) => entry.progress.acknowledged?.mission),
      observe: entries.some((entry) => entry.progress.acknowledged?.observe),
    },
    // Lấy mức tương tác cao nhất: không tự mở khoá bước chỉ vì gộp bài.
    interactions: Math.max(...entries.map((entry) => entry.progress.interactions ?? 0)),
    answers: mergeAnswers(entries),
  };
}

/** Gộp toàn bộ bản ghi tiến trình cũ thành bản ghi theo 3 bài mới. */
export interface ProgressSummaryEntry {
  completedSteps: number;
  totalSteps: number;
  updatedAt: string;
}

/**
 * Quy đổi bản ghi tiến trình tóm tắt (snapshot của Supabase/bản cục bộ)
 * sang khoá A01–A03 mới, gộp nhiều bài cũ vào cùng một bài bằng cách lấy
 * số bước hoàn thành lớn nhất và mốc cập nhật mới nhất.
 */
export function migrateProgressSummary(
  record: Record<string, ProgressSummaryEntry>,
): Record<string, ProgressSummaryEntry> {
  const next: Record<string, ProgressSummaryEntry> = {};
  for (const [unitId, entry] of Object.entries(record)) {
    const target = migrateUnitId(unitId);
    const existing = next[target];
    if (!existing) {
      next[target] = { ...entry };
      continue;
    }
    next[target] = {
      completedSteps: Math.max(existing.completedSteps, entry.completedSteps),
      totalSteps: Math.max(existing.totalSteps, entry.totalSteps),
      updatedAt: entry.updatedAt > existing.updatedAt ? entry.updatedAt : existing.updatedAt,
    };
  }
  return next;
}

/** Quy đổi toàn bộ bản ghi tiến trình chi tiết sang khoá A01–A03. */
export function migrateProgressRecord(record: Record<string, LearningProgress>): Record<string, LearningProgress> {
  const next: Record<string, LearningProgress> = {};
  for (const [unitId, progress] of Object.entries(record)) {
    if (!isModuleAUnit(migrateUnitId(unitId))) {
      next[unitId] = progress;
      continue;
    }
    const target = migrateUnitId(unitId) as ModuleAUnitId;
    const existing = next[target];
    const entries = existing
      ? [{ unitId: target, progress: existing }, { unitId, progress }]
      : [{ unitId, progress }];
    next[target] = mergeLearningProgress(entries);
  }
  return next;
}

/** Đọc tiến trình của một bài mới, gộp cả các khoá cũ nếu có. */
export function readMigratedProgress(
  unitId: string,
  readRaw: (key: string) => LearningProgress | null,
): LearningProgress | null {
  const sources = isModuleAUnit(unitId) ? LEGACY_SOURCES[unitId] : [unitId];
  const entries: { unitId: string; progress: LearningProgress }[] = [];
  for (const source of sources) {
    const progress = readRaw(source);
    if (progress) entries.push({ unitId: source, progress });
  }
  if (entries.length === 0) return null;
  return mergeLearningProgress(entries);
}

/** Quy đổi một bản ghi kết quả đã lưu. */
export function migrateAttempt(attempt: SavedAttempt): SavedAttempt {
  const target = migrateUnitId(attempt.unitId);
  if (target === attempt.unitId) return attempt;
  return { ...attempt, unitId: target };
}

/**
 * Quy đổi danh sách kết quả đã lưu và gộp các bản ghi cùng bài mới: câu trả lời
 * được giữ lại theo từng bài cũ để không mất nội dung đã viết.
 */
export function migrateAttempts(attempts: SavedAttempt[]): SavedAttempt[] {
  return attempts.map((attempt) => {
    const migrated = migrateAttempt(attempt);
    if (migrated.unitId === attempt.unitId) return attempt;
    const answers: Record<string, string> = {};
    for (const [key, value] of Object.entries(attempt.answers ?? {})) {
      if (typeof value !== 'string' || !value.trim()) continue;
      answers[`${attempt.unitId}.${key}`] = value;
    }
    return { ...migrated, answers };
  });
}

/** Nhãn hiển thị cho người dùng biết bài nào đã được gộp. */
export function migrationLabel(unitId: string): string | null {
  return isModuleAUnit(unitId) ? MIGRATION_NOTES[unitId] : null;
}
