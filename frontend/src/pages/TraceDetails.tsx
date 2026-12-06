
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  Clock,
  Coins,
  Zap,
  GitBranch,
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';

const API_BASE_URL = 'http://127.0.0.1:8000';

type Execution = {
  execution_id: string;
  agent: string;
  status: string;
  started_at: string;
  completed_at: string | null;
  total_events?: number;
};

type ExecutionEvent = {
  id: number;
  execution_id: string;
  agent?: string;
  tool?: string | null;
  timestamp?: string;
  input?: string | null;
  output?: string | null;
  status?: string;
  error?: string | null;
  attempt?: number;
};

function formatDuration(
  startedAt: string,
  completedAt: string | null
) {
  if (!completedAt) return 'Running';

  const start = new Date(startedAt).getTime();
  const end = new Date(completedAt).getTime();

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return '—';
  }

  const seconds = Math.max(0, (end - start) / 1000);

  return seconds < 60
    ? `${seconds.toFixed(1)}s`
    : `${(seconds / 60).toFixed(1)} min`;
}

function formatDate(dateString?: string | null) {
  if (!dateString) return 'Not available';

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return 'Not available';
  }

  return date.toLocaleString();
}

function getExecutionStatus(status: string) {
  const normalizedStatus = status.toLowerCase();

  if (
    normalizedStatus === 'completed' ||
    normalizedStatus === 'success'
  ) {
    return 'Success';
  }

  if (
    normalizedStatus === 'failed' ||
    normalizedStatus === 'error'
  ) {
    return 'Failed';
  }

  return 'Running';
}

function TraceDetails() {
  const { traceId } = useParams<{ traceId: string }>();

  const [execution, setExecution] = useState<Execution | null>(null);
  const [events, setEvents] = useState<ExecutionEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!traceId) {
      setError('No trace ID was provided.');
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchTrace = async () => {
      try {
        setLoading(true);
        setError('');

        const encodedTraceId = encodeURIComponent(traceId);

        const executionResponse = await fetch(
          `${API_BASE_URL}/api/executions/${encodedTraceId}`,
          { signal: controller.signal }
        );

        if (!executionResponse.ok) {
          if (executionResponse.status === 404) {
            throw new Error(
              'Execution not found in the backend.'
            );
          }

          throw new Error(
            `Failed to load execution (${executionResponse.status}).`
          );
        }

        const executionData: Execution =
          await executionResponse.json();

        setExecution(executionData);

        const eventsResponse = await fetch(
          `${API_BASE_URL}/api/executions/${encodedTraceId}/events`,
          { signal: controller.signal }
        );

        if (!eventsResponse.ok) {
          throw new Error(
            `Failed to load execution events (${eventsResponse.status}).`
          );
        }

        const eventsData: ExecutionEvent[] =
          await eventsResponse.json();

        setEvents(
          Array.isArray(eventsData) ? eventsData : []
        );
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTrace();

    return () => {
      controller.abort();
    };
  }, [traceId]);

  const pageLayout = (content: ReactNode) => (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="dashboard-content">
          {content}
        </section>
      </main>
    </div>
  );

  if (loading) {
    return pageLayout(
      <p>Loading trace details...</p>
    );
  }

  if (error || !execution) {
    return pageLayout(
      <>
        <h1>Trace not found</h1>
        <p>
          {error ||
            'The requested execution could not be found.'}
        </p>

        <Link to="/traces" className="back-link">
          <ArrowLeft size={18} />
          Back to executions
        </Link>
      </>
    );
  }

  const status = getExecutionStatus(execution.status);

  const duration = formatDuration(
    execution.started_at,
    execution.completed_at
  );

  const failedEvent = events.find(
    (event) =>
      event.error ||
      event.status?.toLowerCase() === 'failed'
  );

  const graphPath =
    `/execution-graph/${encodeURIComponent(
      execution.execution_id
    )}`;

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="dashboard-content">
          <Link to="/traces" className="back-link">
            <ArrowLeft size={18} />
            Back to executions
          </Link>

          <div className="page-heading trace-detail-heading">
            <div>
              <h1>{execution.agent}</h1>
              <p>
                Trace ID: {execution.execution_id}
              </p>
            </div>

            <div className="trace-heading-actions">
              <StatusBadge status={status} />

              <Link
                to={graphPath}
                className="view-graph-button"
              >
                <GitBranch size={17} />
                View Execution Graph
              </Link>
            </div>
          </div>

          <div className="trace-detail-stats">
            <div className="detail-stat">
              <Clock />
              <span>Duration</span>
              <strong>{duration}</strong>
            </div>

            <div className="detail-stat">
              <Zap />
              <span>Total Tokens</span>
              <strong>—</strong>
            </div>

            <div className="detail-stat">
              <Coins />
              <span>Estimated Cost</span>
              <strong>—</strong>
            </div>
          </div>

          <div className="detail-grid">
            <div className="detail-panel">
              <h2>Execution Information</h2>

              <div className="detail-row">
                <span>Model</span>
                <strong>Not provided by API</strong>
              </div>

              <div className="detail-row">
                <span>Total Events</span>
                <strong>
                  {execution.total_events ?? events.length}
                </strong>
              </div>

              <div className="detail-row">
                <span>Started At</span>
                <strong>
                  {formatDate(execution.started_at)}
                </strong>
              </div>

              <div className="detail-row">
                <span>Completed At</span>
                <strong>
                  {formatDate(execution.completed_at)}
                </strong>
              </div>
            </div>

            <div className="detail-panel">
              <h2>Execution Timeline</h2>

              <div className="timeline-item">
                <CheckCircle2 />

                <div>
                  <strong>Agent Started</strong>
                  <p>
                    {formatDate(execution.started_at)}
                  </p>
                </div>
              </div>

              {events.map((event) => {
                const eventFailed =
                  Boolean(event.error) ||
                  event.status?.toLowerCase() === 'failed';

                return (
                  <div
                    className="timeline-item"
                    key={event.id}
                  >
                    {eventFailed
                      ? <CircleAlert />
                      : <CheckCircle2 />}

                    <div>
                      <strong>
                        {event.tool || 'Agent Event'}
                      </strong>

                      <p>
                        {event.error ||
                          event.status ||
                          'Event recorded'}
                      </p>

                      {event.timestamp && (
                        <p>
                          {formatDate(event.timestamp)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="timeline-item">
                {status === 'Failed'
                  ? <CircleAlert />
                  : <CheckCircle2 />}

                <div>
                  <strong>
                    {status === 'Failed'
                      ? 'Execution Failed'
                      : status === 'Running'
                        ? 'Execution Running'
                        : 'Execution Completed'}
                  </strong>

                  <p>
                    {failedEvent?.error || duration}
                  </p>

                  {execution.completed_at && (
                    <p>
                      {formatDate(execution.completed_at)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {events.map((event) => (
            <div
              className="detail-panel detail-full"
              key={`event-${event.id}`}
            >
              <h2>
                {event.tool || 'Event Details'}
              </h2>

              <h3>Input</h3>
              <pre>
                {event.input || 'No input recorded.'}
              </pre>

              <h3>Output</h3>
              <pre>
                {event.output || 'No output recorded.'}
              </pre>

              {event.error && (
                <>
                  <h3>Error</h3>
                  <pre>{event.error}</pre>
                </>
              )}
            </div>
          ))}

          {events.length === 0 && (
            <div className="detail-panel detail-full">
              <h2>Execution Events</h2>
              <p>
                No events have been recorded for this
                execution yet.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default TraceDetails;
