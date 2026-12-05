import { useCallback, useEffect, useState } from 'react';
import type { SimulationDefinition } from '../types';
import { advanceEcological, clampEcologicalTime } from './simulation';

/**
 * Thời gian sinh thái là trạng thái của mô hình (bước rời rạc). Hoạt ảnh chỉ
 * quyết định nhịp vẽ lại và không làm thay đổi quy tắc mô hình.
 */
export function useSimulationClock(definition: SimulationDefinition, enabled: boolean) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setTime(0);
    setPlaying(false);
  }, [definition.unitId]);

  useEffect(() => {
    if (!enabled || !playing) return undefined;
    const timer = window.setInterval(() => {
      setTime((current) => advanceEcological(definition, current));
    }, definition.timing.animation.frameMs);
    return () => window.clearInterval(timer);
  }, [definition, enabled, playing]);

  useEffect(() => {
    if (playing && time >= definition.timing.ecological.horizon) setPlaying(false);
  }, [definition.timing.ecological.horizon, playing, time]);

  const stepForward = useCallback(() => {
    setTime((current) => advanceEcological(definition, current));
  }, [definition]);

  const stepBack = useCallback(() => {
    setTime((current) => advanceEcological(definition, current, -1));
  }, [definition]);

  const setEcologicalTime = useCallback(
    (value: number) => setTime(clampEcologicalTime(definition, value)),
    [definition],
  );

  const reset = useCallback(() => {
    setPlaying(false);
    setTime(0);
  }, []);

  return {
    time,
    playing,
    setTime: setEcologicalTime,
    stepForward,
    stepBack,
    reset,
    togglePlay: () => setPlaying((value) => !value),
    pause: () => setPlaying(false),
    atEnd: time >= definition.timing.ecological.horizon,
  };
}
