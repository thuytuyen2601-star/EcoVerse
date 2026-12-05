import { useMemo, useState } from 'react';
import {
  Atom,
  Check,
  Cloud,
  Compass,
  Download,
  FlaskConical,
  GraduationCap,
  Leaf,
  PanelRightClose,
  PanelRightOpen,
  Sprout,
} from 'lucide-react';
import { modules } from '../data/modules';
import type { LessonUnit, ModuleDefinition, ModuleId, SavedAttempt } from '../types';
import { LEARNING_PHASES } from '../types';
import ModuleExplorer from '../modules/ModuleExplorer';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { ADVANCED_ITEMS, EXTRA_ITEMS, PRIMARY_NAV, href } from './router';

const STORAGE_KEY = 'ecoverse-attempts';
const LEGACY_STORAGE_KEY = 'eco-lab-attempts';

const moduleIcons: Record<ModuleId, typeof Atom> = { A: Atom, B: Sprout, C: FlaskConical, D: Compass };

export function readAttempts(): SavedAttempt[] {
  for (const key of [STORAGE_KEY, LEGACY_STORAGE_KEY]) {
    try {
      const raw = window.localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is SavedAttempt =>
            Boolean(item) && typeof item.unitId === 'string' && typeof item.createdAt === 'string',
        );
      }
    } catch {
      /* Storage can be unavailable in private browsing; EcoVerse then runs without saved results. */
    }
  }
  return [];
}

