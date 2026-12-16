
import { useEffect, useState } from 'react';

import {
  Sparkles,
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw,
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

const API_BASE_URL = 'http://127.0.0.1:8000';

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type ApiExecution = {
  execution_id: string;
  agent: string;
  status: string;
  started_at: string | null;
  completed_at: string | null;
};

type DebugReport = {
  id: number;
  execution_id: string;
  tool: string;
  error: string;
  explanation: string;
  suggestion: string;
};

function Debugging() {
  // --------------------------------------------------
  // STATE MANAGEMENT
  // --------------------------------------------------

  const [executions, setExecutions] = useState<ApiExecution[]>([]);
  const [selectedTraceId, setSelectedTraceId] = useState('');

  const [reports, setReports] = useState<DebugReport[]>([]);

  const [loadingExecutions, setLoadingExecutions] = useState(true);
  const [loadingReports, setLoadingReports] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // --------------------------------------------------
  // LOAD EXECUTIONS
  // --------------------------------------------------

  useEffect(() => {
    const fetchExecutions = async () => {
      try {
        setLoadingExecutions(true);
        setErrorMessage('');

        const response = await fetch(
          `${API_BASE_URL}/api/executions`
        );

        if (!response.ok) {
          throw new Error(
            `Unable to load executions (${response.status}).`
          );
        }

        const data: ApiExecution[] = await response.json();

        const executionList = Array.isArray(data) ? data : [];

        setExecutions(executionList);

        // Prefer a failed execution when available
        const failedExecution = executionList.find(
          (execution) =>
            execution.status.toLowerCase() === 'failed'
        );

        if (executionList.length > 0) {
          setSelectedTraceId(
            failedExecution?.execution_id ??
              executionList[0].execution_id
          );
        }
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to load executions.'
        );
      } finally {
        setLoadingExecutions(false);
      }
    };

    fetchExecutions();
  }, []);

  // --------------------------------------------------
  // LOAD DEBUG REPORTS
  // --------------------------------------------------

  useEffect(() => {
    if (!selectedTraceId) {
      setReports([]);
      return;
    }

    const fetchReports = async () => {
      try {
        setLoadingReports(true);
        setErrorMessage('');
        setSuccessMessage('');

        const response = await fetch(
          `${API_BASE_URL}/api/executions/${encodeURIComponent(
            selectedTraceId
          )}/debug-reports`
        );

        if (!response.ok) {
          throw new Error(
            `Unable to load debug reports (${response.status}).`
          );
        }

        const data: DebugReport[] = await response.json();

        setReports(Array.isArray(data) ? data : []);
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to load debug reports.'
        );
      } finally {
        setLoadingReports(false);
      }
    };

    fetchReports();
  }, [selectedTraceId]);

  // --------------------------------------------------
  // SELECTED EXECUTION
  // --------------------------------------------------

  const selectedExecution = executions.find(
    (execution) =>
      execution.execution_id === selectedTraceId
  );

  // --------------------------------------------------
  // AI-POWERED FAILURE ANALYSIS
  // --------------------------------------------------

  const handleAnalyzeFailure = async () => {
    if (!selectedTraceId) {
      setErrorMessage('Please select an execution first.');
      return;
    }

    if (selectedExecution?.status.toLowerCase() !== 'failed') {
      setErrorMessage(
        'Please select a failed execution before running AI analysis.'
      );
      return;
    }

    try {
      setAnalyzing(true);
      setErrorMessage('');
      setSuccessMessage('');

      const response = await fetch(
        `${API_BASE_URL}/api/executions/${encodeURIComponent(
          selectedTraceId
        )}/analyze`,
        {
          method: 'POST',
          headers: {
            Accept: 'application/json',
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            `AI analysis failed (${response.status}).`
        );
      }

      // Backend returns the saved debug reports
      const generatedReports: DebugReport[] =
        Array.isArray(data.reports) ? data.reports : [];

      setReports(generatedReports);

      setSuccessMessage(
        data.message ||
          'AI debugging analysis completed successfully.'
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to analyze execution.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  // --------------------------------------------------
  // REFRESH DEBUG REPORTS
  // --------------------------------------------------

  const handleRefreshReports = async () => {
    if (!selectedTraceId) return;

    try {
      setLoadingReports(true);
      setErrorMessage('');
      setSuccessMessage('');

      const response = await fetch(
        `${API_BASE_URL}/api/executions/${encodeURIComponent(
          selectedTraceId
        )}/debug-reports`
      );

      if (!response.ok) {
        throw new Error(
          `Unable to refresh reports (${response.status}).`
        );
      }

      const data: DebugReport[] = await response.json();

      setReports(Array.isArray(data) ? data : []);

      setSuccessMessage('Debug reports refreshed successfully.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to refresh reports.'
      );
    } finally {
      setLoadingReports(false);
    }
  };

  // --------------------------------------------------
  // EXTRACT SEVERITY
  // --------------------------------------------------

  const getSeverity = (report: DebugReport) => {
    const match = report.explanation.match(
      /Severity:\s*(Critical|High|Medium|Low)/i
    );

    return match ? match[1] : 'Not specified';
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="debugging-page">

          {/* PAGE HEADER */}

          <div className="debugging-header">
            <div>
              <h1>AI Debugging</h1>
              <p>
                Understand failures and find ways to improve
                your AI agent.
              </p>
            </div>
          </div>

          {/* ERROR MESSAGE */}

          {errorMessage && (
            <div
              className="debug-error-card"
              role="alert"
            >
              <p className="error-message">
                {errorMessage}
              </p>
            </div>
          )}

          {/* SUCCESS MESSAGE */}

          {successMessage && (
            <div
              className="debug-analysis-card"
              role="status"
            >
              <p>{successMessage}</p>
            </div>
          )}

          {/* EXECUTION SELECTOR */}

          <div className="debug-trace-card">
            <div className="debug-trace-title">
              <div>
                <span className="debug-label">
                  Selected Trace
                </span>

                <h2>
                  {loadingExecutions
                    ? 'Loading executions...'
                    : selectedExecution?.agent ??
                      'No execution selected'}
                </h2>

                <code>
                  {selectedTraceId || 'No trace ID'}
                </code>
              </div>

              {selectedExecution && (
                <span
                  className={`debug-failed-badge ${
                    selectedExecution.status.toLowerCase() !== 'failed'
                      ? 'debug-status-success'
                      : ''
                  }`}
                >
                  <AlertTriangle size={15} />
                  {selectedExecution.status}
                </span>
              )}
            </div>

            <div className="debug-execution-selector">
              <label htmlFor="execution-select">
                Choose an execution
              </label>

              <select
                id="execution-select"
                className="debug-trace-select"
                value={selectedTraceId}
                onChange={(event) =>
                  setSelectedTraceId(event.target.value)
                }
                disabled={
                  loadingExecutions ||
                  executions.length === 0
                }
              >
                {executions.map((execution) => (
                  <option
                    key={execution.execution_id}
                    value={execution.execution_id}
                  >
                    {execution.agent} —{' '}
                    {execution.execution_id} (
                    {execution.status})
                  </option>
                ))}
              </select>

              {!loadingExecutions &&
                executions.length === 0 && (
                  <p>No executions are available yet.</p>
                )}
            </div>
          </div>

          {/* DEBUG REPORTS */}

          <div className="debug-analysis-card">
            <div className="debug-section-title">
              <Sparkles size={19} />

              <h3>Debug Reports</h3>

              <div className="debug-action-buttons">

                {/* AI ANALYSIS BUTTON */}

                <button
                  type="button"
                  className="analyze-button"
                  onClick={handleAnalyzeFailure}
                  disabled={
                    analyzing ||
                    loadingReports ||
                    !selectedTraceId ||
                    selectedExecution?.status.toLowerCase() !==
                      'failed'
                  }
                  title="Analyze the selected failed execution using Gemini"
                >
                  <Sparkles size={16} />

                  {analyzing
                    ? 'Analyzing...'
                    : 'Analyze Failure'}
                </button>

                {/* REFRESH BUTTON */}

                <button
                  type="button"
                  className="analyze-button"
                  onClick={handleRefreshReports}
                  disabled={
                    loadingReports ||
                    analyzing ||
                    !selectedTraceId
                  }
                >
                  <RefreshCw size={16} />

                  {loadingReports
                    ? 'Loading...'
                    : 'Refresh Reports'}
                </button>

              </div>
            </div>

            {/* LOADING */}

            {loadingReports || analyzing ? (
              <div className="debug-empty-state">
                <Clock size={30} />

                <p>
                  {analyzing
                    ? 'Gemini is analyzing your execution...'
                    : 'Loading saved debug reports...'}
                </p>
              </div>
            ) : reports.length === 0 ? (
              /* EMPTY STATE */

              <div className="debug-empty-state">
                <Sparkles size={32} />

                <h3>No debug reports yet</h3>

                <p>
                  Select a failed execution and click
                  Analyze Failure to generate an
                  AI-powered debugging report.
                </p>
              </div>
            ) : (
              /* REPORT RESULTS */

              <div className="debug-analysis-result">
                {reports.map((report) => {
                  const severity = getSeverity(report);

                  return (
                    <div
                      className="debug-error-card"
                      key={report.id}
                    >
                      <div className="debug-section-title">
                        <AlertTriangle size={18} />

                        <h3>{report.tool}</h3>

                        <span>
                          Report #{report.id}
                        </span>
                      </div>

                      {/* SEVERITY */}

                      <div className="analysis-block">
                        <h4>
                          <AlertTriangle size={16} />
                          Severity
                        </h4>

                        <span
                          className={`severity-badge severity-${severity.toLowerCase()}`}
                        >
                          {severity}
                        </span>
                      </div>

                      {/* ERROR */}

                      <div className="analysis-block">
                        <h4>
                          <AlertTriangle size={16} />
                          Error
                        </h4>

                        <p>{report.error}</p>
                      </div>

                      {/* EXPLANATION */}

                      <div className="analysis-block">
                        <h4>
                          <Sparkles size={16} />
                          Explanation & Root Cause
                        </h4>

                        <p>{report.explanation}</p>
                      </div>

                      {/* SUGGESTION */}

                      <div className="analysis-block">
                        <h4>
                          <CheckCircle size={16} />
                          Suggested Fix
                        </h4>

                        <p>{report.suggestion}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* AI DEBUGGING NOTICE */}

          <p className="demo-notice">
            AI-powered failure analysis is connected
            to the Gemini engine. Generated reports
            are saved in PostgreSQL.
          </p>

        </div>
      </main>
    </div>
  );
}

export default Debugging;
