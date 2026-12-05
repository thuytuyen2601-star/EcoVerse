import test from 'node:test';
import assert from 'node:assert/strict';
import type { LearningProgress, SavedAttempt } from '../types.ts';
import {
  LEGACY_SOURCES,
  mergeLearningProgress,
  migrateAttempts,
  migrateProgressRecord,
  migrateUnitId,
  readMigratedProgress,
} from './unitMigration.ts';

const progress = (overrides: Partial<LearningProgress> = {}): LearningProgress => ({
  acknowledged: { mission: false, observe: false },
  interactions: 0,
  answers: { record: '', analyze: '', conclude: '', apply: '' },
  ...overrides,
});

test('A04–A07 cũ được quy đổi về A02 và A03 mới, mã ngoài Module A giữ nguyên', () => {
  assert.equal(migrateUnitId('A04'), 'A02');
  assert.equal(migrateUnitId('A05'), 'A02');
  assert.equal(migrateUnitId('A06'), 'A02');
  assert.equal(migrateUnitId('A07'), 'A03');
  assert.equal(migrateUnitId('A01'), 'A01');
  assert.equal(migrateUnitId('B01'), 'B01');
});

test('A01 mới đọc được tiến trình của cả A01 và A02 cũ', () => {
  assert.deepEqual(LEGACY_SOURCES.A01, ['A01', 'A02']);
  assert.deepEqual(LEGACY_SOURCES.A02, ['A02', 'A03', 'A04', 'A05', 'A06']);
  assert.deepEqual(LEGACY_SOURCES.A03, ['A03', 'A07']);
});

test('Gộp tiến trình giữ nội dung đã viết và không tự mở khoá bước', () => {
  const merged = mergeLearningProgress([
    {
      unitId: 'A01',
      progress: progress({
        acknowledged: { mission: true, observe: false },
        interactions: 5,
        answers: { record: 'Quan sát nhiệt độ tối ưu', analyze: '', conclude: '', apply: '' },
      }),
    },
    {
      unitId: 'A02',
      progress: progress({
        acknowledged: { mission: false, observe: true },
        interactions: 3,
        answers: { record: 'Độ ẩm ảnh hưởng rõ', analyze: 'Hai nhân tố cùng giới hạn', conclude: '', apply: '' },
      }),
    },
  ]);

  assert.match(merged.answers.record, /Quan sát nhiệt độ tối ưu/);
  assert.match(merged.answers.record, /Độ ẩm ảnh hưởng rõ/);
  assert.match(merged.answers.analyze, /Hai nhân tố cùng giới hạn/);
  assert.equal(merged.interactions, 5, 'lấy mức tương tác cao nhất, không cộng dồn');
  assert.equal(merged.acknowledged.mission, true);
  assert.equal(merged.acknowledged.observe, true);
});

test('Bản ghi tiến trình cũ được quy đổi sang khoá A01–A03', () => {
  const migrated = migrateProgressRecord({
    A01: progress({ answers: { record: 'a01', analyze: '', conclude: '', apply: '' } }),
    A04: progress({ answers: { record: 'a04', analyze: '', conclude: '', apply: '' } }),
    A06: progress({ answers: { record: 'a06', analyze: '', conclude: '', apply: '' } }),
    A07: progress({ answers: { record: 'a07', analyze: '', conclude: '', apply: '' } }),
    B01: progress({ answers: { record: 'b01', analyze: '', conclude: '', apply: '' } }),
  });

  assert.deepEqual(Object.keys(migrated).sort(), ['A01', 'A02', 'A03', 'B01']);
  assert.match(migrated.A02.answers.record, /a04/);
  assert.match(migrated.A02.answers.record, /a06/);
  assert.equal(migrated.A03.answers.record, 'a07');
  assert.equal(migrated.B01.answers.record, 'b01', 'bài ngoài Module A không bị đụng tới');
});

test('readMigratedProgress gộp mọi khoá cũ của bài mới', () => {
  const store: Record<string, LearningProgress> = {
    A03: progress({ answers: { record: 'chồng lấp', analyze: '', conclude: '', apply: '' } }),
    A06: progress({ answers: { record: 'phân li', analyze: '', conclude: '', apply: '' } }),
  };
  const merged = readMigratedProgress('A02', (key) => store[key] ?? null);
  assert.ok(merged);
  assert.match(merged.answers.record, /chồng lấp/);
  assert.match(merged.answers.record, /phân li/);
  assert.equal(readMigratedProgress('A01', () => null), null);
});

test('Kết quả đã lưu (attempts) được quy đổi và giữ câu trả lời', () => {
  const attempts: SavedAttempt[] = [
    {
      id: '1',
      moduleId: 'A',
      unitId: 'A05',
      createdAt: '2026-01-01T00:00:00.000Z',
      answers: { record: 'cạnh tranh', analyze: 'nguồn sống giới hạn' },
    },
    {
      id: '2',
      moduleId: 'B',
      unitId: 'B01',
      createdAt: '2026-01-02T00:00:00.000Z',
      answers: { record: 'giữ nguyên' },
    },
  ];

  const migrated = migrateAttempts(attempts);
  assert.equal(migrated[0].unitId, 'A02');
  assert.equal(migrated[0].answers['A05.record'], 'cạnh tranh');
  assert.equal(migrated[0].answers['A05.analyze'], 'nguồn sống giới hạn');
  assert.equal(migrated[1].unitId, 'B01');
  assert.equal(migrated[1].answers.record, 'giữ nguyên');
});
