import { BookOpenCheck } from 'lucide-react';
export default function KnowledgePanel({text}:{text:string}) { return <div className="knowledge-panel"><div className="knowledge-title"><BookOpenCheck size={18}/> KIẾN THỨC HÌNH THÀNH</div><p>{text}</p></div>; }
