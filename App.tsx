import { useMemo, useState } from 'react';
import { Atom, BookOpen, ChevronRight, CircleHelp, Compass, Download, FlaskConical, GraduationCap, Leaf, Menu, Search, Settings2, Sprout, X } from 'lucide-react';
import { modules } from '../data/modules';
import type { LessonUnit, ModuleDefinition, ModuleId, SavedAttempt } from '../types';
import StatusPill from '../components/StatusPill';
import ModuleExplorer from '../modules/ModuleExplorer';
import { isSupabaseConfigured } from '../lib/supabaseClient';

const moduleColors:Record<ModuleId,string>={A:'sage',B:'blue',C:'amber',D:'violet'};
function App() {
 const [activeModule,setActiveModule]=useState<ModuleId>('A');
 const [activeUnit,setActiveUnit]=useState<string|null>(null);
 const [mobileNav,setMobileNav]=useState(false);
 const [query,setQuery]=useState('');
 const [attempts,setAttempts]=useState<SavedAttempt[]>(()=>{try{const raw=localStorage.getItem('eco-lab-attempts');const parsed=raw?JSON.parse(raw):[];return Array.isArray(parsed)?parsed:[]}catch{return []}});
 const currentModule=modules.find(m=>m.id===activeModule)!;
 const currentUnit=currentModule.units.find(u=>u.id===activeUnit)||null;
 const completedUnits=useMemo(()=>new Set(attempts.map(a=>a.unitId)),[attempts]);
 const filteredModules=modules.map(m=>({...m,units:m.units.filter(u=>(u.title+' '+u.id).toLowerCase().includes(query.toLowerCase()))})).filter(m=>m.units.length||!query);
 const saveAttempt=(answers:Record<number,string>)=>{
  const item:SavedAttempt={id:globalThis.crypto?.randomUUID?.()||`attempt-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,moduleId:activeModule,unitId:activeUnit||'',createdAt:new Date().toISOString(),answers};
  const next=[item,...attempts].slice(0,100);setAttempts(next);try{localStorage.setItem('eco-lab-attempts',JSON.stringify(next))}catch{ /* Storage may be unavailable in private browsing. */ }
 };
 const exportAll=()=>{const cell=(value:unknown)=>`"${String(value??'').replaceAll('"','""')}"`;const rows=[['Mã mô-đun','Mã bài','Thời gian','Bước','Câu trả lời'],...attempts.flatMap(a=>Object.entries(a.answers).map(([i,v])=>[a.moduleId,a.unitId,a.createdAt,Number(i)+1,v]))];const csv='\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='ECO-LAB-tong-hop-ket-qua.csv';link.click();URL.revokeObjectURL(url)};
 const selectModule=(id:ModuleId)=>{setActiveModule(id);setActiveUnit(null);setMobileNav(false)};
 const selectUnit=(unit:LessonUnit)=>{setActiveUnit(unit.id);setMobileNav(false)};
 return <div className="app-shell">
  <header className="topbar"><button className="mobile-menu icon-btn" onClick={()=>setMobileNav(!mobileNav)} aria-label="Mở điều hướng">{mobileNav?<X/>:<Menu/>}</button><button className="brand" onClick={()=>{setActiveUnit(null);setActiveModule('A')}}><span className="brand-mark"><Leaf size={22}/></span><span>ECO-LAB<small>KHÁM PHÁ SINH THÁI</small></span></button><nav className="top-links"><button onClick={()=>setActiveUnit(null)}><Compass size={16}/> Khám phá</button><button onClick={exportAll}><Download size={16}/> Xuất kết quả</button><a href="/legacy/prototype-1b.html" target="_blank" rel="noreferrer"><BookOpen size={16}/> Bản mẫu cũ</a></nav><div className="top-user"><span className="avatar">HS</span><span>Không gian học tập</span></div></header>
  <section className="welcome-strip"><div><div className="welcome-kicker"><Sprout size={15}/> PHÒNG THÍ NGHIỆM SINH THÁI SỐ</div><h1>Khám phá thế giới sinh thái</h1><p>Quan sát · Thao tác · Phân tích · Hình thành kiến thức</p></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-leaf"><Leaf size={44}/></div><div className="art-dot dot-one"/><div className="art-dot dot-two"/></div></section>
  <div className="workspace">
   <aside className={`sidebar panel ${mobileNav?'mobile-open':''}`}>
    <div className="sidebar-title"><div><span className="eyebrow">NỘI DUNG HỌC TẬP</span><h3>Các chủ đề</h3></div><span className="module-count">04</span></div>
    <div className="search-box"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Tìm mô-đun, bài học…"/></div>
    <div className="module-list">{filteredModules.map(m=><div key={m.id} className="module-group"><button className={`module-nav ${activeModule===m.id?'selected':''}`} onClick={()=>selectModule(m.id)}><span className={`module-icon ${moduleColors[m.id]}`}>{m.id==='A'?<Atom size={18}/>:m.id==='B'?<Sprout size={18}/>:m.id==='C'?<FlaskConical size={18}/>:<Compass size={18}/>}</span><span className="module-nav-text"><strong>Module {m.id} · {m.title}</strong><small>{m.subtitle}</small></span><ChevronRight size={16}/></button>{activeModule===m.id&&<div className="unit-list">{m.units.map(u=><button key={u.id} className={`unit-nav ${activeUnit===u.id?'active':''}`} onClick={()=>selectUnit(u)}><span className="unit-code">{u.id}</span><span className="unit-label">{u.title}</span>{completedUnits.has(u.id)&&<span className="unit-done">✓</span>}</button>)}</div>}</div>)}</div>
    <div className="sidebar-foot"><div className="foot-icon"><GraduationCap size={18}/></div><div><strong>Học tập chủ động</strong><small>Hoàn thành nhiệm vụ để hình thành kiến thức.</small></div></div>
   </aside>
   <main className="main-content">
    {!currentUnit?<ModuleLanding module={currentModule} completed={completedUnits} onSelect={selectUnit}/>:currentUnit.status==='available'?<><div className="breadcrumb"><button onClick={()=>setActiveUnit(null)}>Module {activeModule}</button><ChevronRight size={14}/><span>{currentUnit.id}</span></div><ModuleExplorer key={currentUnit.id} unit={currentUnit} onSave={saveAttempt}/></>:<DevelopmentView module={currentModule} unit={currentUnit}/>}
   </main>
  </div>
  <footer className="footer"><span>© ECO-LAB · Môi trường học tập và mô phỏng sinh thái</span><span><CircleHelp size={13}/> {isSupabaseConfigured?'Đã cấu hình Supabase · đồng bộ kết quả chưa kích hoạt':'Kết quả hiện lưu cục bộ trên trình duyệt'} · Dữ liệu mô phỏng được phân loại theo nguồn.</span></footer>
 </div>;
}

function ModuleLanding({module,completed,onSelect}:{module:ModuleDefinition;completed:Set<string>;onSelect:(u:LessonUnit)=>void}) {
 const available=module.units.filter(u=>u.status==='available').length;
 return <div className="landing-page"><div className="landing-heading"><div><span className="eyebrow">CHỦ ĐỀ SINH THÁI · MODULE {module.id}</span><h2>{module.title}</h2><p>{module.description}</p></div><StatusPill status={module.status}/></div><div className="module-overview"><div className={`overview-symbol ${moduleColors[module.id]}`}>{module.id==='A'?<Atom size={34}/>:module.id==='B'?<Sprout size={34}/>:module.id==='C'?<FlaskConical size={34}/>:<Compass size={34}/>}</div><div className="overview-stats"><div><strong>{module.units.length}</strong><span>Bài học</span></div><div><strong>{available}</strong><span>Sẵn sàng</span></div><div><strong>{module.units.filter(u=>completed.has(u.id)).length}</strong><span>Đã lưu kết quả</span></div></div><div className="overview-description"><strong>Lộ trình khám phá</strong><p>Chọn một bài học để bắt đầu. Mỗi bài được thiết kế theo chu trình nhiệm vụ, thao tác, quan sát, ghi nhận và hình thành kiến thức.</p></div></div><div className="unit-grid">{module.units.map((u,i)=><button key={u.id} className={`unit-card ${u.status!=='available'?'locked':''}`} onClick={()=>onSelect(u)}><div className="unit-card-top"><span className="unit-card-code">{u.id}</span><StatusPill status={u.status}/></div><h3>{u.title}</h3><p>{u.subtitle}</p><div className="unit-card-bottom"><span>{completed.has(u.id)?'Đã có kết quả lưu':'Mở bài học'}</span><ChevronRight size={17}/></div></button>)}</div><div className="landing-note"><InfoIcon/><span>Những bài đang phát triển đã được đưa vào cấu trúc website để người học nhận biết lộ trình. Nội dung sẽ được kích hoạt sau khi hoàn thiện mô hình và kiểm chứng dữ liệu.</span></div></div>;
}
function InfoIcon(){return <Settings2 size={17}/>}
function DevelopmentView({module,unit}:{module:ModuleDefinition;unit:LessonUnit}) {return <div className="development-view"><div className="development-icon"><FlaskConical size={34}/></div><span className="eyebrow">MODULE {module.id} · {unit.id}</span><h2>{unit.title}</h2><StatusPill status={unit.status}/><p>{unit.subtitle}</p><div className="development-message"><strong>Nội dung đang được phát triển</strong><span>Bài học đã có trong cấu trúc điều hướng của ECO-LAB. Mô phỏng sẽ được kích hoạt sau khi hoàn thiện đặc tả khoa học, dữ liệu và kiểm thử tương tác.</span></div></div>}
export default App;
