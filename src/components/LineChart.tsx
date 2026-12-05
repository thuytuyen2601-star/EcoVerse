interface Series {
  name: string;
  values: number[];
  color: string;
  visible?: boolean;
}

interface Props {
  labels: string[];
  series: Series[];
  highlightIndex?: number;
  compact?: boolean;
  xAxisLabel?: string;
  yAxisLabel?: string;
  /** Thang đo dùng chung, ví dụ 0–50% cho cặp biểu đồ A06. */
  yMax?: number;
  onSelectIndex?: (index: number) => void;
}

const WIDTH = 640;

const formatTick = (value: number): string =>
  Number.isInteger(value) ? String(value) : value.toFixed(1).replace('.', ',');

export default function LineChart({
  labels,
  series,
  highlightIndex,
  compact = false,
  xAxisLabel = '',
  yAxisLabel = '',
  yMax,
  onSelectIndex,
}: Props) {
  const height = compact ? 236 : 292;
  const margin = { top: 16, right: 18, bottom: 52, left: 52 };
  const plotWidth = WIDTH - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const visible = series.filter((item) => item.visible !== false);
  const dataMax = Math.max(1, ...visible.flatMap((item) => item.values));
  const max = yMax && yMax > 0 ? yMax : dataMax;
  const stepX = labels.length > 1 ? plotWidth / (labels.length - 1) : 0;
  const x = (index: number) => margin.left + stepX * index;
  const y = (value: number) => margin.top + plotHeight - (Math.min(value, max) / max) * plotHeight;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => max * ratio);

  return (
    <svg
      className={`line-chart ${compact ? 'compact' : ''}`}
      viewBox={`0 0 ${WIDTH} ${height}`}
      role="img"
      aria-label={`${yAxisLabel || 'Đồ thị'} theo ${xAxisLabel || 'nhóm'}`}
    >
      {ticks.map((tick) => (
        <g key={tick}>
          <line className="gridline" x1={margin.left} x2={WIDTH - margin.right} y1={y(tick)} y2={y(tick)} />
          <text className="axis-text" x={margin.left - 8} y={y(tick) + 4} textAnchor="end">
            {formatTick(tick)}
          </text>
        </g>
      ))}

      <line
        className="axis-line"
        x1={margin.left}
        x2={WIDTH - margin.right}
        y1={margin.top + plotHeight}
        y2={margin.top + plotHeight}
      />
      <line
        className="axis-line"
        x1={margin.left}
        x2={margin.left}
        y1={margin.top}
        y2={margin.top + plotHeight}
      />

      {typeof highlightIndex === 'number' && highlightIndex >= 0 && highlightIndex < labels.length && (
        <line
          className="highlight-line"
          x1={x(highlightIndex)}
          x2={x(highlightIndex)}
          y1={margin.top}
          y2={margin.top + plotHeight}
        />
      )}

      {visible.map((item) => (
        <g key={item.name}>
          <polyline
            className="series-line"
            points={item.values.map((value, index) => `${x(index)},${y(value)}`).join(' ')}
            style={{ stroke: item.color }}
          />
          {item.values.map((value, index) => (
            <circle
              key={`${item.name}-${index}`}
              className={`series-dot ${highlightIndex === index ? 'active' : ''}`}
              cx={x(index)}
              cy={y(value)}
              r={highlightIndex === index ? 5.5 : 4}
              style={{ fill: item.color }}
            >
              <title>{`${item.name} · ${labels[index]}: ${formatTick(value)}`}</title>
            </circle>
          ))}
        </g>
      ))}

      {labels.map((label, index) => (
        <g
          key={`${label}-${index}`}
          className={`axis-hit ${onSelectIndex ? 'selectable' : ''}`}
          role={onSelectIndex ? 'button' : undefined}
          tabIndex={onSelectIndex ? 0 : undefined}
          aria-label={
            onSelectIndex
              ? `${label}${series[0] ? `: ${formatTick(series[0].values[index] ?? 0)}` : ''}`
              : undefined
          }
          onClick={onSelectIndex ? () => onSelectIndex(index) : undefined}
          onKeyDown={
            onSelectIndex
              ? (event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectIndex(index);
                  }
                }
              : undefined
          }
        >
          <rect
            x={x(index) - (stepX || plotWidth) / 2}
            y={margin.top}
            width={stepX || plotWidth}
            height={plotHeight}
            fill="transparent"
          />
          <text
            className={`axis-text ${highlightIndex === index ? 'active' : ''}`}
            x={x(index)}
            y={margin.top + plotHeight + 20}
            textAnchor="middle"
          >
            {label}
          </text>
        </g>
      ))}

      {xAxisLabel && (
        <text className="axis-label" x={margin.left + plotWidth / 2} y={height - 8} textAnchor="middle">
          {xAxisLabel}
        </text>
      )}
      {yAxisLabel && (
        <text
          className="axis-label"
          x={14}
          y={margin.top + plotHeight / 2}
          transform={`rotate(-90 14 ${margin.top + plotHeight / 2})`}
          textAnchor="middle"
        >
          {yAxisLabel}
        </text>
      )}
    </svg>
  );
}
