
import { useCallback, useEffect, useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import TraceTable from '../components/TraceTable';
import type { Trace } from '../types/trace';

interface ApiExecution {
  execution_id: string;
  agent: string;
  status: string;
  started_at: string | null;
  completed_at: string | null;
}

const API_BASE_URL = 'http://127.0.0.1:8000';

function formatStatus(status: string): Trace['status'] {
  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus === 'failed' || normalizedStatus === 'error') {
    return 'Failed';
  }

  if (normalizedStatus === 'running') {
    return 'Running';
  }

  return 'Success';
}

function formatDuration(
  startedAt: string | null,
  completedAt: string | null,
): string {
  if (!startedAt) return '—';

  const start = new Date(startedAt).getTime();
  const end = completedAt
    ? new Date(completedAt).getTime()
    : Date.now();

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return '—';
  }

  const seconds = Math.max(0, (end - start) / 1000);

  return seconds < 60
    ? `${seconds.toFixed(1)}s`
    : `${(seconds / 60).toFixed(1)} min`;
}

function formatTime(dateString: string | null): string {
  if (!dateString) return '—';

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return '—';

  const seconds = Math.floor(
    (Date.now() - date.getTime()) / 1000,
  );

  if (seconds < 60) return 'Just now';

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days} day${days > 1 ? 's' : ''} ago`;
}

function Traces() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  const [traces, setTraces] = useState<Trace[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchExecutions = useCallback(async (manual = false) => {
    try {
      if (manual) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const response = await fetch(
        `${API_BASE_URL}/api/executions`,
      );

      if (!response.ok) {
        throw new Error(
          `Failed to fetch executions. Status: ${response.status}`,
        );
      }

      const data: ApiExecution[] = await response.json();

      const convertedTraces: Trace[] = data.map((execution) => ({
        id: execution.execution_id,
        name: execution.agent,
        model: '—',
        status: formatStatus(execution.status),
        duration: formatDuration(
          execution.started_at,
          execution.completed_at,
        ),
        tokens: 0,
        time: formatTime(execution.started_at),
      }));

      setTraces(convertedTraces);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load executions.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchExecutions();

    const intervalId = window.setInterval(() => {
      fetchExecutions(true);
    }, 30000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [fetchExecutions]);

  const filteredTraces = traces.filter((trace) => {
    const searchTerm = search.toLowerCase().trim();

    const matchesSearch =
      trace.id.toLowerCase().includes(searchTerm) ||
      trace.name.toLowerCase().includes(searchTerm);

    const matchesStatus =
      status === 'All' || trace.status === status;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="dashboard-content">
          <div className="page-heading">
            <div>
              <h1>Execution History</h1>
              <p>Track and inspect your AI agent executions.</p>
            </div>

            <button
              type="button"
              className="primary-button"
              onClick={() => fetchExecutions(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'refresh-icon spinning' : 'refresh-icon'}
              />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          <div className="trace-toolbar">
            <div className="trace-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search agent or trace ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="trace-filter"
            >
              <option value="All">All statuses</option>
              <option value="Success">Success</option>
              <option value="Failed">Failed</option>
              <option value="Running">Running</option>
            </select>
          </div>

          <div className="trace-list-card">
            <div className="trace-list-heading">
              <h2>Agent Executions</h2>

              <span>
                {loading
                  ? 'Loading...'
                  : `${filteredTraces.length} executions`}
              </span>
            </div>

            {loading && (
              <p className="empty-state">
                Loading executions from your backend...
              </p>
            )}

            {!loading && error && (
              <div>
                <p className="error-message">{error}</p>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() => fetchExecutions(true)}
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && traces.length === 0 && (
              <p className="empty-state">
                No executions found yet. Run an agent to see its execution here.
              </p>
            )}

            {!loading &&
              !error &&
              traces.length > 0 &&
              filteredTraces.length === 0 && (
                <p className="empty-state">
                  No executions match your search or status filter.
                </p>
              )}

            {!loading && !error && filteredTraces.length > 0 && (
              <TraceTable traces={filteredTraces} />
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Traces;
