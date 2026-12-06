
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw,
  Save,
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

const API_BASE_URL = 'http://127.0.0.1:8000';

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
  const [executions, setExecutions] = useState<ApiExecution[]>([]);
  const [selectedTraceId, setSelectedTraceId] = useState('');

  const [reports, setReports] = useState<DebugReport[]>([]);
  const [loadingExecutions, setLoadingExecutions] = useState(true);
  const [loadingReports, setLoadingReports] = useState(false);
  const [savingReport, setSavingReport] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [tool, setTool] = useState('');
  const [error, setError] = useState('');
  const [explanation, setExplanation] = useState('');
  const [suggestion, setSuggestion] = useState('');

  // Load executions from the backend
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

  // Load reports for the selected execution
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

  const selectedExecution = executions.find(
    (execution) =>
      execution.execution_id === selectedTraceId
  );

  const handleCreateReport = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedTraceId) {
      setErrorMessage('Please select an execution first.');
      return;
    }

    if (
      !tool.trim() ||
      !error.trim() ||
      !explanation.trim() ||
      !suggestion.trim()
    ) {
      setErrorMessage('Please complete all report fields.');
      return;
    }

    try {
      setSavingReport(true);
      setErrorMessage('');
      setSuccessMessage('');

      const response = await fetch(
        `${API_BASE_URL}/api/debug-reports`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            execution_id: selectedTraceId,
            tool: tool.trim(),
            error: error.trim(),
            explanation: explanation.trim(),
            suggestion: suggestion.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to create report (${response.status}).`
        );
      }

      const createdReport: DebugReport =
        await response.json();

      setReports((previousReports) => [
        createdReport,
        ...previousReports,
      ]);

      setTool('');
      setError('');
      setExplanation('');
      setSuggestion('');

      setSuccessMessage('Debug report saved successfully.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to save debug report.'
      );
    } finally {
      setSavingReport(false);
    }
  };

  const handleRefreshReports = async () => {
    if (!selectedTraceId) return;

    try {
      setLoadingReports(true);
      setErrorMessage('');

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

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="debugging-page">
          <div className="debugging-header">
            <div>
              <h1>AI Debugging</h1>
              <p>
                Understand failures and find ways to improve
                your AI agent.
              </p>
            </div>
          </div>

          {errorMessage && (
            <div className="debug-error-card">
              <p className="error-message">
                {errorMessage}
              </p>
            </div>
          )}

          {successMessage && (
            <div className="debug-analysis-card">
              <p>{successMessage}</p>
            </div>
          )}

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
                <span className="debug-failed-badge">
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
                onChange={(e) => setSelectedTraceId(e.target.value)}
              >
                {executions.map((execution) => (
                  <option
                    key={execution.execution_id}
                    value={execution.execution_id}
                  >
                    {execution.agent} — {execution.execution_id} (
                    {execution.status})
                  </option>
                ))}
              </select>
            </div>

          </div>

          <div className="debug-analysis-card">
            <div className="debug-section-title">
              <Sparkles size={19} />
              <h3>Debug Reports</h3>

              <button
                type="button"
                className="analyze-button"
                onClick={handleRefreshReports}
                disabled={
                  loadingReports || !selectedTraceId
                }
              >
                <RefreshCw size={16} />
                {loadingReports
                  ? 'Loading...'
                  : 'Refresh Reports'}
              </button>
            </div>

            {loadingReports ? (
              <div className="debug-empty-state">
                <Clock size={30} />
                <p>Loading saved debug reports...</p>
              </div>
            ) : reports.length === 0 ? (
              <div className="debug-empty-state">
                <Sparkles size={32} />
                <h3>No debug reports yet</h3>
                <p>
                  Create a report below to record the error,
                  root cause, and suggested fix for this trace.
                </p>
              </div>
            ) : (
              <div className="debug-analysis-result">
                {reports.map((report) => (
                  <div
                    className="debug-error-card"
                    key={report.id}
                  >
                    <div className="debug-section-title">
                      <AlertTriangle size={18} />
                      <h3>{report.tool}</h3>
                      <span>Report #{report.id}</span>
                    </div>

                    <div className="analysis-block">
                      <h4>
                        <AlertTriangle size={16} />
                        Error
                      </h4>
                      <p>{report.error}</p>
                    </div>

                    <div className="analysis-block">
                      <h4>
                        <Sparkles size={16} />
                        Explanation
                      </h4>
                      <p>{report.explanation}</p>
                    </div>

                    <div className="analysis-block">
                      <h4>
                        <CheckCircle size={16} />
                        Suggested Fix
                      </h4>
                      <p>{report.suggestion}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="debug-analysis-card">
            <div className="debug-section-title">
              <Save size={19} />
              <h3>Create Debug Report</h3>
            </div>

            <form
              className="debug-report-form"
              onSubmit={handleCreateReport}
            >
              <div className="debug-form-field">
                <label htmlFor="debug-tool">
                  Tool Name
                </label>

                <input
                  id="debug-tool"
                  type="text"
                  placeholder="e.g. Web Search"
                  value={tool}
                  onChange={(event) =>
                    setTool(event.target.value)
                  }
                  required
                />
              </div>

              <div className="debug-form-field">
                <label htmlFor="debug-error">
                  Error Details
                </label>

                <textarea
                  id="debug-error"
                  placeholder="Describe the error..."
                  value={error}
                  onChange={(event) =>
                    setError(event.target.value)
                  }
                  rows={3}
                  required
                />
              </div>

              <div className="debug-form-field">
                <label htmlFor="debug-explanation">
                  Explanation / Root Cause
                </label>

                <textarea
                  id="debug-explanation"
                  placeholder="Explain what may have caused the error..."
                  value={explanation}
                  onChange={(event) =>
                    setExplanation(event.target.value)
                  }
                  rows={4}
                  required
                />
              </div>

              <div className="debug-form-field">
                <label htmlFor="debug-suggestion">
                  Suggested Fix
                </label>

                <textarea
                  id="debug-suggestion"
                  placeholder="Suggest how to fix or prevent the error..."
                  value={suggestion}
                  onChange={(event) =>
                    setSuggestion(event.target.value)
                  }
                  rows={4}
                  required
                />
              </div>

              <button
                type="submit"
                className="analyze-button"
                disabled={
                  savingReport ||
                  !selectedTraceId ||
                  !tool.trim() ||
                  !error.trim() ||
                  !explanation.trim() ||
                  !suggestion.trim()
                }
              >
                <Save size={17} />
                {savingReport
                  ? 'Saving Report...'
                  : 'Save Debug Report'}
              </button>
            </form>

            <p className="demo-notice">
              Reports are saved through your backend API.
              AI-generated analysis is not enabled yet.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Debugging;
