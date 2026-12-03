
import type { TraceStatus } from '../types/trace';

interface StatusBadgeProps {
  status: TraceStatus;
}

function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`status-badge ${status.toLowerCase()}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
}

export default StatusBadge;
