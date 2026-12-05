import { useState } from 'react';
import { Download, GitCompareArrows, ListRestart, Save } from 'lucide-react';
import type { SimulationDefinition, SimulationRun } from '../types';
import { diffRuns, downloadCsv, runsToCsv } from '../engine/simulation';
import DataStatusBadge from './DataStatusBadge';

interface Props {
  definition: SimulationDefinition;
  run: SimulationRun;
  runs: SimulationRun[];
  onSaveRun: () => void;
  onClearRuns: () => void;
}

const KIND_LABEL: Record<'input' | 'fixed' | 'derived', string> = {
  input: 'Đầu vào',
  fixed: 'Cố định',
  derived: 'Suy ra',
};

export default function SciencePanel({ definition, run, runs, onSaveRun, onClearRuns }: Props) {
  const [compareId, setCompareId] = useState<string>('');
  const compareRun = runs.find((item) => item.id === compareId) ?? null;
  const diffs = compareRun ? diffRuns(compareRun, run) : [];

  const exportCurrent = () => downloadCsv(`EcoVerse-${run.unitId}-lan-chay.csv`, runsToCsv([run]));
  const exportAll = () => {
    const all = [...runs, run];
    downloadCsv(`EcoVerse-${run.unitId}-so-sanh.csv`, runsToCsv(all));
  };

  return (
    <div className="science-panel">
      <div className="science-head">
        <span className="eyebrow">CHẾ ĐỘ KHOA HỌC</span>
        <h3>Tham số, công thức và so sánh lần chạy</h3>
      </div>

      <div className="science-grid">
        <section className="science-card">
          <h4>Tham số mô hình</h4>
          <table className="param-table">
            <thead>
              <tr>
                <th scope="col">Tham số</th>
                <th scope="col">Giá trị</th>
                <th scope="col">Loại</th>
              </tr>
            </thead>
            <tbody>
              {run.parameters.map((parameter) => (
                <tr key={parameter.key}>
                  <th scope="row">
                    {parameter.label}
                    {parameter.unit ? ` (${parameter.unit})` : ''}
                    <span className="param-desc">{parameter.description}</span>
                  </th>
                  <td>{parameter.value ?? '—'}</td>
                  <td>
                    <span className={`param-kind ${parameter.kind}`}>{KIND_LABEL[parameter.kind]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="science-card">
          <h4>Công thức đang dùng</h4>
          <ul className="formula-list">
            {definition.formulas.map((formula) => (
              <li key={formula}>
                <code>{formula}</code>
              </li>
            ))}
          </ul>

          <h4>Giả định của mô hình</h4>
          <ul className="assumption-list">
            {definition.assumptions.map((assumption) => (
              <li key={assumption}>{assumption}</li>
            ))}
          </ul>

          <h4>Phạm vi áp dụng</h4>
          <p className="science-text">{definition.applicability}</p>

          <h4>Thời gian mô hình</h4>
          <dl className="timing-list">
            <div>
              <dt>Thời gian sinh thái</dt>
              <dd>
                {definition.timing.ecological.label} · bước {definition.timing.ecological.step} · tối đa{' '}
                {definition.timing.ecological.horizon}
              </dd>
            </div>
            <div>
              <dt>Thời gian hoạt ảnh</dt>
              <dd>
                {definition.timing.animation.frameMs} ms/khung · {definition.timing.animation.description}
              </dd>
            </div>
          </dl>

          <p className="science-source">
            Nguồn dữ liệu: <DataStatusBadge status={definition.dataStatus} /> {definition.source}
          </p>
        </section>
      </div>

      <section className="science-card">
        <h4>Số liệu của lần chạy hiện tại</h4>
        <table className="param-table">
          <thead>
            <tr>
              <th scope="col">Số liệu</th>
              <th scope="col">Giá trị</th>
              <th scope="col">Ghi chú</th>
              <th scope="col">Nguồn</th>
            </tr>
          </thead>
          <tbody>
            {run.metrics.map((metric) => (
              <tr key={metric.label}>
                <th scope="row">{metric.label}</th>
                <td>{metric.value}</td>
                <td>{metric.note ?? '—'}</td>
                <td>{metric.dataStatus ? <DataStatusBadge status={metric.dataStatus} compact /> : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="science-card">
        <div className="runs-head">
          <h4>Lần chạy &amp; so sánh</h4>
          <div className="runs-actions">
            <button className="btn secondary small" onClick={onSaveRun}>
              <Save size={14} />
              Lưu lần chạy này
            </button>
            <button className="btn ghost small" onClick={exportCurrent}>
              <Download size={14} />
              CSV lần này
            </button>
            <button className="btn ghost small" onClick={exportAll} disabled={runs.length === 0}>
              <Download size={14} />
              CSV tất cả
            </button>
            <button className="btn ghost small" onClick={onClearRuns} disabled={runs.length === 0}>
              <ListRestart size={14} />
              Xoá lịch sử
            </button>
          </div>
        </div>

        {runs.length === 0 ? (
          <p className="science-text">
            Chưa có lần chạy nào được lưu. Thay đổi tham số, lưu lần chạy, rồi so sánh để thấy ảnh hưởng của
            từng điều kiện.
          </p>
        ) : (
          <>
            <label className="compare-select">
              <GitCompareArrows size={14} />
              So sánh với lần chạy đã lưu
              <select value={compareId} onChange={(event) => setCompareId(event.target.value)}>
                <option value="">— Chọn lần chạy —</option>
                {runs.map((item) => (
                  <option key={item.id} value={item.id}>
                    {new Date(item.createdAt).toLocaleString('vi-VN')} · t = {item.ecologicalTime}
                  </option>
                ))}
              </select>
            </label>

            {compareRun && (
              <table className="param-table">
                <thead>
                  <tr>
                    <th scope="col">Số liệu</th>
                    <th scope="col">Lần đã lưu</th>
                    <th scope="col">Hiện tại</th>
                    <th scope="col">Thay đổi</th>
                  </tr>
                </thead>
                <tbody>
                  {diffs.map((diff) => (
                    <tr key={diff.label} className={diff.changed ? 'changed' : ''}>
                      <th scope="row">{diff.label}</th>
                      <td>{diff.from}</td>
                      <td>{diff.to}</td>
                      <td>{diff.changed ? 'Có thay đổi' : 'Không đổi'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </section>
    </div>
  );
}
