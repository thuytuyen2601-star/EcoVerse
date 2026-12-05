import type { DataStatus } from '../types';

/**
 * Sơ đồ TĨNH biểu diễn phân hoá ổ sinh thái qua nhiều thế hệ.
 *
 * Cố ý không dùng thanh trượt thời gian: thanh trượt tạo cảm giác tiến hoá
 * xảy ra tức thời, trong khi phân li ổ sinh thái là biến đổi di truyền tích luỹ
 * qua nhiều thế hệ dưới tác động của chọn lọc tự nhiên.
 */
const GROUPS = ['Rất nhỏ', 'Nhỏ', 'Trung bình', 'Lớn', 'Rất lớn'];
const Y_MAX = 50;

interface Stage {
  generation: string;
  caption: string;
  speciesI: number[];
  speciesII: number[];
}

const STAGES: Stage[] = [
  {
    generation: 'Thế hệ đầu',
    caption: 'Hai loài còn chồng lấp mạnh: cùng khai thác nhóm thức ăn trung bình.',
    speciesI: [10, 25, 45, 15, 5],
    speciesII: [12, 24, 42, 18, 4],
  },
  {
    generation: 'Nhiều thế hệ sau',
    caption: 'Cá thể khai thác nhóm thức ăn nhỏ hơn có lợi thế và để lại nhiều con hơn.',
    speciesI: [12, 26, 43, 15, 4],
    speciesII: [20, 26, 32, 16, 6],
  },
  {
    generation: 'Tiếp tục chọn lọc',
    caption: 'Phổ sử dụng của loài II dịch dần sang nhóm rất nhỏ và nhỏ.',
    speciesI: [15, 28, 40, 13, 4],
    speciesII: [28, 28, 26, 12, 6],
  },
  {
    generation: 'Thế hệ về sau',
    caption: 'Hai phổ tách xa nhau: mức chồng lấp giảm, hai loài cùng tồn tại.',
    speciesI: [18, 30, 38, 11, 3],
    speciesII: [35, 30, 20, 10, 5],
  },
];

const WIDTH = 150;
const HEIGHT = 96;
const PAD = 12;

function points(values: number[]): string {
  const step = (WIDTH - PAD * 2) / (values.length - 1);
  return values
    .map((value, index) => {
      const x = PAD + step * index;
      const y = HEIGHT - PAD - (value / Y_MAX) * (HEIGHT - PAD * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

interface Props {
  dataStatus?: DataStatus;
}

export default function NicheDivergenceDiagram({ dataStatus = 'TEXTBOOK' }: Props) {
  return (
    <figure className="divergence-figure">
      <figcaption className="divergence-caption">
        <strong>Sơ đồ phân hoá ổ sinh thái qua các thế hệ</strong>
        <span className="divergence-status">Nhãn dữ liệu: {dataStatus}</span>
      </figcaption>

      <div className="divergence-grid">
        {STAGES.map((stage, stageIndex) => (
          <div className="divergence-panel" key={stage.generation}>
            <div className="divergence-panel-head">
              <span className="divergence-stage">{stage.generation}</span>
              <span className="divergence-axis">0–{Y_MAX}%</span>
            </div>
            <svg
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              className="divergence-svg"
              role="img"
              aria-label={`${stage.generation}: phổ sử dụng nguồn sống của loài I và loài II`}
            >
              <line
                x1={PAD}
                y1={HEIGHT - PAD}
                x2={WIDTH - PAD}
                y2={HEIGHT - PAD}
                className="divergence-axis-line"
              />
              <polyline points={points(stage.speciesI)} className="divergence-line-one" />
              <polyline points={points(stage.speciesII)} className="divergence-line-two" />
              {GROUPS.map((group, index) => {
                const step = (WIDTH - PAD * 2) / (GROUPS.length - 1);
                return (
                  <text
                    key={group}
                    x={PAD + step * index}
                    y={HEIGHT - 3}
                    className="divergence-tick"
                    textAnchor="middle"
                  >
                    {index + 1}
                  </text>
                );
              })}
            </svg>
            <p className="divergence-stage-caption">{stage.caption}</p>
            {stageIndex < STAGES.length - 1 ? <span className="divergence-arrow">→</span> : null}
          </div>
        ))}
      </div>

      <div className="divergence-legend">
        <span className="legend-item">
          <span className="legend-swatch swatch-one" /> Loài I
        </span>
        <span className="legend-item">
          <span className="legend-swatch swatch-two" /> Loài II
        </span>
        <span className="divergence-groups">Nhóm thức ăn 1–5: {GROUPS.join(' · ')}</span>
      </div>

      <p className="divergence-note">
        Sơ đồ minh hoạ quá trình chọn lọc tự nhiên dưới áp lực cạnh tranh, không phải mô phỏng thời
        gian thực: mỗi khung là một giai đoạn tiến hoá, không phải một bước kéo thanh trượt. Thay đổi
        hành vi tức thời của cá thể không tạo ra phân li ổ sinh thái.
      </p>
    </figure>
  );
}
