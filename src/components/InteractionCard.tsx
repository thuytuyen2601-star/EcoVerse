import { ArrowLeftRight, BookOpen, FlaskConical, Lightbulb, ListChecks, Users } from 'lucide-react';
import type { InteractionSpec } from '../data/interactions';
import DataStatusBadge from './DataStatusBadge';

interface Props {
  spec: InteractionSpec;
  /** Danh sách quan hệ cùng bài để học sinh chuyển nhanh. */
  options?: InteractionSpec[];
  onSelect?: (id: string) => void;
}

function SignBadge({ sign }: { sign: '+' | '-' | '0' }) {
  const label = sign === '+' ? 'có lợi (+)' : sign === '-' ? 'bị hại (–)' : 'không đổi (0)';
  return <span className={`sign-badge sign-${sign === '+' ? 'plus' : sign === '-' ? 'minus' : 'zero'}`}>{label}</span>;
}

/**
 * Thẻ mô tả một quan hệ sinh thái với đủ sáu thành phần bắt buộc.
 * Dấu +/– chỉ là phần tóm tắt; nội dung tương tác nằm trong phần chữ.
 */
export default function InteractionCard({ spec, options, onSelect }: Props) {
  return (
    <div className="interaction-card">
      <div className="interaction-head">
        <div>
          <span className="eyebrow">
            {spec.group === 'support' ? 'QUAN HỆ HỖ TRỢ' : 'QUAN HỆ ĐỐI KHÁNG'}
          </span>
          <h3>{spec.name}</h3>
          <p className="interaction-example">{spec.example}</p>
        </div>
        <DataStatusBadge status={spec.dataStatus} />
      </div>

      {options && options.length > 1 && (
        <div className="relation-switch" role="group" aria-label="Chọn quan hệ để so sánh">
          {options.map((option) => (
            <button
              key={option.id}
              className={option.id === spec.id ? 'active' : ''}
              aria-pressed={option.id === spec.id}
              onClick={() => onSelect?.(option.id)}
            >
              {option.name}
            </button>
          ))}
        </div>
      )}

      <dl className="interaction-fields">
        <div>
          <dt>
            <Users size={14} /> Sinh vật tham gia
          </dt>
          <dd>{spec.participants}</dd>
        </div>
        <div>
          <dt>
            <ListChecks size={14} /> Điều kiện xảy ra
          </dt>
          <dd>{spec.conditions}</dd>
        </div>
        <div>
          <dt>
            <ArrowLeftRight size={14} /> Cách thức tương tác
          </dt>
          <dd>{spec.mechanism}</dd>
        </div>
      </dl>

      <div className="effect-grid">
        <div className="effect-box">
          <span className="effect-title">Tác động lên sinh vật A</span>
          <SignBadge sign={spec.effectA.sign} />
          <p>{spec.effectA.detail}</p>
        </div>
        <div className="effect-box">
          <span className="effect-title">Tác động lên sinh vật B</span>
          <SignBadge sign={spec.effectB.sign} />
          <p>{spec.effectB.detail}</p>
        </div>
      </div>

      <div className="interaction-block">
        <h4>
          <BookOpen size={15} /> Kết quả quan sát được
        </h4>
        <ul className="observe-list">
          {spec.observable.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="interaction-block task">
        <h4>
          <Lightbulb size={15} /> Nhiệm vụ phân biệt
        </h4>
        <p>{spec.distinguishTask}</p>
        <p className="muted">
          <strong>Dễ nhầm với:</strong> {spec.confusableWith}
        </p>
        <p className="muted">
          <strong>Bằng chứng cần có:</strong> {spec.evidenceNeeded}
        </p>
      </div>

      <p className="interaction-caution">
        <FlaskConical size={14} /> Dấu +/– chỉ tóm tắt hướng tác động. Kết luận một quan hệ cần chỉ ra sinh vật tham
        gia, điều kiện, cơ chế và bằng chứng đo được cho từng bên.
      </p>
    </div>
  );
}
