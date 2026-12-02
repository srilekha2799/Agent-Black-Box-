
import {
  Activity,
  CheckCircle2,
  Coins,
  Zap,
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';

function Dashboard() {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="dashboard-content">
          <div className="page-heading">
            <div>
              <h1>Overview</h1>
              <p>Monitor your AI agent performance.</p>
            </div>

            <button className="primary-button">
              + New Project
            </button>
          </div>

          <div className="stats-grid">
            <StatCard
              title="Total Executions"
              value="1,284"
              change="+12.5% from last week"
              icon={Activity}
            />

            <StatCard
              title="Success Rate"
              value="96.8%"
              change="+2.4% from last week"
              icon={CheckCircle2}
            />

            <StatCard
              title="Token Usage"
              value="2.4M"
              change="Tokens used this month"
              icon={Zap}
            />

            <StatCard
              title="Estimated Cost"
              value="$18.42"
              change="This month's usage"
              icon={Coins}
            />
          </div>

          <div className="recent-section">
            <h2>Recent Executions</h2>
            <p>Your latest AI agent activity will appear here.</p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
