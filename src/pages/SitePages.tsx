import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cloud,
  Database,
  Download,
  FlaskConical,
  GraduationCap,
  HardDrive,
  History,
  Home,
  Info,
  Layers,
  Link2,
  Lock,
  RotateCcw,
  Save,
  ShieldCheck,
  Sprout,
  Upload,
  UserRound,
  Users,
} from 'lucide-react';
import { modules } from '../data/modules';
import { learningScripts } from '../data/learning';
import { SOURCES as LADYBIRD_SOURCES } from '../data/ladybird';
import type { SavedAttempt } from '../types';
import {
  BACKEND_LABEL,
  PERMISSION_LABELS,
  ROLE_LABELS,
  VISIBILITY_LABELS,
  canEditContent,
  canManageScienceData,
  compareVersions,
  createBackup,
  createShare,
  createSnapshot,
  effectiveAccess,
  findShare,
  listBackups,
  listShares,
  listVersions,
  loadWorkspace,
  pushBackup,
  pushVersion,
  restoreBackup,
  revokeShare,
  saveWorkspace,
  upsertShare,
  verifyBackup,
  type BackupRecord,
  type Role,
  type SharePermission,
  type ShareVisibility,
  type VersionEntry,
  type WorkspaceSnapshot,
} from '../lib/dataStore';
import { useSession } from '../lib/auth';
import { NAV_ITEMS, href, type Route } from '../app/router';

interface SiteProps {
  route: Route;
  attempts: SavedAttempt[];
  onExportCsv: () => void;
}

const CLASS_KEY = 'ecoverse-classes';
const AUTO_BACKUP_KEY = 'ecoverse-auto-backup';

interface LocalClass {
  id: string;
  name: string;
  schoolYear: string;
  members: string[];
  createdAt: string;
}

function readClasses(): LocalClass[] {
  try {
    const raw = window.localStorage.getItem(CLASS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as LocalClass[]) : [];
  } catch {
    return [];
  }
}

function writeClasses(next: LocalClass[]): void {
  try {
    window.localStorage.setItem(CLASS_KEY, JSON.stringify(next));
  } catch {
    /* Bộ nhớ thiết bị có thể bị chặn. */
  }
}

function readAutoBackup(): boolean {
  try {
    return window.localStorage.getItem(AUTO_BACKUP_KEY) === 'on';
  } catch {
    return false;
  }
}

function writeAutoBackup(on: boolean): void {
  try {
    window.localStorage.setItem(AUTO_BACKUP_KEY, on ? 'on' : 'off');
  } catch {
    /* Bộ nhớ thiết bị có thể bị chặn. */
  }
}

function PageHead({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <header className="page-head">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{lead}</p>
    </header>
  );
}

function BackendNotice({ backend, error }: { backend: 'supabase' | 'local'; error?: string | null }) {
  return (
    <div className={`backend-notice ${backend}`}>
      {backend === 'supabase' ? <Cloud size={16} /> : <HardDrive size={16} />}
      <div>
        <strong>Kho dữ liệu: {BACKEND_LABEL[backend]}</strong>
        <span>
          {backend === 'supabase'
            ? 'Dữ liệu được lưu trên Supabase và đồng bộ giữa các thiết bị khi đăng nhập.'
            : 'Chưa cấu hình Supabase nên dữ liệu chỉ nằm trên thiết bị này; sao lưu thủ công vẫn dùng được.'}
        </span>
        {error && <span className="backend-error">Lỗi kết nối: {error}</span>}
      </div>
    </div>
  );
}

