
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

const traceData: Record<string, any> = {
  tr_001: {
    name: 'Research Assistant',
    model: 'Gemini Flash',
    status: 'Success',
    duration: '2.4s',
    tokens: 1250,
    inputTokens: 850,
    outputTokens: 400,
    cost: '$0.002',
    prompt: 'Research the latest AI engineering trends.',
    response: 'AI engineering is evolving rapidly...',
    tools: ['Web Search', 'Summarizer'],
    error: null,
  },

  tr_002: {
    name: 'Web Search Agent',
    model: 'Gemini Flash',
    status: 'Failed',
    duration: '5.1s',
    tokens: 2100,
    inputTokens: 1400,
    outputTokens: 700,
    cost: '$0.004',
    prompt: 'Find recent research papers about AI agents.',
    response: '',
    tools: ['Web Search'],
    error: 'Tool execution failed: Request timed out.',
  },

  tr_003: {
    name: 'Document Analyzer',
    model: 'Gemini Pro',
    status: 'Success',
    duration: '3.8s',
    tokens: 3400,
    inputTokens: 2200,
    outputTokens: 1200,
    cost: '$0.012',
    prompt: 'Summarize the uploaded document.',
    response: 'The document discusses...',
    tools: ['Document Loader'],
    error: null,
  },

  tr_004: {
    name: 'Research Assistant',
    model: 'Gemini Flash',
    status: 'Running',
    duration: '1.2s',
    tokens: 650,
    inputTokens: 500,
    outputTokens: 150,
    cost: '$0.001',
    prompt: 'Analyze the latest AI developments.',
    response: 'Processing...',
    tools: ['Web Search'],
    error: null,
  },

  tr_005: {
    name: 'Code Assistant',
    model: 'Gemini Pro',
    status: 'Success',
    duration: '4.6s',
    tokens: 2800,
    inputTokens: 1800,
    outputTokens: 1000,
    cost: '$0.010',
    prompt: 'Explain this Python code.',
    response: 'The code performs...',
    tools: ['Code Analyzer'],
    error: null,
  },
};

function TraceDetails() {
  const { traceId } = useParams();
  const trace = traceData[traceId || ''];

  if (!trace) {
    return (
      <div className="app-layout">
        <Sidebar />

        <main className="main-content">
          <Navbar />

          <div className="dashboard-content">
            <h1>Trace not found</h1>
            <Link to="/traces">Back to executions</Link>
          </div>
        </main>
      </div>
    );
  }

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
              <h1>{trace.name}</h1>
              <p>Trace ID: {traceId}</p>
            </div>

            <div className="trace-heading-actions">
              <StatusBadge status={trace.status} />

              <Link
                to={`/execution-graph/${traceId}`}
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
              <strong>{trace.duration}</strong>
            </div>

            <div className="detail-stat">
              <Zap />
              <span>Total Tokens</span>
              <strong>{trace.tokens.toLocaleString()}</strong>
            </div>

            <div className="detail-stat">
              <Coins />
              <span>Estimated Cost</span>
              <strong>{trace.cost}</strong>
            </div>
          </div>

          <div className="detail-grid">
            <div className="detail-panel">
              <h2>Execution Information</h2>

              <div className="detail-row">
                <span>Model</span>
                <strong>{trace.model}</strong>
              </div>

              <div className="detail-row">
                <span>Input Tokens</span>
                <strong>{trace.inputTokens}</strong>
              </div>

              <div className="detail-row">
                <span>Output Tokens</span>
                <strong>{trace.outputTokens}</strong>
              </div>
            </div>

            <div className="detail-panel">
              <h2>Execution Timeline</h2>

              <div className="timeline-item">
                <CheckCircle2 />
                <div>
                  <strong>Agent Started</strong>
                  <p>Execution initialized</p>
                </div>
              </div>

              <div className="timeline-item">
                <CheckCircle2 />
                <div>
                  <strong>LLM Call</strong>
                  <p>{trace.model}</p>
                </div>
              </div>

              <div className="timeline-item">
                {trace.error ? <CircleAlert /> : <CheckCircle2 />}
                <div>
                  <strong>
                    {trace.error
                      ? 'Execution Failed'
                      : 'Execution Completed'}
                  </strong>
                  <p>{trace.error || trace.duration}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="detail-panel detail-full">
            <h2>Prompt</h2>
            <pre>{trace.prompt}</pre>
          </div>

          <div className="detail-panel detail-full">
            <h2>Model Response</h2>
            <pre>{trace.response || 'No response available.'}</pre>
          </div>

          <div className="detail-panel detail-full">
            <h2>Tool Calls</h2>

            {trace.tools.map((tool: string) => (
              <div key={tool} className="tool-item">
                {tool}
              </div>
            ))}
          </div>

          {trace.error && (
            <div className="error-panel">
              <h2>Execution Error</h2>
              <p>{trace.error}</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default TraceDetails;
