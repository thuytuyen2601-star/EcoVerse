import { Clock3, CheckCircle2, FlaskConical } from 'lucide-react';
import type { ModuleStatus } from '../types';
export default function StatusPill({status}:{status:ModuleStatus}) {
 const cfg = status==='available' ? {label:'Sẵn sàng',icon:<CheckCircle2 size={13}/>,cls:'ready'} : status==='in-progress' ? {label:'Đang phát triển',icon:<FlaskConical size={13}/>,cls:'progress'} : {label:'Theo kế hoạch',icon:<Clock3 size={13}/>,cls:'planned'};
 return <span className={`status-pill ${cfg.cls}`}>{cfg.icon}{cfg.label}</span>;
}