function SiteRouter({ route, attempts, onExportCsv }: SiteProps) {
  const { session, setLocalRole, signIn, signUp, signOut } = useSession();
  const [snapshot, setSnapshot] = useState<WorkspaceSnapshot>(() => createSnapshot(attempts));
  const [backend, setBackend] = useState<'supabase' | 'local'>(session.backend);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [versions, setVersions] = useState<VersionEntry[]>(() => listVersions());
  const [backups, setBackups] = useState<BackupRecord[]>(() => listBackups());
  const [shares, setShares] = useState(() => listShares());
  const [classes, setClasses] = useState<LocalClass[]>(() => readClasses());
  const [autoBackup, setAutoBackup] = useState(() => readAutoBackup());
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    let active = true;
    void loadWorkspace().then((result) => {
      if (!active) return;
      setBackend(result.backend);
      setLoadError(result.error ?? null);
      if (result.snapshot) setSnapshot(result.snapshot);
      else setSnapshot(createSnapshot(attempts));
    });
    return () => {
      active = false;
    };
  }, [attempts]);

  useEffect(() => {
    if (!autoBackup) return;
    const latest = listBackups()[0];
    const day = 24 * 60 * 60 * 1000;
    if (latest && Date.now() - new Date(latest.createdAt).getTime() < day) return;
    const backup = createBackup(snapshot);
    void pushBackup(backup).then(setBackups);
  }, [autoBackup, snapshot]);

  const persist = async (next: WorkspaceSnapshot, message: string) => {
    const result = await saveWorkspace(next);
    setBackend(result.backend);
    setStatus(result.message ?? message);
  };

  const currentSnapshot = () => createSnapshot(attempts, snapshot.progress, snapshot.configs);

  const page = (() => {
    switch (route.page) {
      case 'home':
        return (
          <HomePage
            attempts={attempts}
            backend={backend}
            loadError={loadError}
            role={session.role}
          />
        );
      case 'about':
        return <AboutPage />;
      case 'modules':
        return <ModulesPage attempts={attempts} />;
      case 'module': {
        const module = modules.find((item) => item.id === route.param) ?? modules[0];
        return <ModulePage moduleId={module.id} attempts={attempts} />;
      }
      case 'tasks':
        return <TasksPage attempts={attempts} />;
      case 'results':
        return (
          <ResultsPage
            attempts={attempts}
            snapshot={snapshot}
            backend={backend}
            onExportCsv={onExportCsv}
            onSync={async () => {
              await persist(currentSnapshot(), 'Đã đồng bộ dữ liệu học tập.');
            }}
            status={status}
          />
        );
      case 'account':
        return (
          <AccountPage
            session={session}
            backend={backend}
            onLocalRole={setLocalRole}
            onSignIn={signIn}
            onSignUp={signUp}
            onSignOut={signOut}
            onSync={async () => {
              await persist(currentSnapshot(), 'Đã lưu dữ liệu lên kho lưu trữ.');
            }}
            status={status}
          />
        );
      case 'classes':
        return (
          <ClassesPage
            role={session.role}
            classes={classes}
            onChange={(next) => {
              setClasses(next);
              writeClasses(next);
            }}
          />
        );
      case 'admin':
        return <AdminPage role={session.role} onLocalRole={setLocalRole} attempts={attempts} />;
      case 'science':
        return <SciencePage role={session.role} />;
      case 'versions':
        return (
          <VersionsPage
            versions={versions}
            onPush={async (label) => {
              const next = await pushVersion(currentSnapshot(), session.email ?? 'Khách trên thiết bị', label);
              setVersions(next);
              setStatus('Đã tạo phiên bản mới.');
            }}
            onRestore={async (entry) => {
              await persist(entry.snapshot, `Đã khôi phục phiên bản “${entry.label}”.`);
            }}
            status={status}
          />
        );
      case 'backup':
        return (
          <BackupPage
            backups={backups}
            autoBackup={autoBackup}
            onToggleAuto={(on) => {
              setAutoBackup(on);
              writeAutoBackup(on);
            }}
            onCreate={async () => {
              const backup = createBackup(currentSnapshot());
              const next = await pushBackup(backup);
              setBackups(next);
              setStatus('Đã tạo bản sao lưu có kiểm tra toàn vẹn.');
            }}
            onRestore={async (backup) => {
              const restored = restoreBackup(backup);
              await persist(restored, 'Đã khôi phục từ bản sao lưu.');
            }}
            status={status}
          />
        );
      case 'share':
        return (
          <SharePage
            token={route.param}
            role={session.role}
            shares={shares}
            onChange={setShares}
            status={status}
            setStatus={setStatus}
          />
        );
      default:
        return null;
    }
  })();

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href={href('home')}>
          <span className="brand-mark">
            <Sprout size={20} />
          </span>
          <span className="brand-text">
            EcoVerse
            <small>PHÒNG THÍ NGHIỆM SINH THÁI SỐ</small>
          </span>
        </a>
        <nav className="site-nav" aria-label="Điều hướng hệ thống">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.page}
              className={`site-link ${route.page === item.page ? 'active' : ''}`}
              href={href(item.page)}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="site-actions">
          <span className={`role-chip ${session.role}`}>
            <UserRound size={14} />
            {ROLE_LABELS[session.role]}
          </span>
          <a className="btn primary small" href={href('lab')}>
            <FlaskConical size={15} /> Vào phòng mô phỏng
          </a>
        </div>
      </header>
      <main className="site-main">{page}</main>
      <footer className="site-footer">
        <span>EcoVerse · Phòng thí nghiệm sinh thái số cho Sinh học 12</span>
        <span>
          Kho dữ liệu: {BACKEND_LABEL[backend]} · Vai trò: {ROLE_LABELS[session.role]}
        </span>
      </footer>
    </div>
  );
}

function HomePage({
  attempts,
  backend,
  loadError,
  role,
}: {
  attempts: SavedAttempt[];
  backend: 'supabase' | 'local';
  loadError: string | null;
  role: Role;
}) {
  return (
    <>
      <section className="page-hero">
        <div>
          <span className="eyebrow">PHÒNG THÍ NGHIỆM SINH THÁI SỐ</span>
          <h1>Học sinh thái học bằng mô phỏng tương tác</h1>
          <p>
            Bốn mô-đun, mười bảy bài học theo tiến trình tám bước: Nhiệm vụ → Thao tác → Quan sát → Ghi nhận →
            Phân tích → Rút ra nhận xét → Hình thành kiến thức → Vận dụng.
          </p>
          <div className="hero-cta">
            <a className="btn primary" href={href('lab')}>
              <FlaskConical size={16} /> Bắt đầu mô phỏng
            </a>
            <a className="btn secondary" href={href('modules')}>
              <Layers size={16} /> Xem mô-đun
            </a>
          </div>
        </div>
        <div className="hero-metrics">
          <div>
            <strong>{modules.length}</strong>
            <span>mô-đun</span>
          </div>
          <div>
            <strong>{modules.reduce((sum, item) => sum + item.units.length, 0)}</strong>
            <span>bài học</span>
          </div>
          <div>
            <strong>{attempts.length}</strong>
            <span>lượt ghi nhận</span>
          </div>
          <div>
            <strong>{ROLE_LABELS[role]}</strong>
            <span>vai trò hiện tại</span>
          </div>
        </div>
      </section>

      <BackendNotice backend={backend} error={loadError} />

      <section className="card-grid">
        {modules.map((module) => (
          <a key={module.id} className="feature-card" href={href('module', module.id)}>
            <span className="feature-icon">
              <BookOpen size={18} />
            </span>
            <strong>
              Module {module.id} · {module.title}
            </strong>
            <p>{module.subtitle}</p>
            <small>{module.units.length} bài học</small>
          </a>
        ))}
      </section>

      <section className="panel-block">
        <h2>Hệ thống trang</h2>
        <div className="link-grid">
          {NAV_ITEMS.filter((item) => item.page !== 'home').map((item) => (
            <a key={item.page} href={href(item.page)}>
              {item.label} <ArrowRight size={13} />
            </a>
          ))}
        </div>
      </section>
    </>
  );
}

