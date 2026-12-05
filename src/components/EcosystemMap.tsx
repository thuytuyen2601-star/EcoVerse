import { useMemo, useState } from 'react';
import { Compass, Info } from 'lucide-react';
import {
  LINK_TYPE_INFO,
  TROPHIC_GROUP_INFO,
  unverifiedLinks,
  verifiedLinks,
} from '../data/ecosystems';
import type { EcosystemSpec } from '../data/ecosystems';
import DataStatusBadge from './DataStatusBadge';

interface Props {
  ecosystem: EcosystemSpec;
  /** Chỉ số nguồn sống theo vùng (0–100) từ bộ máy mô phỏng. */
  resourceByZone?: Record<string, number>;
}

/**
 * Bản đồ 2D tương tác: vùng sinh cảnh, loài, liên kết dinh dưỡng và đường di
 * chuyển. Liên kết chưa xác minh được vẽ nét đứt và không dùng để kết luận.
 */
export default function EcosystemMap({ ecosystem, resourceByZone }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [showLinks, setShowLinks] = useState(true);
  const [showPaths, setShowPaths] = useState(true);
  const [groupFilter, setGroupFilter] = useState<string>('all');

  const species = useMemo(
    () => ecosystem.species.filter((item) => groupFilter === 'all' || item.group === groupFilter),
    [ecosystem.species, groupFilter],
  );
  const visibleIds = new Set(species.map((item) => item.id));
  const links = ecosystem.links.filter((link) => visibleIds.has(link.from) && visibleIds.has(link.to));
  const selectedSpecies = ecosystem.species.find((item) => item.id === selected) ?? null;
  const byId = new Map(ecosystem.species.map((item) => [item.id, item]));

  return (
    <div className="ecosystem-map">
      <div className="map-toolbar">
        <label className="map-filter">
          <Compass size={14} />
          <span>Nhóm sinh vật</span>
          <select value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)}>
            <option value="all">Tất cả nhóm</option>
            {Object.entries(TROPHIC_GROUP_INFO).map(([key, info]) => (
              <option key={key} value={key}>
                {info.label}
              </option>
            ))}
          </select>
        </label>
        <label className="switch">
          <input type="checkbox" checked={showLinks} onChange={(event) => setShowLinks(event.target.checked)} />
          <span>Liên kết dinh dưỡng</span>
        </label>
        <label className="switch">
          <input type="checkbox" checked={showPaths} onChange={(event) => setShowPaths(event.target.checked)} />
          <span>Đường di chuyển</span>
        </label>
      </div>

      <svg
        className="map-canvas"
        viewBox="0 0 100 100"
        role="img"
        aria-label={`Bản đồ hệ sinh thái ${ecosystem.name}`}
      >
        <defs>
          <marker id="arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3" markerHeight="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 z" fill="#4a5568" />
          </marker>
        </defs>

        {ecosystem.zones.map((zone) => (
          <g key={zone.id}>
            <rect
              x={zone.x}
              y={zone.y}
              width={zone.width}
              height={zone.height}
              rx="2"
              fill={zone.fill}
              stroke="#2d3748"
              strokeOpacity="0.25"
              strokeWidth="0.3"
            />
            <text x={zone.x + 1.4} y={zone.y + 3.4} className="zone-label">
              {zone.name}
            </text>
            {resourceByZone && (
              <text x={zone.x + 1.4} y={zone.y + zone.height - 1.6} className="zone-resource">
                Nguồn sống: {Math.round(resourceByZone[zone.id] ?? 0)}%
              </text>
            )}
          </g>
        ))}

        {showPaths &&
          species.map((item) =>
            item.path.length > 1 ? (
              <polyline
                key={`path-${item.id}`}
                points={item.path.map((point) => `${point.x},${point.y}`).join(' ')}
                fill="none"
                stroke={TROPHIC_GROUP_INFO[item.group].color}
                strokeOpacity="0.55"
                strokeWidth="0.45"
                strokeDasharray="1.2 1.2"
              />
            ) : null,
          )}

        {showLinks &&
          links.map((link) => {
            const from = byId.get(link.from);
            const to = byId.get(link.to);
            if (!from || !to) return null;
            const unverified = link.status === 'UNVERIFIED';
            return (
              <line
                key={`${link.from}-${link.to}-${link.type}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={unverified ? '#c05621' : '#4a5568'}
                strokeWidth="0.4"
                strokeDasharray={unverified ? '1.4 1.4' : undefined}
                markerEnd="url(#arrow)"
                opacity={unverified ? 0.75 : 0.85}
              >
                <title>
                  {from.name} → {to.name}: {LINK_TYPE_INFO[link.type].label} ({link.status})
                </title>
              </line>
            );
          })}

        {species.map((item) => {
          const active = item.id === selected;
          return (
            <g
              key={item.id}
              className={`map-node ${active ? 'active' : ''}`}
              onClick={() => setSelected(active ? null : item.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelected(active ? null : item.id);
                }
              }}
            >
              <circle
                cx={item.x}
                cy={item.y}
                r={active ? 2.6 : 2}
                fill={TROPHIC_GROUP_INFO[item.group].color}
                stroke={item.status === 'UNVERIFIED' ? '#c05621' : '#ffffff'}
                strokeWidth="0.45"
                strokeDasharray={item.status === 'UNVERIFIED' ? '0.8 0.6' : undefined}
              />
              <text x={item.x} y={item.y + 4.6} className="species-label">
                {item.name}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="map-legend">
        {Object.entries(TROPHIC_GROUP_INFO).map(([key, info]) => (
          <span key={key}>
            <i style={{ background: info.color }} /> {info.label}
          </span>
        ))}
        <span>
          <i className="dashed" /> Liên kết chưa xác minh
        </span>
      </div>

      {selectedSpecies ? (
        <div className="map-detail">
          <div className="map-detail-head">
            <div>
              <strong>{selectedSpecies.name}</strong>
              <em>{selectedSpecies.latin}</em>
            </div>
            <DataStatusBadge status={selectedSpecies.status} compact />
          </div>
          <p>{selectedSpecies.note}</p>
          <p className="muted">
            Nhóm dinh dưỡng: {TROPHIC_GROUP_INFO[selectedSpecies.group].label} · Vùng sinh cảnh:{' '}
            {ecosystem.zones.find((zone) => zone.id === selectedSpecies.zoneId)?.name ?? '—'}
          </p>
          <ul className="link-list">
            {ecosystem.links
              .filter((link) => link.from === selectedSpecies.id || link.to === selectedSpecies.id)
              .map((link) => {
                const other = link.from === selectedSpecies.id ? link.to : link.from;
                const direction = link.from === selectedSpecies.id ? '→' : '←';
                return (
                  <li key={`${link.from}-${link.to}-${link.type}`}>
                    <span>
                      {direction} {byId.get(other)?.name ?? other}
                    </span>
                    <span className="muted"> {LINK_TYPE_INFO[link.type].label}</span>
                    <DataStatusBadge status={link.status} compact />
                  </li>
                );
              })}
          </ul>
        </div>
      ) : (
        <p className="map-hint">
          <Info size={14} /> Chọn một điểm tròn trên bản đồ để xem thông tin loài và các liên kết dinh dưỡng của nó.
        </p>
      )}

      <details className="lab-details">
        <summary>
          Bảng dữ liệu: {ecosystem.species.length} loài, {verifiedLinks(ecosystem).length} liên kết đã xác minh,{' '}
          {unverifiedLinks(ecosystem).length} liên kết chưa xác minh
        </summary>
        <table className="data-table">
          <caption>Vùng sinh cảnh và mức sẵn có nước tương đối</caption>
          <thead>
            <tr>
              <th scope="col">Vùng sinh cảnh</th>
              <th scope="col">Mô tả</th>
              <th scope="col">Nước (0–1)</th>
              <th scope="col">Nguồn sống hiện tại</th>
            </tr>
          </thead>
          <tbody>
            {ecosystem.zones.map((zone) => (
              <tr key={zone.id}>
                <th scope="row">{zone.name}</th>
                <td>{zone.description}</td>
                <td>{(zone.water ?? 0.5).toFixed(2)}</td>
                <td>{resourceByZone ? `${Math.round(resourceByZone[zone.id] ?? 0)}%` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <table className="data-table">
          <caption>Liên kết dinh dưỡng</caption>
          <thead>
            <tr>
              <th scope="col">Từ</th>
              <th scope="col">Đến</th>
              <th scope="col">Kiểu quan hệ</th>
              <th scope="col">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {ecosystem.links.map((link) => (
              <tr key={`${link.from}-${link.to}-${link.type}`}>
                <td>{byId.get(link.from)?.name ?? link.from}</td>
                <td>{byId.get(link.to)?.name ?? link.to}</td>
                <td>{LINK_TYPE_INFO[link.type].label}</td>
                <td>
                  <DataStatusBadge status={link.status} compact />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <h4>Phạm vi và cảnh báo khoa học</h4>
        <p>{ecosystem.scope}</p>
        <p className="muted">{ecosystem.caution}</p>
        <h4>Nguồn tham khảo</h4>
        <ul className="source-list">
          {ecosystem.sources.map((source) => (
            <li key={source}>{source}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
