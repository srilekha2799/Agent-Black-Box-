
import { useNavigate } from 'react-router-dom';
import type { Trace } from '../types/trace';
import StatusBadge from './StatusBadge';

interface TraceTableProps {
  traces: Trace[];
}

function TraceTable({ traces }: TraceTableProps) {
  const navigate = useNavigate();

  if (traces.length === 0) {
    return (
      <div className="empty-state">
        No executions found.
      </div>
    );
  }

  return (
    <div className="trace-table-wrapper">
      <table className="trace-table">
        <thead>
          <tr>
            <th>Agent</th>
            <th>Trace ID</th>
            <th>Status</th>
            <th>Model</th>
            <th>Duration</th>
            <th>Tokens</th>
            <th>Time</th>
          </tr>
        </thead>

        <tbody>
          {traces.map((trace) => (
            <tr
              key={trace.id}
              onClick={() => navigate(`/traces/${trace.id}`)}
              className="trace-row"
            >
              <td>{trace.name}</td>
              <td className="trace-id">{trace.id}</td>
              <td>
                <StatusBadge status={trace.status} />
              </td>
              <td>{trace.model}</td>
              <td>{trace.duration}</td>
              <td>{trace.tokens.toLocaleString()}</td>
              <td>{trace.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TraceTable;
