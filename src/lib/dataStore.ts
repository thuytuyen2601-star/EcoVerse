/**
 * Lớp dữ liệu EcoVerse.
 *
 * Mọi thao tác lưu trữ đi qua module này để:
 *  - dùng Supabase khi đã cấu hình (đồng bộ nhiều thiết bị, RLS),
 *  - quay về lưu cục bộ khi chưa cấu hình hoặc mất mạng,
 *  - không bao giờ ghi đè dữ liệu mới hơn bằng dữ liệu cũ,
 *  - cung cấp lịch sử phiên bản, sao lưu có kiểm tra toàn vẹn và liên kết chia sẻ.
 */
import { isSupabaseConfigured, supabase } from './supabaseClient';
import type { SavedAttempt } from '../types';
import { migrateAttempts, migrateProgressSummary } from '../engine/unitMigration';

export type Role = 'guest' | 'student' | 'teacher' | 'admin';
export type SaveState = 'idle' | 'saving' | 'saved' | 'error' | 'offline';
export type BackendKind = 'supabase' | 'local';
export type ShareVisibility = 'public' | 'link' | 'invited';
export type SharePermission = 'view' | 'copy' | 'edit';
export type EffectiveAccess = 'none' | 'view' | 'copy' | 'edit';

export const ROLE_LABELS: Record<Role, string> = {
  guest: 'Khách truy cập',
  student: 'Học sinh',
  teacher: 'Giáo viên',
  admin: 'Quản trị viên',
};

export const VISIBILITY_LABELS: Record<ShareVisibility, string> = {
  public: 'Công khai',
  link: 'Chỉ người có liên kết',
  invited: 'Chỉ người được mời',
};

export const PERMISSION_LABELS: Record<SharePermission, string> = {
  view: 'Chỉ xem',
  copy: 'Sao chép bản độc lập',
  edit: 'Chỉnh sửa',
};

export const BACKEND_LABEL: Record<BackendKind, string> = {
  supabase: 'Supabase',
  local: 'Lưu cục bộ trên thiết bị',
};

export interface WorkspaceSnapshot {
  schemaVersion: number;
  savedAt: string;
  attempts: SavedAttempt[];
  progress: Record<string, { completedSteps: number; totalSteps: number; updatedAt: string }>;
  configs: Record<string, Record<string, string | number>>;
}

export interface VersionEntry {
  id: string;
  label: string;
  author: string;
  createdAt: string;
  snapshot: WorkspaceSnapshot;
}

export interface BackupRecord {
  id: string;
  createdAt: string;
  checksum: string;
  snapshot: WorkspaceSnapshot;
}

export interface ShareLink {
  id: string;
  unitId: string;
  token: string;
  visibility: ShareVisibility;
  permission: SharePermission;
  createdAt: string;
  revokedAt: string | null;
}

export const EMPTY_SNAPSHOT: WorkspaceSnapshot = {
  schemaVersion: 1,
  savedAt: new Date(0).toISOString(),
  attempts: [],
  progress: {},
  configs: {},
};

const LOCAL_KEYS = {
  workspace: 'ecoverse-workspace',
  versions: 'ecoverse-versions',
  backups: 'ecoverse-backups',
  shares: 'ecoverse-shares',
} as const;

const MAX_VERSIONS = 40;
const MAX_BACKUPS = 20;

const randomId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const canUseStorage = (): boolean => {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage);
  } catch {
    return false;
  }
};

function readLocal<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal(key: string, value: unknown): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Chế độ riêng tư có thể chặn localStorage; khi đó EcoVerse chạy không lưu. */
  }
}

/** Tạo bản chụp dữ liệu người học từ các mảnh hiện có. */
export function createSnapshot(
  attempts: SavedAttempt[],
  progress: WorkspaceSnapshot['progress'] = {},
  configs: WorkspaceSnapshot['configs'] = {},
): WorkspaceSnapshot {
  return {
    schemaVersion: 1,
    savedAt: new Date().toISOString(),
    attempts: [...attempts],
    progress: { ...progress },
    configs: { ...configs },
  };
}

