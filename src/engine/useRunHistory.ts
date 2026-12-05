import { useCallback, useEffect, useState } from 'react';
import type { SimulationRun } from '../types';

const MAX_RUNS = 6;
const storageKey = (unitId: string) => `ecoverse-runs-${unitId}`;

function readRuns(unitId: string): SimulationRun[] {
  try {
    const raw = window.localStorage.getItem(storageKey(unitId));
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? (parsed as SimulationRun[]).slice(0, MAX_RUNS) : [];
  } catch {
    return [];
  }
}

/** Các lần chạy đã lưu để so sánh trong chế độ Khoa học. */
export function useRunHistory(unitId: string) {
  const [runs, setRuns] = useState<SimulationRun[]>(() => readRuns(unitId));

  useEffect(() => {
    setRuns(readRuns(unitId));
  }, [unitId]);

  const persist = useCallback(
    (next: SimulationRun[]) => {
      setRuns(next);
      try {
        window.localStorage.setItem(storageKey(unitId), JSON.stringify(next));
      } catch {
        /* Bỏ qua khi trình duyệt chặn lưu trữ. */
      }
    },
    [unitId],
  );

  const saveRun = useCallback(
    (run: SimulationRun) => {
      setRuns((current) => {
        const next = [run, ...current].slice(0, MAX_RUNS);
        try {
          window.localStorage.setItem(storageKey(unitId), JSON.stringify(next));
        } catch {
          /* Bỏ qua khi trình duyệt chặn lưu trữ. */
        }
        return next;
      });
    },
    [unitId],
  );

  const clearRuns = useCallback(() => persist([]), [persist]);

  return { runs, saveRun, clearRuns };
}
