
import { Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Traces from './pages/Traces';
import TraceDetails from './pages/TraceDetails';
import ExecutionGraph from './pages/ExecutionGraph';
import Analytics from './pages/Analytics';
import Debugging from './pages/Debugging';
import Settings from './pages/Settings';

function Placeholder({ title }: { title: string }) {
  return <div style={{ padding: 40, color: 'white' }}>{title} page coming soon.</div>;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/debugging" element={<Debugging />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
      <Route path="/traces" element={<Traces />} />
      <Route path="/traces/:traceId" element={<TraceDetails />} />
      <Route
        path="/execution-graph/:traceId"
        element={<ExecutionGraph />}
      />
      <Route path="/analytics" element={<Analytics />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  );
}

export default App;
