import { useCallback, useEffect, useState } from 'react';
import type { AnswerKey, LearningProgress } from '../types';
import { emptyProgress } from './progress';

const storageKey = (unitId: string) => `ecoverse-progress-${unitId}`;

function readProgress(unitId: string): LearningProgress {
  try {
    const raw = window.localStorage.getItem(storageKey(unitId));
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

/** Tiến trình 8 bước của một bài, được lưu cục bộ để không mất khi tải lại. */
export function useLearningProgress(unitId: string) {
  const [progress, setProgress] = useState<LearningProgress>(() => readProgress(unitId));

  useEffect(() => {
    setProgress(readProgress(unitId));
  }, [unitId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey(unitId), JSON.stringify(progress));
    } catch {
      /* Trình duyệt riêng tư có thể chặn localStorage. */
    }
  }, [progress, unitId]);

  const acknowledge = useCallback((phase: 'mission' | 'observe') => {
    setProgress((current) => ({ ...current, acknowledged: { ...current.acknowledged, [phase]: true } }));
  }, []);

  const addInteraction = useCallback(() => {
    setProgress((current) => ({ ...current, interactions: current.interactions + 1 }));
  }, []);

  const setAnswer = useCallback((key: AnswerKey, value: string) => {
    setProgress((current) => ({ ...current, answers: { ...current.answers, [key]: value } }));
  }, []);

  const reset = useCallback(() => {
    setProgress(emptyProgress());
  }, []);

  return { progress, acknowledge, addInteraction, setAnswer, reset };
}
