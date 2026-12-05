import { useCallback, useEffect, useState } from 'react';
import type { AnswerKey, LearningProgress } from '../types';
import { emptyProgress } from './progress';
import { clearStoredProgress, readStoredProgress, writeStoredProgress } from './progressStorage';

/** Tiến trình 8 bước của một bài, được lưu cục bộ để không mất khi tải lại. */
export function useLearningProgress(unitId: string) {
  const [progress, setProgress] = useState<LearningProgress>(() => readStoredProgress(unitId));

  useEffect(() => {
    setProgress(readStoredProgress(unitId));
  }, [unitId]);

  useEffect(() => {
    writeStoredProgress(unitId, progress);
  }, [progress, unitId]);

  const acknowledge = useCallback((phase: 'mission' | 'observe') => {
    setProgress((current) => ({
      ...current,
      acknowledged: { ...current.acknowledged, [phase]: true },
    }));
  }, []);

  const addInteraction = useCallback(() => {
    setProgress((current) => ({ ...current, interactions: current.interactions + 1 }));
  }, []);

  const setAnswer = useCallback((key: AnswerKey, value: string) => {
    setProgress((current) => ({ ...current, answers: { ...current.answers, [key]: value } }));
  }, []);

  const reset = useCallback(() => {
    clearStoredProgress(unitId);
    setProgress(emptyProgress());
  }, [unitId]);

  return { progress, acknowledge, addInteraction, setAnswer, reset };
}
