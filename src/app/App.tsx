import { useMemo, useState } from 'react';
import {
  Atom,
  ChevronRight,
  CircleHelp,
  Compass,
  Download,
  FlaskConical,
  GraduationCap,
  Leaf,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Search,
  Sprout,
  X,
} from 'lucide-react';
import { availableUnits, modules, totalUnits } from '../data/modules';
import type { LessonUnit, ModuleDefinition, ModuleId, SavedAttempt } from '../types';
import { LEARNING_PHASES } from '../types';
import StatusPill from '../components/StatusPill';
import ModuleExplorer from '../modules/ModuleExplorer';
import { isSupabaseConfigured } from '../lib/supabaseClient';

const STORAGE_KEY = 'ecoverse-attempts';
const LEGACY_STORAGE_KEY = 'eco-lab-attempts';

const moduleColors: Record<ModuleId, string> = { A: 'sage', B: 'blue', C: 'amber', D: 'violet' };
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

function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('A');
  const [activeUnit, setActiveUnit] = useState<string | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [attempts, setAttempts] = useState<SavedAttempt[]>(readAttempts);

  const currentModule = modules.find((module) => module.id === activeModule) ?? modules[0];
  const currentUnit = currentModule.units.find((unit) => unit.id === activeUnit) ?? null;
  const completedUnits = useMemo(() => new Set(attempts.map((attempt) => attempt.unitId)), [attempts]);

  const filteredModules = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return modules.map((module) => ({
      ...module,
      units: needle
        ? module.units.filter((unit) =>
            `${unit.id} ${unit.title} ${unit.subtitle}`.toLowerCase().includes(needle),
          )
        : module.units,
    }));
  }, [query]);

  const saveAttempt = (answers: Record<string, string>) => {
    const item: SavedAttempt = {
      id: globalThis.crypto?.randomUUID?.() ?? `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      moduleId: activeModule,
      unitId: activeUnit ?? '',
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
    link.download = 'EcoVerse-tong-hop-ket-qua.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const goHome = () => {
    setActiveUnit(null);
    setActiveModule('A');
    setMobileNav(false);
  };

  const selectModule = (id: ModuleId) => {
    setActiveModule(id);
    setActiveUnit(null);
    setMobileNav(false);
  };

  const selectUnit = (unit: LessonUnit) => {
    setActiveUnit(unit.id);
    setMobileNav(false);
  };

  const openUnit = (unit: LessonUnit) => {
    const owner = modules.find((module) => module.units.some((item) => item.id === unit.id));
    if (owner) setActiveModule(owner.id);
    selectUnit(unit);
  };

  return (
    <div className={`app-shell ${leftOpen ? '' : 'nav-collapsed'}`}>
      <header className="topbar">
        <button
          className="mobile-menu icon-btn"
          onClick={() => setMobileNav((open) => !open)}
          aria-label={mobileNav ? 'Đóng điều hướng' : 'Mở điều hướng'}
          aria-expanded={mobileNav}
        >
          {mobileNav ? <X size={20} /> : <Menu size={20} />}
        </button>

        <button className="brand" onClick={goHome}>
          <span className="brand-mark">
            <Leaf size={20} />
          </span>
          <span className="brand-text">
            EcoVerse
            <small>PHÒNG THÍ NGHIỆM SINH THÁI SỐ</small>
          </span>
        </button>

        <nav className="top-links" aria-label="Điều hướng chính">
          <button className="top-link" onClick={goHome}>
            <Compass size={16} />
            <span>Khám phá</span>
          </button>
          <button className="top-link" onClick={exportAll}>
            <Download size={16} />
            <span>Xuất kết quả</span>
          </button>
        </nav>

        <div className="top-actions">
          <button
            className="zone-toggle"
            aria-pressed={leftOpen}
            onClick={() => setLeftOpen((open) => !open)}
            title="Ẩn hoặc hiện vùng nội dung"
          >
            {leftOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
            <span>Nội dung</span>
          </button>
          <button
            className="zone-toggle"
            aria-pressed={rightOpen}
            onClick={() => setRightOpen((open) => !open)}
            title="Ẩn hoặc hiện bảng điều khiển"
          >
            {rightOpen ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
            <span>Bảng điều khiển</span>
          </button>
          <div className="user-chip">
            <span className="avatar">HS</span>
            <span>Không gian học tập</span>
          </div>
        </div>
      </header>

      {mobileNav && (
        <button className="nav-scrim" aria-label="Đóng điều hướng" onClick={() => setMobileNav(false)} />
      )}

      <div className="workspace">
        <aside className={`panel zone-nav ${mobileNav ? 'mobile-open' : ''}`} aria-label="Nội dung học tập">
          <div className="zone-head">
            <div>
              <span className="eyebrow">VÙNG 1 · NỘI DUNG</span>
              <h2 className="zone-title">Chủ đề &amp; bài học</h2>
            </div>
            <span className="module-count">{modules.length.toString().padStart(2, '0')}</span>
          </div>

          <div className="search-box">
            <Search size={15} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm mô-đun, bài học…"
              aria-label="Tìm mô-đun hoặc bài học"
            />
          </div>

          <div className="module-list">
            {filteredModules.map((module) => {
              const Icon = moduleIcons[module.id];
              const isActive = activeModule === module.id && module.units.length > 0;
              return (
                <div key={module.id} className="module-group">
                  <button
                    className={`module-nav ${isActive ? 'selected' : ''}`}
                    onClick={() => selectModule(module.id)}
                    aria-expanded={isActive}
                  >
                    <span className={`module-icon ${moduleColors[module.id]}`}>
                      <Icon size={18} />
                    </span>
                    <span className="module-nav-text">
                      <strong>
                        Module {module.id} · {module.title}
                      </strong>
                      <small>{module.subtitle}</small>
                    </span>
                    <ChevronRight size={16} />
                  </button>
                  {isActive && (
                    <div className="unit-list">
                      {module.units.map((unit) => (
                        <button
                          key={unit.id}
                          className={`unit-nav ${activeUnit === unit.id ? 'active' : ''}`}
                          onClick={() => selectUnit(unit)}
                        >
                          <span className="unit-code">{unit.id}</span>
                          <span className="unit-label">{unit.title}</span>
                          {completedUnits.has(unit.id) && (
                            <span className="unit-done" aria-label="Đã lưu kết quả">
                              ✓
                            </span>
                          )}
                          {unit.status !== 'available' && <span className="unit-status-dot" aria-hidden="true" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {query.trim() && filteredModules.every((module) => module.units.length === 0) && (
              <p className="empty-search">Không tìm thấy bài học phù hợp với “{query.trim()}”.</p>
            )}
          </div>

          <div className="nav-foot">
            <span className="foot-icon">
              <GraduationCap size={18} />
            </span>
            <div>
              <strong>Học tập chủ động</strong>
              <small>Quan sát – thao tác – ghi nhận – hình thành kiến thức.</small>
            </div>
          </div>
        </aside>

        <main className="zone-main">
          {!currentUnit ? (
            <div className={`lesson-workspace ${rightOpen ? '' : 'inspector-hidden'}`}>
              <section className="panel zone-sim zone-sim-overview" aria-label="Khu vực mô phỏng">
                <section className="hero">
              <div className="hero-copy">
                <div className="hero-kicker">
                  <Sprout size={15} /> PHÒNG THÍ NGHIỆM SINH THÁI SỐ
                </div>
                <h1>Khám phá thế giới sinh thái cùng EcoVerse</h1>
                <p>
                  Mô phỏng tương tác cho Sinh thái học lớp 12 – bộ Kết nối tri thức với cuộc sống.
                  Quan sát · Thao tác · Phân tích · Hình thành kiến thức.
                </p>
                <div className="hero-stats">
                  <div className="hero-stat">
                    <strong>{modules.length}</strong>
                    <span>mô-đun</span>
                  </div>
                  <div className="hero-stat">
                    <strong>{availableUnits}</strong>
                    <span>bài sẵn sàng</span>
                  </div>
                  <div className="hero-stat">
                    <strong>{totalUnits}</strong>
                    <span>bài trong lộ trình</span>
                  </div>
                  <div className="hero-stat">
                    <strong>{attempts.length}</strong>
                    <span>lượt đã lưu</span>
                  </div>
                </div>
              </div>
              <div className="hero-art" aria-hidden="true">
                <span className="orbit orbit-one" />
                <span className="orbit orbit-two" />
                <span className="art-leaf">
                  <Leaf size={42} />
                </span>
                <span className="art-dot dot-one" />
                <span className="art-dot dot-two" />
              </div>
                </section>
                <ModuleLanding module={currentModule} completed={completedUnits} onSelect={openUnit} />
              </section>

              <aside className="panel zone-inspector" aria-label="Bảng điều khiển và kết quả">
                <div className="inspector-head">
                  <div>
                    <span className="eyebrow">VÙNG 3 · BẢNG ĐIỀU KHIỂN</span>
                    <h2>Hướng dẫn &amp; tiến độ</h2>
                  </div>
                  <GraduationCap size={18} />
                </div>

                <div className="inspector-section">
                  <h3 className="section-title">Chu trình học tập</h3>
                  <ol className="overview-steps">
                    <li>Chọn một bài học ở vùng nội dung bên trái.</li>
                    <li>Thao tác thanh trượt và nhóm lựa chọn trong mô phỏng.</li>
                    <li>Đọc kết quả quan sát, trả lời nhiệm vụ theo từng bước.</li>
                    <li>Lưu kết quả để hoàn thành bài, xuất CSV khi cần đối chiếu.</li>
                  </ol>
                </div>

                <div className="inspector-section">
                  <h3 className="section-title">Tiến độ theo module</h3>
                  <ul className="overview-progress">
                    {modules.map((module) => {
                      const ready = module.units.filter((unit) => unit.status === 'available').length;
                      return (
                        <li key={module.id}>
                          <span>
                            Module {module.id} · {module.title}
                          </span>
                          <StatusPill status={module.status} />
                          <small>
                            {ready}/{module.units.length} bài sẵn sàng
                          </small>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="inspector-section">
                  <h3 className="section-title">Ghi chú dữ liệu</h3>
                  <p className="control-note">
                    Số liệu mặc định của các mô phỏng là giả định minh hoạ (ASSUMED) để luyện đọc biểu đồ, không
                    phải giới hạn sinh thái thực của loài.
                  </p>
                </div>
              </aside>
            </div>
          ) : currentUnit.status === 'available' ? (
            <>
              <div className="sim-toolbar">
                <div className="breadcrumb">
                  <button onClick={() => setActiveUnit(null)}>Module {currentModule.id}</button>
                  <ChevronRight size={14} />
                  <span>{currentUnit.id}</span>
                  <ChevronRight size={14} />
                  <span className="breadcrumb-current">{currentUnit.title}</span>
                </div>
                <button
                  className="btn secondary small"
                  onClick={() => setRightOpen((open) => !open)}
                  aria-pressed={rightOpen}
                >
                  {rightOpen ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
                  {rightOpen ? 'Mở rộng khu mô phỏng' : 'Mở bảng điều khiển'}
                </button>
              </div>
              <ModuleExplorer
                key={currentUnit.id}
                unit={currentUnit}
                onSave={saveAttempt}
                inspectorOpen={rightOpen}
                onToggleInspector={() => setRightOpen((open) => !open)}
              />
            </>
          ) : (
            <DevelopmentView module={currentModule} unit={currentUnit} />
          )}
        </main>
      </div>

      <footer className="footer">
        <span>© EcoVerse · Phòng thí nghiệm sinh thái số</span>
        <span>
          <CircleHelp size={13} />
          {isSupabaseConfigured
            ? 'Đã cấu hình Supabase · đồng bộ kết quả chưa kích hoạt'
            : 'Kết quả hiện lưu cục bộ trên trình duyệt'} · Dữ liệu mô phỏng được phân loại theo nguồn.
        </span>
      </footer>
    </div>
  );
}

function ModuleLanding({
  module,
  completed,
  onSelect,
}: {
  module: ModuleDefinition;
  completed: Set<string>;
  onSelect: (unit: LessonUnit) => void;
}) {
  const Icon = moduleIcons[module.id];
  const available = module.units.filter((unit) => unit.status === 'available').length;
  return (
    <div className="landing-page">
      <div className="landing-heading">
        <div>
          <span className="eyebrow">CHỦ ĐỀ SINH THÁI · MODULE {module.id}</span>
          <h2>{module.title}</h2>
          <p>{module.description}</p>
        </div>
        <StatusPill status={module.status} />
      </div>

      <div className="module-overview">
        <div className={`overview-symbol ${moduleColors[module.id]}`}>
          <Icon size={32} />
        </div>
        <div className="overview-stats">
          <div>
            <strong>{module.units.length}</strong>
            <span>Bài học</span>
          </div>
          <div>
            <strong>{available}</strong>
            <span>Sẵn sàng</span>
          </div>
          <div>
            <strong>{module.units.filter((unit) => completed.has(unit.id)).length}</strong>
            <span>Đã lưu kết quả</span>
          </div>
        </div>
        <div className="overview-description">
          <strong>Lộ trình khám phá</strong>
          <p>
            Chọn một bài học để bắt đầu. Mỗi bài đi theo chu trình nhiệm vụ – thao tác – quan sát – ghi nhận –
            hình thành kiến thức, với dữ liệu mô phỏng được gắn nhãn nguồn rõ ràng.
          </p>
        </div>
      </div>

      <div className="unit-grid">
        {module.units.map((unit) => (
          <button
            key={unit.id}
            className={`unit-card ${unit.status !== 'available' ? 'locked' : ''}`}
            onClick={() => onSelect(unit)}
          >
            <div className="unit-card-top">
              <span className="unit-card-code">{unit.id}</span>
              <StatusPill status={unit.status} />
            </div>
            <h3>{unit.title}</h3>
            <p>{unit.subtitle}</p>
            <div className="unit-card-bottom">
              <span>
                {unit.status !== 'available'
                  ? 'Đang phát triển'
                  : completed.has(unit.id)
                    ? 'Đã có kết quả lưu'
                    : 'Mở bài học'}
              </span>
              <ChevronRight size={17} />
            </div>
          </button>
        ))}
      </div>

      <div className="landing-note">
        <FlaskConical size={17} />
        <span>
          Những bài đang phát triển vẫn hiển thị công khai trong lộ trình để người học nhận biết tiến độ xây dựng.
          Nội dung sẽ được kích hoạt sau khi hoàn thiện mô hình và kiểm chứng dữ liệu.
        </span>
      </div>
    </div>
  );
}

function DevelopmentView({ module, unit }: { module: ModuleDefinition; unit: LessonUnit }) {
  return (
    <div className="development-view">
      <div className="development-icon">
        <FlaskConical size={32} />
      </div>
      <span className="eyebrow">
        MODULE {module.id} · {unit.id}
      </span>
      <h2>{unit.title}</h2>
      <StatusPill status={unit.status} />
      <p>{unit.subtitle}</p>
      <div className="development-message">
        <strong>Nội dung đang được phát triển</strong>
        <span>
          Bài học đã có trong cấu trúc điều hướng của EcoVerse. Mô phỏng sẽ được kích hoạt sau khi hoàn thiện đặc tả
          khoa học, dữ liệu và kiểm thử tương tác.
        </span>
      </div>
      <button className="btn secondary" onClick={() => window.location.reload()}>
        Tải lại trang
      </button>
    </div>
  );
}

export default App;
