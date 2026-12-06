
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
} from '@xyflow/react';

import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

const API_BASE_URL = 'http://127.0.0.1:8000';

type TraceStatus = 'Success' | 'Failed' | 'Running';

interface Execution {
  execution_id: string;
  agent: string;
  status: string;
  started_at: string;
  completed_at: string | null;
}

interface ExecutionEvent {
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
}

interface GraphStep {
  id: string;
  title: string;
  description: string;
  status: TraceStatus;
  time?: string;
}

function mapStatus(status?: string, error?: string | null): TraceStatus {
  if (error || status?.toLowerCase() === 'failed') {
    return 'Failed';
  }

  if (status?.toLowerCase() === 'running') {
    return 'Running';
  }

  return 'Success';
}

function statusColor(status: TraceStatus) {
  if (status === 'Failed') return '#ef4444';
  if (status === 'Running') return '#f59e0b';
  return '#8b5cf6';
}

function ExecutionGraph() {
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

    const fetchGraphData = async () => {
      try {
        setLoading(true);
        setError('');

        const executionResponse = await fetch(
          `${API_BASE_URL}/api/executions/${encodeURIComponent(traceId)}`
        );

        if (!executionResponse.ok) {
          throw new Error(
            executionResponse.status === 404
              ? 'Execution was not found in the backend.'
              : `Failed to load execution (${executionResponse.status}).`
          );
        }

        const executionData: Execution =
          await executionResponse.json();

        setExecution(executionData);

        const eventsResponse = await fetch(
          `${API_BASE_URL}/api/executions/${encodeURIComponent(traceId)}/events`
        );

        if (!eventsResponse.ok) {
          throw new Error(
            `Failed to load execution events (${eventsResponse.status}).`
          );
        }

        const eventsData: ExecutionEvent[] =
          await eventsResponse.json();

        setEvents(Array.isArray(eventsData) ? eventsData : []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load execution graph.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchGraphData();
  }, [traceId]);

  const pageLayout = (content: ReactNode) => (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />
        <div className="graph-page">{content}</div>
      </main>
    </div>
  );

  if (loading) {
    return pageLayout(<p>Loading execution graph...</p>);
  }

  if (error || !execution) {
    return pageLayout(
      <>
        <h1>Trace not found</h1>
        <p>{error || 'No execution graph exists for this trace.'}</p>

        <Link to="/traces" className="back-link">
          <ArrowLeft size={18} />
          Back to executions
        </Link>
      </>
    );
  }

  const executionStatus = mapStatus(execution.status);

  const steps: GraphStep[] = [
    {
      id: 'start',
      title: 'Agent Started',
      description: execution.agent,
      status: 'Success',
      time: new Date(execution.started_at).toLocaleTimeString(),
    },
    ...events.map((event) => ({
      id: `event-${event.id}`,
      title: event.tool || 'Agent Event',
      description:
        event.error ||
        event.output ||
        event.status ||
        'Event recorded',
      status: mapStatus(event.status, event.error),
      time: event.timestamp
        ? new Date(event.timestamp).toLocaleTimeString()
        : undefined,
    })),
    {
      id: 'end',
      title:
        executionStatus === 'Failed'
          ? 'Execution Failed'
          : executionStatus === 'Running'
            ? 'Execution Running'
            : 'Execution Completed',
      description: execution.status,
      status: executionStatus,
      time: execution.completed_at
        ? new Date(execution.completed_at).toLocaleTimeString()
        : undefined,
    },
  ];

  const nodes: Node[] = steps.map((step, index) => ({
    id: step.id,
    position: {
      x: 80 + index * 270,
      y: 150,
    },
    data: {
      label: (
        <div>
          <strong>{step.title}</strong>
          <p>{step.description}</p>
          <small>Status: {step.status}</small>
          {step.time && (
            <>
              <br />
              <small>Time: {step.time}</small>
            </>
          )}
        </div>
      ),
    },
    style: {
      background: '#211d3d',
      color: '#ffffff',
      border: `1px solid ${statusColor(step.status)}`,
      borderRadius: '12px',
      padding: '15px',
      width: 210,
    },
  }));

  const edges: Edge[] = steps.slice(0, -1).map((step, index) => ({
    id: `edge-${step.id}-${steps[index + 1].id}`,
    source: step.id,
    target: steps[index + 1].id,
    animated: steps[index + 1].status === 'Running',
    label:
      steps[index + 1].status === 'Failed'
        ? 'Failed'
        : 'Next step',
    style: {
      stroke: statusColor(steps[index + 1].status),
    },
  }));

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="graph-page">
          <Link
            to={`/traces/${encodeURIComponent(execution.execution_id)}`}
            className="back-link"
          >
            <ArrowLeft size={18} />
            Back to Trace Details
          </Link>

          <div className="graph-header">
            <div>
              <h1>Execution Graph</h1>
              <p>{execution.agent}</p>
            </div>

            <span className="graph-trace-id">
              Trace: {execution.execution_id}
            </span>
          </div>

          <p>
            Showing {events.length} recorded event
            {events.length === 1 ? '' : 's'}.
          </p>

          <div className="graph-container">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              fitView
              fitViewOptions={{ padding: 0.2 }}
              nodesDraggable
              nodesConnectable={false}
              elementsSelectable
            >
              <Background />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ExecutionGraph;
