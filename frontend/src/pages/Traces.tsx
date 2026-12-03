
import { useState } from 'react';
import { Search } from 'lucide-react';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import TraceTable from '../components/TraceTable';
import type { Trace, TraceStatus } from '../types/trace';

const mockTraces: Trace[] = [
  {
    id: 'tr_001',
    name: 'Research Assistant',
    model: 'Gemini Flash',
    status: 'Success',
    duration: '2.4s',
    tokens: 1250,
    time: '2 min ago',
  },
  {
    id: 'tr_002',
    name: 'Web Search Agent',
    model: 'Gemini Flash',
    status: 'Failed',
    duration: '5.1s',
    tokens: 2100,
    time: '10 min ago',
  },
  {
    id: 'tr_003',
    name: 'Document Analyzer',
    model: 'Gemini Pro',
    status: 'Success',
    duration: '3.8s',
    tokens: 3400,
    time: '25 min ago',
  },
  {
    id: 'tr_004',
    name: 'Research Assistant',
    model: 'Gemini Flash',
    status: 'Running',
    duration: '1.2s',
    tokens: 650,
    time: 'Just now',
  },
  {
    id: 'tr_005',
    name: 'Code Assistant',
    model: 'Gemini Pro',
    status: 'Success',
    duration: '4.6s',
    tokens: 2800,
    time: '1 hour ago',
  },
];

function Traces() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  const filteredTraces = mockTraces.filter((trace) => {
    const matchesSearch =
      trace.id.toLowerCase().includes(search.toLowerCase()) ||
      trace.name.toLowerCase().includes(search.toLowerCase());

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
              <span>{filteredTraces.length} executions</span>
            </div>

            <TraceTable traces={filteredTraces} />
          </div>
        </section>
      </main>
    </div>
  );
}

export default Traces;
