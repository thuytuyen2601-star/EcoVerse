interface Series {name:string;values:number[];color:string;visible?:boolean}
export default function LineChart({labels,series,highlightIndex,compact=false,xAxisLabel='Nhóm nguồn sống / kích thước thức ăn',yAxisLabel='Mức độ sử dụng (%)'}:{labels:string[];series:Series[];highlightIndex?:number;compact?:boolean;xAxisLabel?:string;yAxisLabel?:string}) {
 const w=600,h=compact?220:270,left=46,right=18,top=16,bottom=42,plotW=w-left-right,plotH=h-top-bottom;
 const max=Math.max(100,...series.flatMap(s=>s.values));
 const x=(i:number)=>left+(i/(Math.max(1,labels.length-1)))*plotW;
 const y=(v:number)=>top+plotH-(v/max)*plotH;
 return <svg className="line-chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${yAxisLabel} theo ${xAxisLabel}`}>
  {[0,25,50,75,100].map(t=><g key={t}><line x1={left} x2={w-right} y1={y(t)} y2={y(t)} className="gridline"/><text x={left-10} y={y(t)+4} textAnchor="end" className="axis-text">{t}</text></g>)}
  <line x1={left} x2={left} y1={top} y2={top+plotH} className="axis-line"/><line x1={left} x2={w-right} y1={top+plotH} y2={top+plotH} className="axis-line"/>
  {labels.map((label,i)=><g key={`${label}-${i}`}><text x={x(i)} y={h-17} textAnchor="middle" className="axis-text">{label}</text>{highlightIndex===i&&<line x1={x(i)} x2={x(i)} y1={top} y2={top+plotH} className="highlight-line"/>}</g>)}
  {series.filter(s=>s.visible!==false).map(s=><g key={s.name}><polyline points={s.values.map((v,i)=>`${x(i)},${y(v)}`).join(' ')} fill="none" stroke={s.color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>{s.values.map((v,i)=><circle key={i} cx={x(i)} cy={y(v)} r="4.5" fill={s.color} stroke="white" strokeWidth="1.5"/>)}</g>)}
  <text x={left+plotW/2} y={h-2} textAnchor="middle" className="axis-label">{xAxisLabel}</text>
  <text x="12" y={top+plotH/2} transform={`rotate(-90 12 ${top+plotH/2})`} textAnchor="middle" className="axis-label">{yAxisLabel}</text>
 </svg>;
}
