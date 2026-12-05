import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PHASE_ORDER,
  MIN_ANALYZE_LENGTH,
  MIN_CONCLUDE_LENGTH,
  MIN_RECORD_LENGTH,
  completedPhaseCount,
  emptyProgress,
  hintLevel,
  knowledgeUnlocked,
  nextLockedPhase,
  phaseStatus,
  phaseUnlocked,
} from './progress.ts';
import type { LearningProgress } from '../types';

const explored = (overrides: Partial<LearningProgress> = {}): LearningProgress => ({
  ...emptyProgress(),
  acknowledged: { mission: true, observe: true },
  interactions: 3,
  ...overrides,
});

test('Tiến trình gồm đúng 8 bước theo thứ tự sư phạm', () => {
  assert.deepEqual(PHASE_ORDER, [
    'mission',
    'action',
    'observe',
    'record',
    'analyze',
    'conclude',
    'knowledge',
    'apply',
  ]);
});

test('Học sinh chỉ mở bước sau khi đã thao tác, quan sát và ghi nhận', () => {
  const start = emptyProgress();
  assert.equal(phaseStatus('mission', start), 'current');
  assert.equal(phaseUnlocked('action', start), false);
  assert.equal(nextLockedPhase(start), 'action');

  const afterMission = { ...start, acknowledged: { mission: true, observe: false } };
  assert.equal(phaseUnlocked('action', afterMission), true);
  assert.equal(phaseUnlocked('observe', afterMission), false, 'chưa thao tác thì chưa quan sát');

  const slidingOnly = explored({ interactions: 5, acknowledged: { mission: true, observe: false } });
  assert.equal(phaseUnlocked('record', slidingOnly), false, 'chỉ kéo thanh trượt chưa đủ để ghi nhận');

  const observed = explored();
  assert.equal(phaseUnlocked('record', observed), true);
  assert.equal(phaseUnlocked('analyze', observed), false, 'phải ghi nhận trước khi phân tích');
});

test('Phần hình thành kiến thức chỉ xuất hiện sau ghi nhận, phân tích và nhận xét', () => {
  const observed = explored();
  assert.equal(knowledgeUnlocked(observed), false);

  const shortRecord = explored({ answers: { ...observed.answers, record: 'ngắn' } });
  assert.equal(phaseUnlocked('analyze', shortRecord), false);

  const recorded = explored({
    answers: { ...observed.answers, record: 'a'.repeat(MIN_RECORD_LENGTH) },
  });
  assert.equal(phaseUnlocked('analyze', recorded), true);
  assert.equal(knowledgeUnlocked(recorded), false);

  const analyzed = {
    ...recorded,
    answers: { ...recorded.answers, analyze: 'b'.repeat(MIN_ANALYZE_LENGTH) },
  };
  assert.equal(phaseUnlocked('conclude', analyzed), true);
  assert.equal(knowledgeUnlocked(analyzed), false, 'chưa rút ra nhận xét thì chưa mở kiến thức');

  const concluded = {
    ...analyzed,
    answers: { ...analyzed.answers, conclude: 'c'.repeat(MIN_CONCLUDE_LENGTH) },
  };
  assert.equal(knowledgeUnlocked(concluded), true);
  assert.equal(phaseStatus('knowledge', concluded), 'current');
  assert.equal(phaseUnlocked('apply', concluded), true);
});

test('Ghi nhận, phân tích và nhận xét được đánh dấu hoàn thành theo nội dung', () => {
  const progress = explored({
    answers: {
      record: 'r'.repeat(MIN_RECORD_LENGTH),
      analyze: 'a'.repeat(MIN_ANALYZE_LENGTH),
      conclude: '',
      apply: '',
    },
  });
  assert.equal(phaseStatus('record', progress), 'done');
  assert.equal(phaseStatus('analyze', progress), 'done');
  assert.equal(phaseStatus('conclude', progress), 'current');
  assert.equal(completedPhaseCount(progress), 5);
});

test('Gợi ý tăng mức theo số thao tác khám phá', () => {
  assert.equal(hintLevel(emptyProgress()), 1);
  assert.equal(hintLevel({ ...emptyProgress(), interactions: 2 }), 2);
  assert.equal(hintLevel({ ...emptyProgress(), interactions: 6 }), 3);
});

test('Tiến trình lưu được sau khi tải lại trang', async () => {
  const store = new Map<string, string>();
  const original = globalThis.window;
  // Mô phỏng localStorage tối thiểu để kiểm tra lớp lưu trữ.
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
        removeItem: (key: string) => store.delete(key),
      },
    },
  });

  try {
    const { readStoredProgress, writeStoredProgress } = await import('./progressStorage.ts');
    const saved = explored({ answers: { ...explored().answers, record: 'dữ liệu đã ghi' } });
    writeStoredProgress('A03', saved);
    assert.deepEqual(readStoredProgress('A03'), saved);
    assert.equal(readStoredProgress('A04').interactions, 0);
  } finally {
    Object.defineProperty(globalThis, 'window', { configurable: true, value: original });
  }
});
