import { useState } from 'react';
import { Bug, Clock, ExternalLink, Leaf, Utensils } from 'lucide-react';
import { DATA_TABLE, SOURCES, SPECIES_RELATIONS, STAGES, STAGE_ORDER } from '../data/ladybird';
import DataStatusBadge from './DataStatusBadge';

interface Props {
  /** Số ngày sinh thái đã trôi qua, dùng để tô tiến độ trên trục thời gian. */
  elapsedDays?: number;
  /** Giai đoạn đang được chọn trong mô phỏng. */
  activeStage?: string;
  onSelectStage?: (id: string) => void;
}

const TOTAL = STAGES.reduce((sum, stage) => sum + stage.durationDays, 0);

/**
 * Vòng đời bọ rùa sáu đốm: trục thời gian theo giai đoạn, mô tả hình thái và
 * tập tính, sức ăn mỗi ngày, quan hệ trong hệ thống và nguồn dữ liệu.
 */
export default function LifeCycleView({ elapsedDays = 0, activeStage, onSelectStage }: Props) {
  const [selected, setSelected] = useState(activeStage ?? STAGE_ORDER[0]);
  const current = STAGES.find((stage) => stage.id === selected) ?? STAGES[0];
  const progress = Math.min(100, (elapsedDays / TOTAL) * 100);

  return (
    <div className="lifecycle-view">
      <div className="lifecycle-head">
        <h3>
          <Bug size={16} /> Vòng đời Menochilus sexmaculatus
        </h3>
        <span className="lifecycle-total">
          Tổng thời gian phát triển ở 25 °C: <strong>{TOTAL.toFixed(1)} ngày</strong>
        </span>
      </div>

      <div className="lifecycle-track" role="group" aria-label="Chọn giai đoạn vòng đời">
        <div className="lifecycle-progress" style={{ width: `${progress}%` }} aria-hidden="true" />
        {STAGES.map((stage) => (
          <button
            key={stage.id}
            className={`lifecycle-stage ${stage.id === selected ? 'active' : ''} ${
              stage.id === activeStage ? 'current' : ''
            }`}
            style={{ flexGrow: stage.durationDays }}
            onClick={() => {
              setSelected(stage.id);
              onSelectStage?.(stage.id);
            }}
            aria-pressed={stage.id === selected}
          >
            <span className="stage-name">{stage.name}</span>
            <span className="stage-days">{stage.durationDays} ngày</span>
          </button>
        ))}
      </div>

      <div className="lifecycle-detail">
        <div>
          <span className="detail-label">
            <Leaf size={14} /> Hình thái
          </span>
          <p>{current.morphology}</p>
        </div>
        <div>
          <span className="detail-label">
            <Clock size={14} /> Hành vi
          </span>
          <p>{current.behaviour}</p>
        </div>
        <div>
          <span className="detail-label">
            <Utensils size={14} /> Sức ăn ở 25 °C
          </span>
          <p>
            <strong>{current.consumptionPerDay} con rệp/ngày</strong>{' '}
            <DataStatusBadge status={current.dataStatus} compact />
          </p>
        </div>
      </div>

      <details className="lab-details">
        <summary>Bảng dữ liệu và nguồn trích dẫn</summary>
        <table className="data-table">
          <caption>Giá trị dùng trong mô hình, kèm nhãn trạng thái dữ liệu</caption>
          <thead>
            <tr>
              <th scope="col">Đại lượng</th>
              <th scope="col">Giá trị</th>
              <th scope="col">Đơn vị</th>
              <th scope="col">Trạng thái</th>
              <th scope="col">Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            {DATA_TABLE.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                <td>{row.value}</td>
                <td>{row.unit}</td>
                <td>
                  <DataStatusBadge status={row.status} compact />
                </td>
                <td>{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h4>Quan hệ của bọ rùa trong hệ thống</h4>
        <ul className="relation-list">
          {SPECIES_RELATIONS.map((relation) => (
            <li key={relation.partner}>
              <div className="relation-head">
                <strong>{relation.partner}</strong>
                <DataStatusBadge status={relation.dataStatus} compact />
              </div>
              <span className="relation-type">{relation.type}</span>
              <p>{relation.detail}</p>
            </li>
          ))}
        </ul>

        <h4>Nguồn tham khảo</h4>
        <ol className="source-list">
          {SOURCES.map((source) => (
            <li key={source.id}>
              <div className="source-title">{source.citation}</div>
              <div className="source-meta">
                Điều kiện: {source.conditions} · Phạm vi áp dụng: {source.scope}
              </div>
              {source.url && (
                <a href={source.url} target="_blank" rel="noreferrer noopener">
                  <ExternalLink size={12} /> Liên kết nguồn
                </a>
              )}
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
