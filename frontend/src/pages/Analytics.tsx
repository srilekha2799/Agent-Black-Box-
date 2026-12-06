
import { useEffect, useMemo, useState } from 'react';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

interface Execution {
  execution_id: string;
  agent: string;
  status: string;
  started_at: string;
  completed_at: string | null;
}

type ExecutionStatus = 'Success' | 'Failed' | 'Running';

interface AnalyticsExecution extends Execution {
  normalizedStatus: ExecutionStatus;
  latency: number | null;
}

const API_BASE_URL = 'http://127.0.0.1:8000';

const COLORS = ['#7557ed', '#ef4444', '#f59e0b'];

const formatDuration = (seconds: number | null) => {
  if (seconds === null || !Number.isFinite(seconds)) {
    return '—';
  }

  return `${seconds.toFixed(2)}s`;
};

const normalizeStatus = (status: string): ExecutionStatus => {
  const normalized = status.toLowerCase();

  if (
    normalized === 'completed' ||
    normalized === 'success' ||
    normalized === 'successful'
  ) {
    return 'Success';
  }

  if (
    normalized === 'failed' ||
    normalized === 'failure' ||
    normalized === 'error'
  ) {
    return 'Failed';
  }

  return 'Running';
};

const getLatency = (
  startedAt: string,
  completedAt: string | null
): number | null => {
  if (!completedAt) {
    return null;
  }

  const start = new Date(startedAt).getTime();
  const end = new Date(completedAt).getTime();

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end < start
  ) {
    return null;
  }

  return (end - start) / 1000;
};

