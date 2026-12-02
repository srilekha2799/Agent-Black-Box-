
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

type TraceStatus = 'Success' | 'Failed' | 'Running';

interface GraphStep {
  id: string;
  title: string;
  description: string;
  status: TraceStatus;
  duration: string;
  tokens?: number;
}

interface GraphTrace {
  agentName: string;
  status: TraceStatus;
  steps: GraphStep[];
}

const graphTraceData: Record<string, GraphTrace> = {
  tr_001: {
    agentName: 'Research Assistant',
    status: 'Success',
    steps: [
      {
        id: '1',
        title: 'Agent Started',
        description: 'Research Assistant',
        status: 'Success',
        duration: '0.1s',
      },
      {
        id: '2',
        title: 'LLM Call',
        description: 'Gemini Flash',
        status: 'Success',
        duration: '0.8s',
        tokens: 1250,
      },
      {
        id: '3',
        title: 'Web Search',
        description: 'Search completed',
        status: 'Success',
        duration: '1.0s',
      },
      {
        id: '4',
        title: 'Final Response',
        description: 'Agent completed',
        status: 'Success',
        duration: '2.4s',
      },
    ],
  },

  tr_002: {
    agentName: 'Web Search Agent',
    status: 'Failed',
    steps: [
      {
        id: '1',
        title: 'Agent Started',
        description: 'Web Search Agent',
        status: 'Success',
        duration: '0.1s',
      },
      {
        id: '2',
        title: 'LLM Call',
        description: 'Gemini Flash',
        status: 'Success',
        duration: '1.2s',
        tokens: 2100,
      },
      {
        id: '3',
        title: 'Web Search Failed',
        description: 'Request timed out',
        status: 'Failed',
        duration: '3.8s',
      },
    ],
  },

  tr_003: {
    agentName: 'Document Analyzer',
    status: 'Success',
    steps: [
      {
        id: '1',
        title: 'Agent Started',
        description: 'Document Analyzer',
        status: 'Success',
        duration: '0.1s',
      },
      {
        id: '2',
        title: 'Document Loader',
        description: 'Document loaded',
        status: 'Success',
        duration: '0.7s',
      },
      {
        id: '3',
        title: 'LLM Call',
        description: 'Gemini Pro',
        status: 'Success',
        duration: '2.2s',
        tokens: 3400,
      },
      {
        id: '4',
        title: 'Final Response',
        description: 'Summary generated',
        status: 'Success',
        duration: '3.8s',
      },
    ],
  },

  tr_004: {
    agentName: 'Research Assistant',
    status: 'Running',
    steps: [
      {
        id: '1',
        title: 'Agent Started',
        description: 'Research Assistant',
        status: 'Success',
        duration: '0.1s',
      },
      {
        id: '2',
        title: 'LLM Call',
        description: 'Gemini Flash',
        status: 'Success',
        duration: '1.1s',
        tokens: 650,
      },
      {
        id: '3',
        title: 'Web Search',
        description: 'Currently running',
        status: 'Running',
        duration: 'In progress',
      },
    ],
  },

  tr_005: {
    agentName: 'Code Assistant',
    status: 'Success',
    steps: [
      {
        id: '1',
        title: 'Agent Started',
        description: 'Code Assistant',
        status: 'Success',
        duration: '0.1s',
      },
      {
        id: '2',
        title: 'LLM Call',
        description: 'Gemini Pro',
        status: 'Success',
        duration: '2.0s',
        tokens: 2800,
      },
      {
        id: '3',
        title: 'Code Analyzer',
        description: 'Code analysis completed',
        status: 'Success',
        duration: '1.2s',
      },
      {
        id: '4',
        title: 'Final Response',
        description: 'Explanation generated',
        status: 'Success',
        duration: '4.6s',
      },
    ],
  },
};

function ExecutionGraph() {
  const { traceId } = useParams();

  const trace = graphTraceData[traceId || ''];

  if (!trace) {
    return (
      <div className="app-layout">
        <Sidebar />

        <main className="main-content">
          <Navbar />

          <div className="graph-page">
            <h1>Trace not found</h1>
            <p>No execution graph exists for this trace.</p>

            <Link to="/traces" className="back-link">
              <ArrowLeft size={18} />
              Back to executions
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const nodes: Node[] = trace.steps.map((step, index) => {
    const borderColor =
      step.status === 'Failed'
        ? '#ef4444'
        : step.status === 'Running'
          ? '#f59e0b'
          : '#8b5cf6';

    return {
      id: step.id,
      position: {
        x: index * 270 + 50,
        y: 150,
      },
      data: {
        label: (
          <div>
            <strong>{step.title}</strong>
            <p>{step.description}</p>
            <small>Status: {step.status}</small>
            <br />
            <small>Duration: {step.duration}</small>
            {step.tokens !== undefined && (
              <>
                <br />
                <small>Tokens: {step.tokens}</small>
              </>
            )}
          </div>
        ),
      },
      style: {
        background: '#211d3d',
        color: '#ffffff',
        border: `1px solid ${borderColor}`,
        borderRadius: '12px',
        padding: '15px',
        width: 200,
      },
    };
  });

  const edges: Edge[] = trace.steps.slice(0, -1).map((step, index) => ({
    id: `e-${step.id}-${trace.steps[index + 1].id}`,
    source: step.id,
    target: trace.steps[index + 1].id,
    animated: trace.steps[index + 1].status === 'Running',
    label:
      trace.steps[index + 1].status === 'Failed'
        ? 'Failed'
        : 'Next step',
    style: {
      stroke:
        trace.steps[index + 1].status === 'Failed'
          ? '#ef4444'
          : '#8b5cf6',
    },
  }));

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="graph-page">
          <Link
            to={`/traces/${traceId}`}
            className="back-link"
          >
            <ArrowLeft size={18} />
            Back to Trace Details
          </Link>

          <div className="graph-header">
            <div>
              <h1>Execution Graph</h1>
              <p>{trace.agentName}</p>
            </div>

            <span className="graph-trace-id">
              Trace: {traceId}
            </span>
          </div>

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
