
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

const tokenData = [
  { day: 'Mon', tokens: 12000 },
  { day: 'Tue', tokens: 18000 },
  { day: 'Wed', tokens: 15000 },
  { day: 'Thu', tokens: 24000 },
  { day: 'Fri', tokens: 21000 },
  { day: 'Sat', tokens: 30000 },
  { day: 'Sun', tokens: 26000 },
];

const latencyData = [
  { day: 'Mon', latency: 2.1 },
  { day: 'Tue', latency: 3.4 },
  { day: 'Wed', latency: 2.8 },
  { day: 'Thu', latency: 4.2 },
  { day: 'Fri', latency: 3.1 },
  { day: 'Sat', latency: 2.5 },
  { day: 'Sun', latency: 2.9 },
];

const costData = [
  { model: 'Gemini Flash', cost: 8.5 },
  { model: 'Gemini Pro', cost: 6.2 },
  { model: 'Other', cost: 3.7 },
];

const statusData = [
  { name: 'Success', value: 96.8 },
  { name: 'Failed', value: 3.2 },
];

const COLORS = ['#7557ed', '#ef4444'];

export default function Analytics() {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="analytics-page">
          <div className="analytics-header">
            <div>
              <h1>Analytics</h1>
              <p>
                Understand your AI agent performance and usage.
              </p>
            </div>

            <select className="analytics-filter">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
            </select>
          </div>

          <div className="analytics-stats">
            <div className="analytics-stat-card">
              <span>Total Tokens</span>
              <h2>146K</h2>
              <p>Across all executions</p>
            </div>

            <div className="analytics-stat-card">
              <span>Avg. Latency</span>
              <h2>3.0s</h2>
              <p>Per execution</p>
            </div>

            <div className="analytics-stat-card">
              <span>Estimated Cost</span>
              <h2>$18.42</h2>
              <p>For the selected period</p>
            </div>

            <div className="analytics-stat-card">
              <span>Success Rate</span>
              <h2>96.8%</h2>
              <p>Successful executions</p>
            </div>
          </div>

          <div className="analytics-chart-grid">
            <div className="analytics-chart-card">
              <h3>Token Usage</h3>
              <p>Daily token consumption</p>

              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={tokenData}>
                  <CartesianGrid stroke="#302b4b" />
                  <XAxis dataKey="day" stroke="#a7a3c2" />
                  <YAxis stroke="#a7a3c2" />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="tokens"
                    stroke="#7557ed"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="analytics-chart-card">
              <h3>Execution Latency</h3>
              <p>Average response time in seconds</p>

              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={latencyData}>
                  <CartesianGrid stroke="#302b4b" />
                  <XAxis dataKey="day" stroke="#a7a3c2" />
                  <YAxis stroke="#a7a3c2" />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="latency"
                    stroke="#7557ed"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="analytics-chart-card">
              <h3>Cost by Model</h3>
              <p>Estimated spending per model</p>

              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={costData}>
                  <CartesianGrid stroke="#302b4b" />
                  <XAxis dataKey="model" stroke="#a7a3c2" />
                  <YAxis stroke="#a7a3c2" />
                  <Tooltip />
                  <Bar
                    dataKey="cost"
                    fill="#7557ed"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="analytics-chart-card">
              <h3>Execution Status</h3>
              <p>Success and failure distribution</p>

              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    {statusData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
