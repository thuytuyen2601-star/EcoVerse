import { useState } from 'react';
import { Table2 } from 'lucide-react';
import type { SimulationChart } from '../types';
import DataStatusBadge from './DataStatusBadge';
import LineChart from './LineChart';

interface Props {
  chart: SimulationChart;
  highlightIndex?: number;
  onSelectIndex?: (index: number) => void;
  /** Chế độ Khám phá: ẩn công thức và nguồn kỹ thuật, chỉ giữ nhãn dữ liệu gọn. */
  hideTechnical?: boolean;
}

const formatValue = (value: number): string =>
  Number.isInteger(value) ? String(value) : value.toFixed(1).replace('.', ',');

export default function ChartPanel({ chart, highlightIndex, onSelectIndex, hideTechnical = false }: Props) {
  const [showTable, setShowTable] = useState(false);

  return (
    <figure className="chart-panel" aria-label={chart.title}>
      <figcaption className="chart-head">
        <div className="chart-head-text">
          <h3>{chart.title}</h3>
          <p className="chart-axes">
            Trục hoành: {chart.xAxis.label} ({chart.xAxis.unit}) · Trục tung: {chart.yAxis.label} (
            {chart.yAxis.unit})
          </p>
        </div>
        <DataStatusBadge status={chart.dataStatus} compact />
      </figcaption>

      <LineChart
        labels={chart.labels}
        series={chart.series.map((series) => ({
          name: series.label,
          values: series.values,
          color: series.color,
        }))}
        yMax={chart.yMax}
        highlightIndex={highlightIndex}
        onSelectIndex={onSelectIndex}
        compact
        xAxisLabel={`${chart.xAxis.label} (${chart.xAxis.unit})`}
        yAxisLabel={`${chart.yAxis.label} (${chart.yAxis.unit})`}
      />

      <ul className="chart-legend">
        {chart.series.map((series) => (
          <li key={series.id}>
            <span className="legend-swatch" style={{ background: series.color }} aria-hidden="true" />
            <span className="legend-label">{series.label}</span>
            <DataStatusBadge status={series.dataStatus} compact />
          </li>
        ))}
      </ul>

      {chart.note && <p className="chart-note">{chart.note}</p>}
      {chart.formula && !hideTechnical && <code className="chart-formula">{chart.formula}</code>}

      <div className="chart-foot">
        <button
          className="link-btn"
          onClick={() => setShowTable((value) => !value)}
          aria-expanded={showTable}
        >
          <Table2 size={14} />
          {showTable ? 'Ẩn bảng giá trị' : 'Xem giá trị dữ liệu'}
        </button>
        {!hideTechnical && <span className="chart-source">Nguồn: {chart.source}</span>}
      </div>

      {showTable && (
        <div className="chart-table-wrap">
          <table className="data-table">
            <caption className="sr-only">Bảng giá trị của {chart.title}</caption>
            <thead>
              <tr>
                <th scope="col">{chart.xAxis.label}</th>
                {chart.series.map((series) => (
                  <th key={series.id} scope="col">
                    {series.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chart.labels.map((label, index) => (
                <tr key={`${label}-${index}`}>
                  <th scope="row">{label}</th>
                  {chart.series.map((series) => (
                    <td key={series.id}>{formatValue(series.values[index] ?? 0)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="chart-source">
            Đơn vị trục tung: {chart.yAxis.unit}. Nhãn dữ liệu: <DataStatusBadge status={chart.dataStatus} compact />
          </p>
        </div>
      )}
    </figure>
  );
}
