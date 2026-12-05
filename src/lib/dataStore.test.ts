import test from 'node:test';
import assert from 'node:assert/strict';
import type { SavedAttempt } from '../types';
import {
  EMPTY_SNAPSHOT,
  canEditContent,
  canManageScienceData,
  checksum,
  compareVersions,
  createAutosave,
  createBackup,
  createShare,
  createSnapshot,
  effectiveAccess,
  restoreBackup,
  revokeShare,
  shareUrl,
  verifyBackup,
} from './dataStore';

const attempt = (unitId: string, createdAt: string): SavedAttempt => ({
  id: `${unitId}-${createdAt}`,
  moduleId: 'A',
  unitId,
  createdAt,
  answers: { observe: 'ghi nhận' },
});

test('checksum ổn định với cùng nội dung và đổi khi dữ liệu đổi', () => {
  const a = createSnapshot([attempt('A01', '2026-01-01T00:00:00.000Z')]);
  const b = createSnapshot([attempt('A01', '2026-01-01T00:00:00.000Z')]);
  assert.equal(checksum(a), checksum(b));
  const c = createSnapshot([attempt('A02', '2026-01-01T00:00:00.000Z')]);
  assert.notEqual(checksum(a), checksum(c));
});

test('bản sao lưu kiểm tra toàn vẹn và chặn khôi phục khi bị sửa', () => {
  const snapshot = createSnapshot([attempt('A01', '2026-01-01T00:00:00.000Z')]);
  const backup = createBackup(snapshot);
  assert.equal(verifyBackup(backup).ok, true);
  assert.deepEqual(restoreBackup(backup).attempts, snapshot.attempts);

  const tampered = { ...backup, snapshot: { ...backup.snapshot, attempts: [] } };
  assert.equal(verifyBackup(tampered).ok, false);
  assert.throws(() => restoreBackup(tampered), /không toàn vẹn/i);
});

test('so sánh hai phiên bản chỉ ra bước hoàn thành và cấu hình đã đổi', () => {
  const older = createSnapshot([], { A01: { completedSteps: 3 } }, { A01: { temp: 20 } });
  const newer = createSnapshot(
    [attempt('A01', '2026-01-02T00:00:00.000Z')],
    { A01: { completedSteps: 8 } },
    { A01: { temp: 32 } },
  );
  const changes = compareVersions(older, newer);
  assert.ok(changes.some((item) => item.unitId === 'A01' && item.field === 'Số bước hoàn thành'));
  assert.ok(changes.some((item) => item.field === 'Cấu hình mô phỏng'));
  assert.ok(changes.some((item) => item.field === 'Số lần ghi nhận kết quả'));
  assert.deepEqual(compareVersions(older, older), []);
});

test('quyền truy cập liên kết chia sẻ phụ thuộc chế độ và vai trò', () => {
  const publicView = createShare('A01', 'public', 'view');
  const linkEdit = createShare('A01', 'link', 'edit');
  const invitedView = createShare('A01', 'invited', 'view');
  const invitedEdit = createShare('A01', 'invited', 'edit');

  assert.equal(effectiveAccess(publicView, 'guest'), 'view');
  assert.equal(effectiveAccess(linkEdit, 'guest'), 'copy');
  assert.equal(effectiveAccess(linkEdit, 'student'), 'edit');
  assert.equal(effectiveAccess(invitedView, 'guest'), 'none');
  assert.equal(effectiveAccess(invitedEdit, 'student'), 'edit');
});

test('thu hồi liên kết chặn mọi truy cập', () => {
  const link = createShare('A03', 'public', 'edit');
  assert.equal(effectiveAccess(link, 'admin'), 'edit');
  const revoked = revokeShare(link);
  assert.ok(revoked.revokedAt);
  assert.equal(effectiveAccess(revoked, 'admin'), 'none');
});

test('liên kết chia sẻ có token duy nhất và URL đầy đủ', () => {
  const first = createShare('A01', 'link', 'view');
  const second = createShare('A01', 'link', 'view');
  assert.notEqual(first.token, second.token);
  assert.match(shareUrl(first), /#\/share\/[a-z0-9]{8,}$/);
});

test('phân quyền chỉnh sửa nội dung và dữ liệu khoa học theo vai trò', () => {
  assert.equal(canEditContent('guest'), false);
  assert.equal(canEditContent('student'), false);
  assert.equal(canEditContent('teacher'), true);
  assert.equal(canEditContent('admin'), true);
  assert.equal(canManageScienceData('student'), false);
  assert.equal(canManageScienceData('teacher'), true);
});

test('tự động lưu phát trạng thái đang lưu rồi đã lưu', async () => {
  const states: string[] = [];
  const controller = createAutosave({
    onState: (state) => states.push(state),
    delayMs: 5,
  });
  const snapshot = createSnapshot([attempt('A04', '2026-01-03T00:00:00.000Z')]);
  controller.schedule(snapshot);
  await controller.flush();
  assert.deepEqual(states, ['saving', 'saved']);
  controller.dispose();
});

test('bản chụp mặc định hợp lệ khi chưa có dữ liệu', () => {
  assert.equal(EMPTY_SNAPSHOT.schemaVersion, 1);
  assert.deepEqual(EMPTY_SNAPSHOT.attempts, []);
  assert.deepEqual(EMPTY_SNAPSHOT.progress, {});
});