/** Phòng thí nghiệm ba vùng: mở thẳng bài đầu tiên của Module A. */
function App({ initialUnit }: { initialUnit?: string }) {
  const allUnits = useMemo(() => modules.flatMap((module) => module.units), []);
  const [unitId, setUnitId] = useState<string>(() => {
    if (initialUnit && allUnits.some((unit) => unit.id === initialUnit)) return initialUnit;
    return 'A01';
  });
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [attempts, setAttempts] = useState<SavedAttempt[]>(readAttempts);

  const currentUnit = allUnits.find((unit) => unit.id === unitId) ?? allUnits[0];
  const currentModule = modules.find((module) => module.units.some((unit) => unit.id === currentUnit.id)) ?? modules[0];
  const completedUnits = useMemo(() => new Set(attempts.map((attempt) => attempt.unitId)), [attempts]);

  const openUnit = (id: string) => {
    setUnitId(id);
    try {
      window.history.replaceState(null, '', href('lab', id));
    } catch {
      /* Deep link is a convenience; the lab still works without it. */
    }
  };

  const saveAttempt = (answers: Record<string, string>) => {
    const item: SavedAttempt = {
      id: globalThis.crypto?.randomUUID?.() ?? `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      moduleId: currentModule.id,
      unitId: currentUnit.id,
      createdAt: new Date().toISOString(),
      answers,
    };
    const next = [item, ...attempts].slice(0, 200);
    setAttempts(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* Storage may be unavailable in private browsing. */
    }
  };

  const exportAll = () => {
    const cell = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`;
    const rows = [
      ['Mô-đun', 'Mã bài', 'Thời gian', 'Bước', 'Câu trả lời'],
      ...attempts.flatMap((attempt) =>
        Object.entries(attempt.answers).map(([index, value]) => [
          attempt.moduleId,
          attempt.unitId,
          attempt.createdAt,
          LEARNING_PHASES.find((phase) => phase.id === index)?.label ?? index,
          value,
        ]),
      ),
    ];
    const csv = '\uFEFF' + rows.map((row) => row.map(cell).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `ecoverse-ket-qua-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const saveLabel = isSupabaseConfigured
    ? 'Đã kết nối Supabase · tự động lưu'
    : 'Đã lưu cục bộ trên trình duyệt';

  return (
    <div className="lab-shell">
      <header className="lab-topbar">
        <a className="brand" href={href('home')} aria-label="EcoVerse · Trang chủ">
          <span className="brand-mark">
            <Leaf size={18} />
          </span>
          <span className="brand-text">
            EcoVerse
            <small>PHÒNG THÍ NGHIỆM SINH THÁI SỐ</small>
          </span>
        </a>

        <nav className="main-nav" aria-label="Điều hướng chính">
          {PRIMARY_NAV.map((item) => {
            const active = item.page === 'lab';
            return (
              <a
                key={item.page}
                className={active ? 'active' : ''}
                href={href(item.page)}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="top-tools">
          <span className="cloud-status" title={saveLabel} aria-label={saveLabel} role="img">
            <Cloud size={16} />
            <i className="cloud-dot" aria-hidden="true" />
          </span>

          <details className="nav-more">
            <summary>
              <GraduationCap size={15} />
              Quản lý
            </summary>
            <div className="nav-more-menu">
              <span className="nav-more-group">Dành cho giáo viên</span>
              {ADVANCED_ITEMS.map((item) => (
                <a key={item.page} href={href(item.page)}>
                  {item.label}
                </a>
              ))}
              <span className="nav-more-group">Khác</span>
              {EXTRA_ITEMS.map((item) => (
                <a key={item.page} href={href(item.page)}>
                  {item.label}
                </a>
              ))}
              <button className="nav-more-item" onClick={exportAll}>
                <Download size={14} /> Xuất CSV kết quả
              </button>
            </div>
          </details>

          <button
            className="icon-btn"
            onClick={() => setInspectorOpen((open) => !open)}
            aria-pressed={inspectorOpen}
            title={inspectorOpen ? 'Mở rộng khu mô phỏng' : 'Hiện nhiệm vụ học tập'}
            aria-label={inspectorOpen ? 'Mở rộng khu mô phỏng' : 'Hiện nhiệm vụ học tập'}
          >
            {inspectorOpen ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
          </button>
        </div>
      </header>

      <div className={`lab-workspace ${inspectorOpen ? '' : 'inspector-hidden'}`}>
        <aside className="panel lab-nav" aria-label="Danh sách bài học">
          <div className="lab-nav-head">
            <span className="eyebrow">MODULE {currentModule.id}</span>
            <strong>{currentModule.title}</strong>
          </div>

          <ol className="lesson-list">
            {currentModule.units.map((unit) => {
              const active = unit.id === currentUnit.id;
              return (
                <li key={unit.id}>
                  <button
                    className={`lesson-item ${active ? 'active' : ''}`}
                    onClick={() => openUnit(unit.id)}
                    aria-current={active ? 'true' : undefined}
                  >
                    <span className="lesson-code">{unit.id}</span>
                    <span className="lesson-name">{unit.title}</span>
                    {completedUnits.has(unit.id) && (
                      <Check size={13} className="lesson-done" aria-label="Đã lưu kết quả" />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mini-modules">
            <span className="nav-more-group">Mô-đun khác</span>
            {modules
              .filter((module) => module.id !== currentModule.id)
              .map((module) => {
                const Icon = moduleIcons[module.id];
                return (
                  <button
                    key={module.id}
                    className="mini-module"
                    onClick={() => openUnit(module.units[0].id)}
                    title={`Mở Module ${module.id} · ${module.title}`}
                  >
                    <Icon size={14} />
                    <span>Module {module.id}</span>
                    <em>Đang phát triển</em>
                  </button>
                );
              })}
          </div>
        </aside>

        <main className="lab-main">
          {currentUnit.status === 'available' ? (
            <ModuleExplorer
              key={currentUnit.id}
              unit={currentUnit}
              onSave={saveAttempt}
              inspectorOpen={inspectorOpen}
              onToggleInspector={() => setInspectorOpen((open) => !open)}
            />
          ) : (
            <DevelopmentView module={currentModule} unit={currentUnit} />
          )}
        </main>
      </div>

      <footer className="lab-footer">
        <span>© EcoVerse · Phòng thí nghiệm sinh thái số</span>
        <span>Sinh thái học 12 · Kết nối tri thức với cuộc sống</span>
      </footer>
    </div>
  );
}

function DevelopmentView({ module, unit }: { module: ModuleDefinition; unit: LessonUnit }) {
  return (
    <div className="development-view">
      <div className="development-icon">
        <FlaskConical size={30} />
      </div>
      <span className="eyebrow">
        MODULE {module.id} · {unit.id}
      </span>
      <h2>{unit.title}</h2>
      <p>{unit.subtitle}</p>
      <div className="development-message">
        <strong>Nội dung đang được phát triển</strong>
        <span>Mô phỏng sẽ được kích hoạt sau khi hoàn thiện đặc tả khoa học và dữ liệu.</span>
      </div>
    </div>
  );
}

export default App;
