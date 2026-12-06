
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Activity,
  CheckCircle2,
  Coins,
  Zap,
  X,
  FolderPlus,
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import { Link } from 'react-router-dom';

type Project = {
  id: number;
  name: string;
  description: string;
};

type Execution = {
  execution_id: string;
  agent: string;
  status: string;
  started_at: string;
  completed_at: string | null;
};

function Dashboard() {
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);

  const [executions, setExecutions] = useState<Execution[]>([]);
  const [loadingExecutions, setLoadingExecutions] = useState(true);
  const [executionError, setExecutionError] = useState('');

  useEffect(() => {
    const fetchExecutions = async () => {
      try {
        const response = await fetch(
          'http://127.0.0.1:8000/api/executions'
        );

        if (!response.ok) {
          throw new Error('Failed to fetch executions');
        }

        const data: Execution[] = await response.json();

        setExecutions(data);
      } catch (error) {
        console.error('Dashboard API error:', error);
        setExecutionError('Unable to load executions.');
      } finally {
        setLoadingExecutions(false);
      }
    };

    fetchExecutions();
  }, []);

  const totalExecutions = executions.length;

  const successfulExecutions = executions.filter(
    (execution) =>
      execution.status.toLowerCase() === 'completed' ||
      execution.status.toLowerCase() === 'success'
  ).length;

  const successRate =
    totalExecutions > 0
      ? ((successfulExecutions / totalExecutions) * 100).toFixed(1)
      : '0.0';

  const handleCreateProject = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedName = projectName.trim();

    if (!trimmedName) return;

    const newProject: Project = {
      id: Date.now(),
      name: trimmedName,
      description: projectDescription.trim(),
    };

    setProjects((previousProjects) => [
      newProject,
      ...previousProjects,
    ]);

    setProjectName('');
    setProjectDescription('');
    setShowProjectModal(false);
  };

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

            <button
              className="primary-button"
              onClick={() => setShowProjectModal(true)}
            >
              + New Project
            </button>
          </div>

          <div className="stats-grid">
            <StatCard
              title="Total Executions"
              value={loadingExecutions ? '...' : totalExecutions.toString()}
              change="All recorded executions"
              icon={Activity}
            />

            <StatCard
              title="Success Rate"
              value={loadingExecutions ? '...' : `${successRate}%`}
              change={`${successfulExecutions} successful executions`}
              icon={CheckCircle2}
            />

            <StatCard
              title="Token Usage"
              value="—"
              change="Not provided by API"
              icon={Zap}
            />

            <StatCard
              title="Estimated Cost"
              value="—"
              change="Not provided by API"
              icon={Coins}
            />
          </div>

          <div className="recent-section">
            <h2>Recent Executions</h2>

            {loadingExecutions && <p>Loading executions...</p>}

            {executionError && <p>{executionError}</p>}

            {!loadingExecutions &&
              !executionError &&
              executions.length === 0 && (
                <p>No executions recorded yet.</p>
              )}

            {!loadingExecutions &&
              executions.slice(0, 5).map((execution) => (
                <div className="recent-execution" key={execution.execution_id}>
                  <div>
                    <Link to={`/traces/${execution.execution_id}`}>
                      <h3>{execution.agent}</h3>
                    </Link>

                    <p>{execution.execution_id}</p>
                  </div>

                  <span>
                    {execution.status}
                  </span>
                </div>
              ))}
          </div>

          {/* Created Projects */}
          {projects.length > 0 && (
            <div className="projects-section">
              <div className="projects-section-heading">
                <h2>Your Projects</h2>
                <span>{projects.length} projects</span>
              </div>

              <div className="projects-grid">
                {projects.map((project) => (
                  <div className="project-card" key={project.id}>
                    <div className="project-card-icon">
                      <FolderPlus size={20} />
                    </div>

                    <h3>{project.name}</h3>

                    <p>
                      {project.description ||
                        'No project description added.'}
                    </p>

                    <span className="project-status">
                      Created just now
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Create Project Modal */}
      {showProjectModal && (
        <div
          className="project-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowProjectModal(false);
            }
          }}
        >
          <div
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <div className="project-modal-header">
              <div className="project-modal-title">
                <div className="project-modal-icon">
                  <FolderPlus size={21} />
                </div>

                <div>
                  <h2 id="project-modal-title">
                    Create New Project
                  </h2>
                  <p>
                    Create a workspace for your AI agent traces.
                  </p>
                </div>
              </div>

              <button
                className="project-modal-close"
                aria-label="Close modal"
                onClick={() => setShowProjectModal(false)}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateProject}>
              <div className="project-form-field">
                <label htmlFor="project-name">
                  Project Name <span>*</span>
                </label>

                <input
                  id="project-name"
                  type="text"
                  placeholder="e.g. Customer Support Agent"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  required
                  autoFocus
                  maxLength={60}
                />
              </div>

              <div className="project-form-field">
                <label htmlFor="project-description">
                  Description
                </label>

                <textarea
                  id="project-description"
                  placeholder="What is this project about?"
                  value={projectDescription}
                  onChange={(e) =>
                    setProjectDescription(e.target.value)
                  }
                  rows={4}
                  maxLength={250}
                />
              </div>

              <div className="project-modal-actions">
                <button
                  type="button"
                  className="project-cancel-button"
                  onClick={() => setShowProjectModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={!projectName.trim()}
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
