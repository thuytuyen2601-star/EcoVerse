import { useCallback, useEffect, useState } from 'react';
import type { SimulationDefinition } from '../types';
import { advanceEcological, clampEcologicalTime } from './simulation';

/**
 * Thời gian sinh thái là trạng thái của mô hình (bước rời rạc). Hoạt ảnh chỉ
 * quyết định nhịp vẽ lại và không làm thay đổi quy tắc mô hình.
 */
export function useSimulationClock(
  definition: SimulationDefinition | null | undefined,
  enabled: boolean,
) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const unitId = definition?.unitId ?? '';
  const frameMs = definition?.timing.animation.frameMs ?? 600;
  const horizon = definition?.timing.ecological.horizon ?? 0;

  useEffect(() => {
    setTime(0);
    setPlaying(false);
  }, [unitId]);

  useEffect(() => {
    if (!definition || !enabled || !playing) return undefined;
    const timer = window.setInterval(() => {
      setTime((current) => advanceEcological(definition, current));
    }, frameMs);
    return () => window.clearInterval(timer);
  }, [definition, enabled, frameMs, playing]);

  useEffect(() => {
    if (playing && time >= horizon) setPlaying(false);
  }, [horizon, playing, time]);

  const stepForward = useCallback(() => {
    if (!definition) return;
    setTime((current) => advanceEcological(definition, current));
  }, [definition]);

  const stepBack = useCallback(() => {
    if (!definition) return;
    setTime((current) => advanceEcological(definition, current, -1));
  }, [definition]);

  const setEcologicalTime = useCallback(
    (value: number) => {
      if (!definition) return;
      setTime(clampEcologicalTime(definition, value));
    },
    [definition],
  );

  const reset = useCallback(() => {
    setPlaying(false);
    setTime(0);
  }, []);

  return {
    time,
    playing,
    horizon,
    setTime: setEcologicalTime,
    stepForward,
    stepBack,
    reset,
    togglePlay: () => setPlaying((value) => !value),
    pause: () => setPlaying(false),
    atEnd: horizon > 0 && time >= horizon,
  };
}