export default function Analytics() {
  const [executions, setExecutions] = useState<AnalyticsExecution[]>([]);
  const [period, setPeriod] = useState('7');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const fetchExecutions = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `${API_BASE_URL}/api/executions`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch execution data.');
        }

        const data: Execution[] = await response.json();

        const formattedData: AnalyticsExecution[] = data.map(
          (execution) => ({
            ...execution,
            normalizedStatus: normalizeStatus(execution.status),
            latency: getLatency(
              execution.started_at,
              execution.completed_at
            ),
          })
        );

        setExecutions(formattedData);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load analytics.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchExecutions();

    return () => controller.abort();
  }, []);

  /* Filter executions by selected period */

  const filteredExecutions = useMemo(() => {
    const days = Number(period);
    const now = new Date();

    const startDate = new Date(now);
    startDate.setDate(now.getDate() - days + 1);
    startDate.setHours(0, 0, 0, 0);

    return executions.filter((execution) => {
      const startedAt = new Date(execution.started_at);

      return (
        Number.isFinite(startedAt.getTime()) &&
        startedAt >= startDate &&
        startedAt <= now
      );
    });
  }, [executions, period]);

  /* Summary statistics */

  const totalExecutions = filteredExecutions.length;

  const successfulExecutions = filteredExecutions.filter(
    (execution) => execution.normalizedStatus === 'Success'
  ).length;

  const failedExecutions = filteredExecutions.filter(
    (execution) => execution.normalizedStatus === 'Failed'
  ).length;

  const runningExecutions = filteredExecutions.filter(
    (execution) => execution.normalizedStatus === 'Running'
  ).length;

  const successRate =
    totalExecutions > 0
      ? (successfulExecutions / totalExecutions) * 100
      : 0;

  const executionsWithLatency = filteredExecutions.filter(
    (execution) => execution.latency !== null
  );

  const averageLatency =
    executionsWithLatency.length > 0
      ? executionsWithLatency.reduce(
        (total, execution) =>
          total + (execution.latency ?? 0),
        0
      ) / executionsWithLatency.length
      : null;

  /* Daily execution chart */

  const dailyData = useMemo(() => {
    const days = Number(period);
    const result: {
      date: string;
      executions: number;
      latencyTotal: number;
      latencyCount: number;
    }[] = [];

    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      const dateKey = date.toLocaleDateString('en-CA');

      result.push({
        date: dateKey,
        executions: 0,
        latencyTotal: 0,
        latencyCount: 0,
      });
    }

    filteredExecutions.forEach((execution) => {
      const dateKey = new Date(
        execution.started_at
      ).toLocaleDateString('en-CA');

      const day = result.find(
        (item) => item.date === dateKey
      );

      if (day) {
        day.executions += 1;

        if (execution.latency !== null) {
          day.latencyTotal += execution.latency;
          day.latencyCount += 1;
        }
      }
    });

    return result.map((day) => ({
      day: new Date(`${day.date}T12:00:00`).toLocaleDateString(
        'en-US',
        {
          month: 'short',
          day: 'numeric',
        }
      ),
      executions: day.executions,
      latency:
        day.latencyCount > 0
          ? day.latencyTotal / day.latencyCount
          : 0,
    }));
  }, [filteredExecutions, period]);

  /* Execution count by agent */

  const agentData = useMemo(() => {
    const agentCounts: Record<string, number> = {};

    filteredExecutions.forEach((execution) => {
      const agent = execution.agent || 'Unknown Agent';

      agentCounts[agent] = (agentCounts[agent] || 0) + 1;
    });

    return Object.entries(agentCounts)
      .map(([agent, count]) => ({
        agent,
        executions: count,
      }))
      .sort((a, b) => b.executions - a.executions)
      .slice(0, 6);
  }, [filteredExecutions]);

  /* Execution status distribution */

  const statusData = [
    { name: 'Success', value: successfulExecutions },
    { name: 'Failed', value: failedExecutions },
    { name: 'Running', value: runningExecutions },
  ].filter((item) => item.value > 0);

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="analytics-page">
          {/* Header */}

          <div className="analytics-header">
            <div>
              <h1>Analytics</h1>
              <p>
                Understand your AI agent performance and usage.
              </p>
            </div>

            <select
              className="analytics-filter"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </div>

          {/* Loading */}

          {loading && (
            <div className="analytics-message">
              Loading analytics...
            </div>
          )}

          {/* Error */}

          {!loading && error && (
            <div className="analytics-message analytics-error">
              {error}
            </div>
          )}

          {!loading && !error && (
            <>
              {/* Summary Cards */}

              <div className="analytics-stats">
                <div className="analytics-stat-card">
                  <span>Total Executions</span>
                  <h2>{totalExecutions}</h2>
                  <p>For the selected period</p>
                </div>

                <div className="analytics-stat-card">
                  <span>Avg. Latency</span>
                  <h2>{formatDuration(averageLatency)}</h2>
                  <p>Completed executions</p>
                </div>

                <div className="analytics-stat-card">
                  <span>Failed Executions</span>
                  <h2>{failedExecutions}</h2>
                  <p>Executions that failed</p>
                </div>

                <div className="analytics-stat-card">
                  <span>Success Rate</span>
                  <h2>
                    {totalExecutions > 0
                      ? `${successRate.toFixed(1)}%`
                      : '—'}
                  </h2>
                  <p>Successful executions</p>
                </div>
              </div>

              {/* Charts */}

              <div className="analytics-chart-grid">
                {/* Execution Volume */}

                <div className="analytics-chart-card">
                  <h3>Execution Volume</h3>
                  <p>Daily execution count</p>

                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={dailyData}>
                      <CartesianGrid
                        stroke="#302b4b"
                        strokeDasharray="3 3"
                      />

                      <XAxis
                        dataKey="day"
                        stroke="#a7a3c2"
                        tick={{ fontSize: 12 }}
                      />

                      <YAxis
                        stroke="#a7a3c2"
                        allowDecimals={false}
                        tick={{ fontSize: 12 }}
                      />

                      <Tooltip
                        contentStyle={{
                          background: '#171426',
                          border: '1px solid #393253',
                          borderRadius: '10px',
                          color: '#e5e1f5',
                        }}
                      />

                      <Line
                        type="monotone"
                        dataKey="executions"
                        name="Executions"
                        stroke="#7557ed"
                        strokeWidth={3}
                        dot={{ r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Execution Latency */}

                <div className="analytics-chart-card">
                  <h3>Execution Latency</h3>
                  <p>Average response time in seconds</p>

                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={dailyData}>
                      <CartesianGrid
                        stroke="#302b4b"
                        strokeDasharray="3 3"
                      />

                      <XAxis
                        dataKey="day"
                        stroke="#a7a3c2"
                        tick={{ fontSize: 12 }}
                      />

                      <YAxis
                        stroke="#a7a3c2"
                        tick={{ fontSize: 12 }}
                      />

                      <Tooltip
                        contentStyle={{
                          background: '#171426',
                          border: '1px solid #393253',
                          borderRadius: '10px',
                          color: '#e5e1f5',
                        }}
                      />

                      <Line
                        type="monotone"
                        dataKey="latency"
                        name="Latency"
                        stroke="#a78bfa"
                        strokeWidth={3}
                        dot={{ r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Executions by Agent */}

                <div className="analytics-chart-card">
                  <h3>Executions by Agent</h3>
                  <p>Execution count per agent</p>

                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={agentData}>
                      <CartesianGrid
                        stroke="#302b4b"
                        strokeDasharray="3 3"
                      />

                      <XAxis
                        dataKey="agent"
                        stroke="#a7a3c2"
                        tick={{ fontSize: 11 }}
                        interval={0}
                      />

                      <YAxis
                        stroke="#a7a3c2"
                        allowDecimals={false}
                        tick={{ fontSize: 12 }}
                      />

                      <Tooltip
                        contentStyle={{
                          background: '#171426',
                          border: '1px solid #393253',
                          borderRadius: '10px',
                          color: '#e5e1f5',
                        }}
                      />

                      <Bar
                        dataKey="executions"
                        name="Executions"
                        fill="#7557ed"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Execution Status */}

                <div className="analytics-chart-card">
                  <h3>Execution Status</h3>
                  <p>Success, failure, and running distribution</p>

                  {statusData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={statusData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={90}
                          label={({ name, percent }) =>
                            `${name} ${((percent ?? 0) * 100).toFixed(1)}%`
                          }
                        >
                          {statusData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={COLORS[index]}
                            />
                          ))}
                        </Pie>

                        <Tooltip
                          contentStyle={{
                            background: '#171426',
                            border: '1px solid #393253',
                            borderRadius: '10px',
                            color: '#e5e1f5',
                          }}
                        />

                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="analytics-empty">
                      No execution data available.
                    </div>
                  )}
                </div>
              </div>

              {/* Empty Data Notice */}

              {filteredExecutions.length === 0 && (
                <div className="analytics-message">
                  No executions found for this period.
                  Try selecting a longer time range.
                </div>
              )}

              <p className="analytics-note">
                Token usage and estimated cost are not available
                from the current backend API.
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