function AboutPage() {
  return (
    <>
      <PageHead
        eyebrow="GIỚI THIỆU"
        title="EcoVerse – Phòng thí nghiệm sinh thái số"
        lead="Nền tảng học tập trực tuyến dùng mô phỏng tương tác cho nội dung Sinh thái học lớp 12, bộ Kết nối tri thức với cuộc sống."
      />
      <section className="card-grid">
        <article className="feature-card">
          <span className="feature-icon">
            <GraduationCap size={18} />
          </span>
          <strong>Tiến trình tám bước</strong>
          <p>
            Mỗi bài bắt đầu bằng nhiệm vụ cụ thể, yêu cầu học sinh thao tác, ghi nhận kết quả trước khi xem giải
            thích khoa học, rồi mới hình thành kiến thức và vận dụng.
          </p>
        </article>
        <article className="feature-card">
          <span className="feature-icon">
            <ShieldCheck size={18} />
          </span>
          <strong>Nguyên tắc khoa học</strong>
          <p>
            Chồng lấp ổ sinh thái không đồng nghĩa với cạnh tranh; thay đổi cách sử dụng nguồn sống không đồng nghĩa
            với tiến hoá. Mọi kết luận cần nguồn sống chung, giới hạn nguồn sống và tương tác thực tế.
          </p>
        </article>
        <article className="feature-card">
          <span className="feature-icon">
            <Database size={18} />
          </span>
          <strong>Nhãn trạng thái dữ liệu</strong>
          <p>
            TEXTBOOK (sách giáo khoa), EMPIRICAL (thực nghiệm), ASSUMED (giả định), CALCULATED (tính toán),
            UNVERIFIED (chưa xác minh) hiển thị ngay cạnh mỗi biểu đồ.
          </p>
        </article>
        <article className="feature-card">
          <span className="feature-icon">
            <Users size={18} />
          </span>
          <strong>Bốn vai trò</strong>
          <p>
            Khách truy cập xem và thao tác mô phỏng công khai; học sinh lưu tiến trình; giáo viên quản lý lớp và bật
            tắt hướng dẫn; quản trị viên quản lý dữ liệu khoa học.
          </p>
        </article>
      </section>
      <section className="panel-block">
        <h2>Chế độ Khám phá và Khoa học</h2>
        <p>
          Hai chế độ dùng chung một bộ máy mô phỏng: chế độ Khám phá ẩn tham số kỹ thuật và dẫn dắt từng bước; chế độ
          Khoa học hiển thị đầy đủ tham số, công thức, nguồn dữ liệu, so sánh lần chạy và xuất CSV.
        </p>
      </section>
    </>
  );
}