/** FNV-1a 32-bit: đủ để phát hiện bản sao lưu bị sửa hoặc hỏng khi tải lại. */
export function checksum(value: unknown): string {
  const text = JSON.stringify(value);
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function createBackup(snapshot: WorkspaceSnapshot): BackupRecord {
  return {
    id: randomId(),
    createdAt: new Date().toISOString(),
    checksum: checksum(snapshot),
    snapshot,
  };
}

export function verifyBackup(backup: BackupRecord): { ok: boolean; expected: string; actual: string } {
  const actual = checksum(backup.snapshot);
  return { ok: actual === backup.checksum, expected: backup.checksum, actual };
}

export function restoreBackup(backup: BackupRecord): WorkspaceSnapshot {
  const result = verifyBackup(backup);
  if (!result.ok) {
    throw new Error(
      `Bản sao lưu không toàn vẹn: checksum ghi ${result.expected}, tính lại ${result.actual}.`,
    );
  }
  return backup.snapshot;
}

/** So sánh hai phiên bản: liệt kê thay đổi theo từng bài học. */
export function compareVersions(
  older: WorkspaceSnapshot,
  newer: WorkspaceSnapshot,
): { unitId: string; field: string; before: string; after: string }[] {
  const changes: { unitId: string; field: string; before: string; after: string }[] = [];
  const units = new Set([
    ...Object.keys(older.progress),
    ...Object.keys(newer.progress),
    ...Object.keys(older.configs),
    ...Object.keys(newer.configs),
  ]);
  for (const unitId of [...units].sort()) {
    const beforeProgress = older.progress[unitId];
    const afterProgress = newer.progress[unitId];
    if ((beforeProgress?.completedSteps ?? 0) !== (afterProgress?.completedSteps ?? 0)) {
      changes.push({
        unitId,
        field: 'Số bước hoàn thành',
        before: String(beforeProgress?.completedSteps ?? 0),
        after: String(afterProgress?.completedSteps ?? 0),
      });
    }
    const beforeConfig = JSON.stringify(older.configs[unitId] ?? {});
    const afterConfig = JSON.stringify(newer.configs[unitId] ?? {});
    if (beforeConfig !== afterConfig) {
      changes.push({ unitId, field: 'Cấu hình mô phỏng', before: beforeConfig, after: afterConfig });
    }
  }
  const beforeAnswers = older.attempts.length;
  const afterAnswers = newer.attempts.length;
  if (beforeAnswers !== afterAnswers) {
    changes.push({
      unitId: '—',
      field: 'Số lần ghi nhận kết quả',
      before: String(beforeAnswers),
      after: String(afterAnswers),
    });
  }
  return changes;
}

/** Quyền truy cập theo liên kết chia sẻ và vai trò người xem. */
export function effectiveAccess(link: ShareLink, role: Role): EffectiveAccess {
  if (link.revokedAt) return 'none';
  if (link.visibility === 'invited' && role === 'guest') return 'none';
  if (link.visibility === 'link' && role === 'guest' && link.permission === 'edit') return 'copy';
  return link.permission;
}

export function canEditContent(role: Role): boolean {
  return role === 'teacher' || role === 'admin';
}

export function canManageScienceData(role: Role): boolean {
  return role === 'teacher' || role === 'admin';
}

export function shareUrl(link: ShareLink): string {
  const base = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
  return `${base}#/share/${link.token}`;
}

export function createShare(
  unitId: string,
  visibility: ShareVisibility,
  permission: SharePermission,
): ShareLink {
  return {
    id: randomId(),
    unitId,
    token: randomId().replaceAll('-', '').slice(0, 16),
    visibility,
    permission,
    createdAt: new Date().toISOString(),
    revokedAt: null,
  };
}

export function revokeShare(link: ShareLink): ShareLink {
  return { ...link, revokedAt: new Date().toISOString() };
}

export interface LoadResult {
  snapshot: WorkspaceSnapshot | null;
  backend: BackendKind;
  error?: string;
}

/**
 * Quy đổi dữ liệu đã lưu về cấu trúc Module A mới (A01–A03) trước khi dùng.
 * Áp dụng cho cả bản ghi trên Supabase lẫn bản cục bộ, nên tiến trình cũ
 * (A01–A07) vẫn đọc được và không gây lỗi trang.
 */
function migrateSnapshot(snapshot: WorkspaceSnapshot | null): WorkspaceSnapshot | null {
  if (!snapshot) return snapshot;
  return {
    ...snapshot,
    attempts: migrateAttempts(snapshot.attempts ?? []),
    progress: migrateProgressSummary(snapshot.progress ?? {}),
  };
}

/** Đọc dữ liệu: ưu tiên Supabase, quay về cục bộ nếu chưa cấu hình hoặc lỗi. */
export async function loadWorkspace(): Promise<LoadResult> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('workspaces')
        .select('snapshot, updated_at')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (data?.snapshot) {
        return { snapshot: migrateSnapshot(data.snapshot as WorkspaceSnapshot), backend: 'supabase' };
      }
      return { snapshot: null, backend: 'supabase' };
    } catch (error) {
      return {
        snapshot: migrateSnapshot(readLocal<WorkspaceSnapshot | null>(LOCAL_KEYS.workspace, null)),
        backend: 'local',
        error: error instanceof Error ? error.message : 'Không đọc được Supabase',
      };
    }
  }
  return {
    snapshot: migrateSnapshot(readLocal<WorkspaceSnapshot | null>(LOCAL_KEYS.workspace, null)),
    backend: 'local',
  };
}

