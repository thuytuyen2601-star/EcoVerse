import { DATA_STATUS_INFO, type DataStatus } from '../types';

export default function DataStatusBadge({
  status,
  compact = false,
}: {
  status: DataStatus;
  compact?: boolean;
}) {
  const info = DATA_STATUS_INFO[status];
  return (
    <span className={`data-status ${status.toLowerCase()} ${compact ? 'compact' : ''}`} title={info.description}>
      <i aria-hidden="true" />
      {info.label}
    </span>
  );
}