function ModulesPage({ attempts }: { attempts: SavedAttempt[] }) {
  const done = new Set(attempts.map((item) => item.unitId));
  return (
    <>
      <PageHead
        eyebrow="MÔ-ĐUN"
        title="Danh sách mô-đun và bài học"
        lead="Module A – Ổ sinh thái, Module B – Quan hệ sinh thái, Module C – Khám phá loài, Module D – Khám phá hệ sinh thái."
      />
      {modules.map((module) => (
        <section key={module.id} className="panel-block">
          <div className="block-head">
            <h2>
              Module {module.id} · {module.title}
            </h2>
            <a className="btn secondary small" href={href('module', module.id)}>
              Giới thiệu mô-đun <ArrowRight size={14} />
            </a>
          </div>
          <p>{module.description}</p>
          <ul className="unit-table">
            {module.units.map((unit) => (
              <li key={unit.id}>
                <span className="unit-code">{unit.id}</span>
                <span className="unit-title">
                  <strong>{unit.title}</strong>
                  <small>{unit.subtitle}</small>
                </span>
                <span className="unit-state">
                  {done.has(unit.id) ? (
                    <span className="done-chip">
                      <CheckCircle2 size={13} /> Đã ghi nhận
                    </span>
                  ) : (
                    <span className="todo-chip">Chưa làm</span>
                  )}
                </span>
                <a className="btn secondary small" href={href('lab', unit.id)}>
                  Mô phỏng <ArrowRight size={13} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function ModulePage({ moduleId, attempts }: { moduleId: string; attempts: SavedAttempt[] }) {
  const module = modules.find((item) => item.id === moduleId) ?? modules[0];
  const done = new Set(attempts.map((item) => item.unitId));
  return (
    <>
      <PageHead
        eyebrow={`MODULE ${module.id}`}
        title={module.title}
        lead={module.description ?? module.subtitle}
      />
      <BackendNotice backend="local" />
      <section className="panel-block">
        <h2>Bài học</h2>
        <ul className="unit-table">
          {module.units.map((unit) => (
            <li key={unit.id}>
              <span className="unit-code">{unit.id}</span>
              <span className="unit-title">
                <strong>{unit.title}</strong>
                <small>{unit.subtitle}</small>
              </span>
              <span className="unit-state">
                {done.has(unit.id) ? (
                  <span className="done-chip">
                    <CheckCircle2 size={13} /> Đã ghi nhận
                  </span>
                ) : (
                  <span className="todo-chip">Chưa làm</span>
                )}
              </span>
              <a className="btn primary small" href={href('lab', unit.id)}>
                Vào mô phỏng
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="panel-block">
        <h2>Ghi chú khoa học</h2>
        <p>
          Mỗi bài giữ tiến trình tám bước và yêu cầu học sinh ghi nhận kết quả trước khi mở phần hình thành kiến
          thức. Dữ liệu mặc định là giả định minh hoạ (ASSUMED); dữ liệu thực nghiệm của Module C có nguồn trích dẫn
          kèm điều kiện và phạm vi áp dụng.
        </p>
      </section>
    </>
  );
}

function TasksPage({ attempts }: { attempts: SavedAttempt[] }) {
  const done = new Set(attempts.map((item) => item.unitId));
  return (
    <>
      <PageHead
        eyebrow="NHIỆM VỤ HỌC TẬP"
        title="Nhiệm vụ theo từng bài"
        lead="Mỗi nhiệm vụ yêu cầu thao tác trên mô phỏng, ghi nhận kết quả rồi mới đối chiếu phần giải thích khoa học."
      />
      {modules.map((module) => (
        <section key={module.id} className="panel-block">
          <h2>
            Module {module.id} · {module.title}
          </h2>
          <ul className="task-list">
            {module.units.map((unit) => (
              <li key={unit.id}>
                <div className="task-head">
                  <span className="unit-code">{unit.id}</span>
                  <strong>{unit.title}</strong>
                  {done.has(unit.id) ? (
                    <span className="done-chip">
                      <CheckCircle2 size={13} /> Đã hoàn thành
                    </span>
                  ) : (
                    <span className="todo-chip">Chưa hoàn thành</span>
                  )}
                </div>
                <p>{learningScripts[unit.id]?.mission ?? 'Nhiệm vụ đang được biên soạn.'}</p>
                <a className="btn secondary small" href={href('lab', unit.id)}>
                  Làm nhiệm vụ <ArrowRight size={13} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function ResultsPage({
  attempts,
  snapshot,
  backend,
  onExportCsv,
  onSync,
  status,
}: {
  attempts: SavedAttempt[];
  snapshot: WorkspaceSnapshot;
  backend: 'supabase' | 'local';
  onExportCsv: () => void;
  onSync: () => Promise<void>;
  status: string;
}) {
  const perUnit = useMemo(() => {
    const map = new Map<string, number>();
    for (const attempt of attempts) map.set(attempt.unitId, (map.get(attempt.unitId) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [attempts]);

  return (
    <>
      <PageHead
        eyebrow="KẾT QUẢ"
        title="Kết quả và tiến độ đã lưu"
        lead="Dữ liệu ghi nhận được lưu tự động theo từng bước; bảng dưới đây tổng hợp theo bài học."
      />
      <BackendNotice backend={backend} />
      <section className="panel-block">
        <div className="block-head">
          <h2>Tổng hợp theo bài</h2>
          <div className="block-actions">
            <button className="btn secondary small" onClick={onExportCsv}>
              <Download size={14} /> Xuất CSV
            </button>
            <button className="btn primary small" onClick={() => void onSync()}>
              <Save size={14} /> Đồng bộ ngay
            </button>
          </div>
        </div>
        {status && <p className="status-line">{status}</p>}
        {perUnit.length === 0 ? (
          <p className="muted">Chưa có lượt ghi nhận nào. Hãy vào một bài mô phỏng và hoàn thành nhiệm vụ.</p>
        ) : (
          <table className="data-table">
            <caption>Thống kê lượt ghi nhận theo bài học</caption>
            <thead>
              <tr>
                <th>Bài</th>
                <th>Lượt ghi nhận</th>
                <th>Bước hoàn thành</th>
                <th>Cập nhật gần nhất</th>
              </tr>
            </thead>
            <tbody>
              {perUnit.map(([unitId, count]) => {
                const progress = snapshot.progress[unitId];
                const latest = attempts.find((item) => item.unitId === unitId);
                return (
                  <tr key={unitId}>
                    <th scope="row">{unitId}</th>
                    <td>{count}</td>
                    <td>
                      {progress ? `${progress.completedSteps}/${progress.totalSteps}` : '—'}
                    </td>
                    <td>{latest ? new Date(latest.createdAt).toLocaleString('vi-VN') : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
      <section className="panel-block">
        <h2>Lượt ghi nhận gần đây</h2>
        {attempts.length === 0 ? (
          <p className="muted">Chưa có dữ liệu.</p>
        ) : (
          <table className="data-table">
            <caption>Chi tiết câu trả lời đã lưu</caption>
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Bài</th>
                <th>Số câu trả lời</th>
              </tr>
            </thead>
            <tbody>
              {attempts.slice(0, 12).map((attempt) => (
                <tr key={attempt.id}>
                  <td>{new Date(attempt.createdAt).toLocaleString('vi-VN')}</td>
                  <th scope="row">{attempt.unitId}</th>
                  <td>{Object.keys(attempt.answers).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}

function AccountPage({
  session,
  backend,
  onLocalRole,
  onSignIn,
  onSignUp,
  onSignOut,
  onSync,
  status,
}: {
  session: ReturnType<typeof useSession>['session'];
  backend: 'supabase' | 'local';
  onLocalRole: (role: Role) => void;
  onSignIn: (email: string, password: string) => Promise<{ error: string | null }>;
  onSignUp: (email: string, password: string, name: string) => Promise<{ error: string | null }>;
  onSignOut: () => Promise<void>;
  onSync: () => Promise<void>;
  status: string;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  return (
    <>
      <PageHead
        eyebrow="TÀI KHOẢN"
        title="Tài khoản và đồng bộ"
        lead="Đăng nhập Supabase để đồng bộ tiến trình giữa các thiết bị; khi chưa cấu hình, bạn vẫn dùng được ở chế độ khách."
      />
      <BackendNotice backend={backend} />
      <section className="panel-block">
        <h2>Phiên hiện tại</h2>
        <ul className="plain-list">
          <li>
            <strong>Email:</strong> {session.email ?? 'Chưa đăng nhập (khách trên thiết bị)'}
          </li>
          <li>
            <strong>Vai trò:</strong> {ROLE_LABELS[session.role]}
          </li>
          <li>
            <strong>Kho dữ liệu:</strong> {BACKEND_LABEL[backend]}
          </li>
        </ul>
        <div className="block-actions">
          <button className="btn primary small" onClick={() => void onSync()}>
            <Save size={14} /> Lưu dữ liệu lên kho
          </button>
          {session.userId && (
            <button className="btn secondary small" onClick={() => void onSignOut()}>
              Đăng xuất
            </button>
          )}
        </div>
        {status && <p className="status-line">{status}</p>}
      </section>

      <section className="panel-block">
        <h2>Đăng nhập / Đăng ký</h2>
        {backend === 'supabase' ? (
          <form
            className="form-grid"
            onSubmit={(event) => {
              event.preventDefault();
              void onSignIn(email, password).then((result) =>
                setMessage(result.error ?? 'Đã gửi yêu cầu đăng nhập.'),
              );
            }}
          >
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
              />
            </label>
            <label>
              Mật khẩu
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete="current-password"
              />
            </label>
            <label>
              Tên hiển thị (khi đăng ký)
              <input value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <div className="block-actions">
              <button className="btn primary small" type="submit">
                <Lock size={14} /> Đăng nhập
              </button>
              <button
                className="btn secondary small"
                type="button"
                onClick={() =>
                  void onSignUp(email, password, name).then((result) =>
                    setMessage(result.error ?? 'Đã tạo tài khoản; hãy kiểm tra email để xác nhận.'),
                  )
                }
              >
                Đăng ký
              </button>
            </div>
            {message && <p className="status-line">{message}</p>}
          </form>
        ) : (
          <div>
            <p>
              Chưa có Supabase URL và anon key nên EcoVerse chạy ở chế độ khách. Bạn có thể chọn vai trò để xem
              giao diện tương ứng; dữ liệu vẫn nằm trên thiết bị.
            </p>
            <div className="role-switch">
              {(['guest', 'student', 'teacher', 'admin'] as Role[]).map((role) => (
                <button
                  key={role}
                  className={`btn small ${session.role === role ? 'primary' : 'secondary'}`}
                  onClick={() => onLocalRole(role)}
                >
                  {ROLE_LABELS[role]}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

function ClassesPage({
  role,
  classes,
  onChange,
}: {
  role: Role;
  classes: LocalClass[];
  onChange: (next: LocalClass[]) => void;
}) {
  const [name, setName] = useState('');
  const [year, setYear] = useState('2025–2026');
  const [member, setMember] = useState('');
  const allowed = canEditContent(role);

  if (!allowed) {
    return (
      <>
        <PageHead
          eyebrow="LỚP HỌC"
          title="Quản lý lớp học"
          lead="Chỉ giáo viên và quản trị viên tạo được lớp; học sinh chỉ xem lớp đã tham gia."
        />
        <section className="panel-block">
          <p className="muted">
            Vai trò hiện tại là {ROLE_LABELS[role]}. Hãy đổi vai trò ở trang Tài khoản để thử quản lý lớp.
          </p>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHead
        eyebrow="LỚP HỌC"
        title="Quản lý lớp học"
        lead="Tạo lớp, thêm học sinh theo email và theo dõi tiến trình. Khi Supabase đã cấu hình, quyền thật do RLS quyết định."
      />
      <section className="panel-block">
        <h2>Tạo lớp mới</h2>
        <form
          className="form-grid"
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim()) return;
            onChange([
              {
                id: globalThis.crypto?.randomUUID?.() ?? `class-${Date.now()}`,
                name: name.trim(),
                schoolYear: year.trim(),
                members: [],
                createdAt: new Date().toISOString(),
              },
              ...classes,
            ]);
            setName('');
          }}
        >
          <label>
            Tên lớp
            <input value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
          <label>
            Năm học
            <input value={year} onChange={(event) => setYear(event.target.value)} />
          </label>
          <button className="btn primary small" type="submit">
            <Users size={14} /> Tạo lớp
          </button>
        </form>
      </section>

      {classes.length === 0 ? (
        <section className="panel-block">
          <p className="muted">Chưa có lớp nào.</p>
        </section>
      ) : (
        classes.map((item) => (
          <section key={item.id} className="panel-block">
            <div className="block-head">
              <h2>
                {item.name} <small className="muted">· {item.schoolYear}</small>
              </h2>
              <button
                className="btn secondary small"
                onClick={() => onChange(classes.filter((entry) => entry.id !== item.id))}
              >
                Xoá lớp
              </button>
            </div>
            <p>
              {item.members.length} học sinh · tạo lúc {new Date(item.createdAt).toLocaleDateString('vi-VN')}
            </p>
            <form
              className="inline-form"
              onSubmit={(event) => {
                event.preventDefault();
                if (!member.trim()) return;
                onChange(
                  classes.map((entry) =>
                    entry.id === item.id
                      ? { ...entry, members: [...entry.members, member.trim()] }
                      : entry,
                  ),
                );
                setMember('');
              }}
            >
              <input
                type="email"
                value={member}
                onChange={(event) => setMember(event.target.value)}
                placeholder="email học sinh"
                aria-label="Email học sinh"
              />
              <button className="btn primary small" type="submit">
                Thêm học sinh
              </button>
            </form>
            {item.members.length > 0 && (
              <ul className="plain-list">
                {item.members.map((email) => (
                  <li key={email}>{email}</li>
                ))}
              </ul>
            )}
          </section>
        ))
      )}
    </>
  );
}

function AdminPage({
  role,
  onLocalRole,
  attempts,
}: {
  role: Role;
  onLocalRole: (role: Role) => void;
  attempts: SavedAttempt[];
}) {
  if (role !== 'admin') {
    return (
      <>
        <PageHead
          eyebrow="QUẢN TRỊ"
          title="Quản trị hệ thống"
          lead="Chỉ quản trị viên xem được bảng trạng thái nội dung và phân quyền."
        />
        <section className="panel-block">
          <p className="muted">
            Vai trò hiện tại là {ROLE_LABELS[role]}. Chuyển sang Quản trị viên ở trang Tài khoản để xem bảng quản
            trị.
          </p>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHead
        eyebrow="QUẢN TRỊ"
        title="Quản trị hệ thống"
        lead="Trạng thái nội dung, phân quyền vai trò và thống kê sử dụng trên thiết bị này."
      />
      <section className="panel-block">
        <h2>Phân quyền vai trò</h2>
        <div className="role-switch">
          {(['guest', 'student', 'teacher', 'admin'] as Role[]).map((item) => (
            <button
              key={item}
              className={`btn small ${role === item ? 'primary' : 'secondary'}`}
              onClick={() => onLocalRole(item)}
            >
              {ROLE_LABELS[item]}
            </button>
          ))}
        </div>
        <p className="muted">
          Trên Supabase, vai trò lấy từ bảng profiles và được RLS kiểm soát; giao diện chỉ phản ánh quyền đã cấp.
        </p>
      </section>
      <section className="panel-block">
        <h2>Trạng thái nội dung</h2>
        <table className="data-table">
          <caption>Mô-đun và số bài đã mở</caption>
          <thead>
            <tr>
              <th>Mô-đun</th>
              <th>Tên</th>
              <th>Trạng thái</th>
              <th>Bài sẵn sàng</th>
            </tr>
          </thead>
          <tbody>
            {modules.map((module) => (
              <tr key={module.id}>
                <th scope="row">{module.id}</th>
                <td>{module.title}</td>
                <td>{module.status === 'available' ? 'Đã mở' : 'Đang phát triển'}</td>
                <td>
                  {module.units.filter((unit) => unit.status === 'available').length}/{module.units.length}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="status-line">Tổng lượt ghi nhận trên thiết bị: {attempts.length}</p>
      </section>
    </>
  );
}

function SciencePage({ role }: { role: Role }) {
  return (
    <>
      <PageHead
        eyebrow="DỮ LIỆU KHOA HỌC"
        title="Quản lý và tra cứu dữ liệu khoa học"
        lead="Mỗi số liệu thực nghiệm đi kèm nguồn trích dẫn, điều kiện nghiên cứu và phạm vi áp dụng."
      />
      <section className="panel-block">
        <h2>Nhãn trạng thái dữ liệu</h2>
        <table className="data-table">
          <caption>Quy ước nhãn dùng trong toàn bộ biểu đồ</caption>
          <thead>
            <tr>
              <th>Nhãn</th>
              <th>Ý nghĩa</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">TEXTBOOK</th>
              <td>Kiến thức hoặc dữ liệu từ sách giáo khoa.</td>
            </tr>
            <tr>
              <th scope="row">EMPIRICAL</th>
              <td>Dữ liệu thực nghiệm, có nguồn và điều kiện nghiên cứu.</td>
            </tr>
            <tr>
              <th scope="row">ASSUMED</th>
              <td>Dữ liệu giả định dùng cho mục đích dạy học.</td>
            </tr>
            <tr>
              <th scope="row">CALCULATED</th>
              <td>Dữ liệu tính toán từ mô hình.</td>
            </tr>
            <tr>
              <th scope="row">UNVERIFIED</th>
              <td>Dữ liệu chưa được xác minh, chỉ mang tính gợi mở.</td>
            </tr>
          </tbody>
        </table>
      </section>
      <section className="panel-block">
        <h2>Nguồn dữ liệu Module C</h2>
        <ul className="source-list">
          {LADYBIRD_SOURCES.map((source) => (
            <li key={source.id}>
              <span className="source-title">{source.citation}</span>
              <span className="source-meta">Loại: {source.kind}</span>
              <span className="source-meta">Điều kiện: {source.conditions}</span>
              <span className="source-meta">Phạm vi áp dụng: {source.scope}</span>
              <span className="source-meta">Lưu ý: {source.caveat}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="panel-block">
        <h2>Quyền quản lý dữ liệu</h2>
        <p>
          Vai trò hiện tại: {ROLE_LABELS[role]}.{' '}
          {canManageScienceData(role)
            ? 'Bạn có quyền cập nhật nguồn dữ liệu và nhãn trạng thái khi Supabase đã cấu hình (RLS giới hạn theo vai trò).'
            : 'Chỉ giáo viên và quản trị viên được cập nhật nguồn dữ liệu; học sinh và khách chỉ tra cứu.'}
        </p>
      </section>
    </>
  );
}

function VersionsPage({
  versions,
  onPush,
  onRestore,
  status,
}: {
  versions: VersionEntry[];
  onPush: (label: string) => Promise<void>;
  onRestore: (entry: VersionEntry) => Promise<void>;
  status: string;
}) {
  const [label, setLabel] = useState('');
  const [leftId, setLeftId] = useState<string>('');
  const [rightId, setRightId] = useState<string>('');

  const left = versions.find((item) => item.id === leftId) ?? versions[1] ?? versions[0];
  const right = versions.find((item) => item.id === rightId) ?? versions[0];
  const changes = left && right ? compareVersions(left.snapshot, right.snapshot) : [];

  return (
    <>
      <PageHead
        eyebrow="LỊCH SỬ PHIÊN BẢN"
        title="Phiên bản và khôi phục"
        lead="Lưu lại mốc tiến trình, so sánh hai phiên bản và khôi phục phiên bản trước khi cần."
      />
      <section className="panel-block">
        <h2>Tạo phiên bản</h2>
        <form
          className="inline-form"
          onSubmit={(event) => {
            event.preventDefault();
            void onPush(label.trim() || `Mốc ${new Date().toLocaleString('vi-VN')}`);
            setLabel('');
          }}
        >
          <input
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Nhãn phiên bản, ví dụ: Hoàn thành A06"
            aria-label="Nhãn phiên bản"
          />
          <button className="btn primary small" type="submit">
            <History size={14} /> Lưu phiên bản
          </button>
        </form>
        {status && <p className="status-line">{status}</p>}
      </section>

      <section className="panel-block">
        <h2>Danh sách phiên bản</h2>
        {versions.length === 0 ? (
          <p className="muted">Chưa có phiên bản nào.</p>
        ) : (
          <table className="data-table">
            <caption>Người sửa, thời gian và thao tác</caption>
            <thead>
              <tr>
                <th>Nhãn</th>
                <th>Người sửa</th>
                <th>Thời gian</th>
                <th>So sánh</th>
                <th>Khôi phục</th>
              </tr>
            </thead>
            <tbody>
              {versions.map((entry) => (
                <tr key={entry.id}>
                  <th scope="row">{entry.label}</th>
                  <td>{entry.author}</td>
                  <td>{new Date(entry.createdAt).toLocaleString('vi-VN')}</td>
                  <td>
                    <div className="inline-actions">
                      <button className="btn secondary small" onClick={() => setLeftId(entry.id)}>
                        Chọn A
                      </button>
                      <button className="btn secondary small" onClick={() => setRightId(entry.id)}>
                        Chọn B
                      </button>
                    </div>
                  </td>
                  <td>
                    <button className="btn secondary small" onClick={() => void onRestore(entry)}>
                      <RotateCcw size={13} /> Khôi phục
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {left && right && (
        <section className="panel-block">
          <h2>
            So sánh: {left.label} → {right.label}
          </h2>
          {changes.length === 0 ? (
            <p className="muted">Hai phiên bản không khác nhau ở dữ liệu đã lưu.</p>
          ) : (
            <table className="data-table">
              <caption>Khác biệt giữa hai phiên bản</caption>
              <thead>
                <tr>
                  <th>Bài</th>
                  <th>Nội dung</th>
                  <th>Trước</th>
                  <th>Sau</th>
                </tr>
              </thead>
              <tbody>
                {changes.map((change, index) => (
                  <tr key={`${change.unitId}-${change.field}-${index}`}>
                    <th scope="row">{change.unitId}</th>
                    <td>{change.field}</td>
                    <td>{change.before}</td>
                    <td>{change.after}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </>
  );
}

function BackupPage({
  backups,
  autoBackup,
  onToggleAuto,
  onCreate,
  onRestore,
  status,
}: {
  backups: BackupRecord[];
  autoBackup: boolean;
  onToggleAuto: (on: boolean) => void;
  onCreate: () => Promise<void>;
  onRestore: (backup: BackupRecord) => Promise<void>;
  status: string;
}) {
  const [importMessage, setImportMessage] = useState('');

  const download = (backup: BackupRecord) => {
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EcoVerse-backup-${backup.createdAt.slice(0, 19).replaceAll(':', '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importFile = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as BackupRecord;
      if (!parsed?.snapshot || !parsed?.checksum) {
        setImportMessage('Tệp không đúng định dạng sao lưu EcoVerse.');
        return;
      }
      const check = verifyBackup(parsed);
      if (!check.ok) {
        setImportMessage(
          `Bản sao lưu không toàn vẹn: checksum ghi ${check.expected}, tính lại ${check.actual}.`,
        );
        return;
      }
      await onRestore(parsed);
      setImportMessage('Đã khôi phục từ tệp sao lưu và kiểm tra toàn vẹn thành công.');
    } catch {
      setImportMessage('Không đọc được tệp sao lưu.');
    }
  };

  return (
    <>
      <PageHead
        eyebrow="SAO LƯU & KHÔI PHỤC"
        title="Sao lưu dữ liệu học tập"
        lead="Tạo bản sao lưu có checksum, tải về máy, khôi phục từ tệp và kiểm tra tính toàn vẹn trước khi ghi đè."
      />
      <section className="panel-block">
        <div className="block-head">
          <h2>Tuỳ chọn sao lưu</h2>
          <div className="block-actions">
            <label className="switch">
              <input
                type="checkbox"
                checked={autoBackup}
                onChange={(event) => onToggleAuto(event.target.checked)}
              />
              <span>Sao lưu tự động mỗi ngày</span>
            </label>
            <button className="btn primary small" onClick={() => void onCreate()}>
              <Save size={14} /> Sao lưu ngay
            </button>
          </div>
        </div>
        {status && <p className="status-line">{status}</p>}
        <p className="muted">
          Khi bật, EcoVerse tự tạo bản sao lưu nếu lần gần nhất đã quá 24 giờ. Bản sao lưu lưu kèm checksum
          FNV-1a để phát hiện dữ liệu bị sửa.
        </p>
      </section>

      <section className="panel-block">
        <h2>Khôi phục từ tệp</h2>
        <label className="file-input">
          <Upload size={14} /> Chọn tệp sao lưu (.json)
          <input
            type="file"
            accept="application/json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void importFile(file);
            }}
          />
        </label>
        {importMessage && <p className="status-line">{importMessage}</p>}
      </section>

      <section className="panel-block">
        <h2>Danh sách bản sao lưu</h2>
        {backups.length === 0 ? (
          <p className="muted">Chưa có bản sao lưu nào.</p>
        ) : (
          <table className="data-table">
            <caption>Thời gian, checksum và tình trạng toàn vẹn</caption>
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Checksum</th>
                <th>Toàn vẹn</th>
                <th>Tải về</th>
                <th>Khôi phục</th>
              </tr>
            </thead>
            <tbody>
              {backups.map((backup) => {
                const check = verifyBackup(backup);
                return (
                  <tr key={backup.id}>
                    <th scope="row">{new Date(backup.createdAt).toLocaleString('vi-VN')}</th>
                    <td>
                      <code>{backup.checksum}</code>
                    </td>
                    <td>{check.ok ? 'Hợp lệ' : 'Sai lệch'}</td>
                    <td>
                      <button className="btn secondary small" onClick={() => download(backup)}>
                        <Download size={13} /> Tải
                      </button>
                    </td>
                    <td>
                      <button className="btn secondary small" onClick={() => void onRestore(backup)}>
                        <RotateCcw size={13} /> Khôi phục
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}

function SharePage({
  token,
  role,
  shares,
  onChange,
  status,
  setStatus,
}: {
  token?: string;
  role: Role;
  shares: ReturnType<typeof listShares>;
  onChange: (next: ReturnType<typeof listShares>) => void;
  status: string;
  setStatus: (message: string) => void;
}) {
  const [unitId, setUnitId] = useState(modules[0].units[0].id);
  const [visibility, setVisibility] = useState<ShareVisibility>('link');
  const [permission, setPermission] = useState<SharePermission>('view');

  if (token) {
    const link = findShare(token);
    if (!link) {
      return (
        <>
          <PageHead
            eyebrow="CHIA SẺ"
            title="Liên kết không tồn tại"
            lead="Liên kết có thể đã bị thu hồi hoặc được tạo trên thiết bị khác."
          />
          <section className="panel-block">
            <a className="btn secondary" href={href('share')}>
              Quay lại quản lý chia sẻ
            </a>
          </section>
        </>
      );
    }
    const access = effectiveAccess(link, role);
    return (
      <>
        <PageHead
          eyebrow="CHIA SẺ"
          title={`Mô phỏng được chia sẻ: ${link.unitId}`}
          lead={`Chế độ: ${VISIBILITY_LABELS[link.visibility]} · Quyền: ${PERMISSION_LABELS[link.permission]}`}
        />
        <section className="panel-block">
          <p>
            Quyền hiệu lực cho vai trò {ROLE_LABELS[role]}: <strong>{access}</strong>
          </p>
          {access === 'none' ? (
            <p className="muted">
              Liên kết này chỉ dành cho người được mời hoặc đã bị thu hồi. Hãy đăng nhập bằng tài khoản được mời.
            </p>
          ) : (
            <a className="btn primary" href={href('lab', link.unitId)}>
              <FlaskConical size={15} /> Mở mô phỏng
            </a>
          )}
        </section>
      </>
    );
  }

  return (
    <>
      <PageHead
        eyebrow="CHIA SẺ"
        title="Chia sẻ nội dung mô phỏng"
        lead="Tạo liên kết công khai, chỉ người có liên kết hoặc chỉ người được mời; thu hồi bất cứ lúc nào."
      />
      <section className="panel-block">
        <h2>Tạo liên kết chia sẻ</h2>
        <form
          className="form-grid"
          onSubmit={(event) => {
            event.preventDefault();
            const link = createShare(unitId, visibility, permission);
            onChange(upsertShare(link));
            setStatus(`Đã tạo liên kết cho ${unitId}.`);
          }}
        >
          <label>
            Bài học
            <select value={unitId} onChange={(event) => setUnitId(event.target.value)}>
              {modules.flatMap((module) =>
                module.units.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.id} · {unit.title}
                  </option>
                )),
              )}
            </select>
          </label>
          <label>
            Chế độ chia sẻ
            <select
              value={visibility}
              onChange={(event) => setVisibility(event.target.value as ShareVisibility)}
            >
              {(Object.keys(VISIBILITY_LABELS) as ShareVisibility[]).map((key) => (
                <option key={key} value={key}>
                  {VISIBILITY_LABELS[key]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Quyền
            <select
              value={permission}
              onChange={(event) => setPermission(event.target.value as SharePermission)}
            >
              {(Object.keys(PERMISSION_LABELS) as SharePermission[]).map((key) => (
                <option key={key} value={key}>
                  {PERMISSION_LABELS[key]}
                </option>
              ))}
            </select>
          </label>
          <button className="btn primary small" type="submit">
            <Link2 size={14} /> Tạo liên kết
          </button>
        </form>
        {status && <p className="status-line">{status}</p>}
      </section>

      <section className="panel-block">
        <h2>Liên kết đã tạo</h2>
        {shares.length === 0 ? (
          <p className="muted">Chưa có liên kết chia sẻ nào.</p>
        ) : (
          <table className="data-table">
            <caption>Chế độ, quyền và trạng thái liên kết</caption>
            <thead>
              <tr>
                <th>Bài</th>
                <th>Chế độ</th>
                <th>Quyền</th>
                <th>Trạng thái</th>
                <th>Sao chép</th>
                <th>Thu hồi</th>
              </tr>
            </thead>
            <tbody>
              {shares.map((link) => (
                <tr key={link.id}>
                  <th scope="row">{link.unitId}</th>
                  <td>{VISIBILITY_LABELS[link.visibility]}</td>
                  <td>{PERMISSION_LABELS[link.permission]}</td>
                  <td>{link.revokedAt ? 'Đã thu hồi' : 'Đang hiệu lực'}</td>
                  <td>
                    <button
                      className="btn secondary small"
                      onClick={() => {
                        const url = `${window.location.origin}${window.location.pathname}${href(
                          'share',
                          link.token,
                        )}`;
                        void navigator.clipboard?.writeText(url);
                        setStatus('Đã sao chép liên kết chia sẻ.');
                      }}
                    >
                      <Link2 size={13} /> Sao chép
                    </button>
                  </td>
                  <td>
                    {!link.revokedAt && (
                      <button
                        className="btn secondary small"
                        onClick={() => {
                          onChange(upsertShare(revokeShare(link)));
                          setStatus('Đã thu hồi liên kết.');
                        }}
                      >
                        Thu hồi
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <section className="panel-block">
        <h2>Ghi chú phân quyền</h2>
        <p>
          Trên Supabase, liên kết công khai cho phép khách đọc đúng bản ghi; quyền chỉnh sửa yêu cầu đăng nhập và
          được RLS kiểm tra ở phía database, không dựa vào giao diện.
        </p>
      </section>
    </>
  );
}

export default SiteRouter;