/** Lưu dữ liệu, không ghi đè bản mới hơn bằng bản cũ. */
export async function saveWorkspace(
  snapshot: WorkspaceSnapshot,
): Promise<{ backend: BackendKind; state: SaveState; message?: string }> {
  const stored = readLocal<WorkspaceSnapshot | null>(LOCAL_KEYS.workspace, null);
  if (stored && new Date(stored.savedAt).getTime() > new Date(snapshot.savedAt).getTime()) {
    return {
      backend: 'local',
      state: 'error',
      message: 'Thiết bị đang có bản mới hơn; không ghi đè để tránh mất dữ liệu.',
    };
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { data: auth } = await supabase.auth.getUser();
      const ownerId = auth.user?.id;
      if (!ownerId) throw new Error('Chưa đăng nhập Supabase');
      const { error } = await supabase.from('workspaces').upsert(
        { owner_id: ownerId, snapshot, updated_at: snapshot.savedAt },
        { onConflict: 'owner_id' },
      );
      if (error) throw new Error(error.message);
      writeLocal(LOCAL_KEYS.workspace, snapshot);
      return { backend: 'supabase', state: 'saved' };
    } catch (error) {
      writeLocal(LOCAL_KEYS.workspace, snapshot);
      return {
        backend: 'local',
        state: 'offline',
        message: error instanceof Error ? error.message : 'Mất kết nối Supabase, đã lưu cục bộ.',
      };
    }
  }

  writeLocal(LOCAL_KEYS.workspace, snapshot);
  return { backend: 'local', state: 'saved' };
}

export function listVersions(): VersionEntry[] {
  return readLocal<VersionEntry[]>(LOCAL_KEYS.versions, []);
}

export async function pushVersion(
  snapshot: WorkspaceSnapshot,
  author: string,
  label: string,
): Promise<VersionEntry[]> {
  const entry: VersionEntry = {
    id: randomId(),
    label,
    author,
    createdAt: new Date().toISOString(),
    snapshot,
  };
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user?.id) {
        await supabase.from('workspace_versions').insert({
          owner_id: auth.user.id,
          label,
          author,
          snapshot,
        });
      }
    } catch {
      /* Vẫn ghi cục bộ để không mất lịch sử khi mạng lỗi. */
    }
  }
  const next = [entry, ...listVersions()].slice(0, MAX_VERSIONS);
  writeLocal(LOCAL_KEYS.versions, next);
  return next;
}

export function listBackups(): BackupRecord[] {
  return readLocal<BackupRecord[]>(LOCAL_KEYS.backups, []);
}

export async function pushBackup(backup: BackupRecord): Promise<BackupRecord[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user?.id) {
        await supabase.from('workspace_backups').insert({
          owner_id: auth.user.id,
          checksum: backup.checksum,
          snapshot: backup.snapshot,
        });
      }
    } catch {
      /* Bản sao lưu cục bộ vẫn được giữ. */
    }
  }
  const next = [backup, ...listBackups()].slice(0, MAX_BACKUPS);
  writeLocal(LOCAL_KEYS.backups, next);
  return next;
}

export function listShares(): ShareLink[] {
  return readLocal<ShareLink[]>(LOCAL_KEYS.shares, []);
}

export function upsertShare(link: ShareLink): ShareLink[] {
  const next = [link, ...listShares().filter((item) => item.id !== link.id)];
  writeLocal(LOCAL_KEYS.shares, next);
  return next;
}

export function findShare(token: string): ShareLink | null {
  return listShares().find((item) => item.token === token) ?? null;
}

/** Bộ tự động lưu có trạng thái và chống dồn thao tác. */
export interface AutosaveController {
  schedule: (snapshot: WorkspaceSnapshot) => void;
  flush: () => Promise<void>;
  dispose: () => void;
}

export function createAutosave(options: {
  onState: (state: SaveState, message?: string) => void;
  delayMs?: number;
}): AutosaveController {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: WorkspaceSnapshot | null = null;
  const delay = options.delayMs ?? 900;

  const run = async () => {
    if (!pending) return;
    const snapshot = pending;
    pending = null;
    options.onState('saving');
    const result = await saveWorkspace(snapshot);
    options.onState(result.state, result.message);
  };

  return {
    schedule(snapshot) {
      pending = snapshot;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        void run();
      }, delay);
    },
    async flush() {
      if (timer) clearTimeout(timer);
      timer = null;
      await run();
    },
    dispose() {
      if (timer) clearTimeout(timer);
      timer = null;
      pending = null;
    },
  };
}

export { LOCAL_KEYS };
