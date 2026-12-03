
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Folder,
  Bell,
  Palette,
  Shield,
  Save,
  LogOut,
  Check,
  Sun,
  Moon,
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useWorkspace } from '../context/WorkspaceContext';

type Theme = 'dark' | 'light';

export default function Settings() {
  const navigate = useNavigate();

  const [name, setName] = useState('Agent Black Box User');
  const { workspaceName, setWorkspaceName } = useWorkspace();

  const [emailNotifications, setEmailNotifications] =
    useState(true);

  const [failureAlerts, setFailureAlerts] =
    useState(true);

  const [theme, setTheme] = useState<Theme>('dark');
  const [saved, setSaved] = useState(false);

  // Load saved settings when the page opens.
  useEffect(() => {
    const storedSettings = localStorage.getItem(
      'agent-black-box-settings'
    );

    if (storedSettings) {
      try {
        const settings = JSON.parse(storedSettings);

        setName(settings.name ?? 'Agent Black Box User');
        setWorkspaceName(
          settings.workspace ?? 'My AI Project'
        );
        setEmailNotifications(
          settings.emailNotifications ?? true
        );
        setFailureAlerts(settings.failureAlerts ?? true);
        setTheme(settings.theme ?? 'dark');
      } catch {
        console.error('Unable to load saved settings.');
      }
    }
  }, []);

  // Apply the selected theme across the application.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('agent-black-box-theme', theme);
  }, [theme]);

  const handleSave = () => {
    const settings = {
      name,
      workspace: workspaceName,
      emailNotifications,
      failureAlerts,
      theme,
    };

    localStorage.setItem(
      'agent-black-box-settings',
      JSON.stringify(settings)
    );

    setSaved(true);
  };

  const handleLogout = () => {
    const confirmed = window.confirm(
      'Are you sure you want to log out?'
    );

    if (!confirmed) return;

    // Demo logout: remove common frontend session values.
    // Update these keys when your backend authentication is added.
    localStorage.removeItem('access_token');
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');

    sessionStorage.clear();

    navigate('/login', { replace: true });
  };

  const updateSetting = (callback: () => void) => {
    callback();
    setSaved(false);
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="settings-page">
          <div className="settings-header">
            <div>
              <h1>Settings</h1>
              <p>
                Personalize your workspace and manage your preferences.
              </p>
            </div>

            <button
              className="settings-save-button"
              onClick={handleSave}
            >
              <Save size={17} />
              Save Changes
            </button>
          </div>

          {saved && (
            <div className="settings-success">
              <Check size={17} />
              Preferences saved successfully in this browser.
            </div>
          )}

          {/* Profile */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <User size={20} />
              <div>
                <h2>Profile</h2>
                <p>Manage your personal information.</p>
              </div>
            </div>

            <div className="settings-field">
              <label htmlFor="user-name">Display Name</label>
              <input
                id="user-name"
                value={name}
                onChange={(e) =>
                  updateSetting(() => setName(e.target.value))
                }
                placeholder="Enter your name"
              />
            </div>

            <div className="settings-field">
              <label htmlFor="user-email">Email Address</label>
              <input
                id="user-email"
                value="user@example.com"
                disabled
              />
              <small>
                Email editing will be available after authentication
                is connected.
              </small>
            </div>
          </section>

          {/* Workspace */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <Folder size={20} />
              <div>
                <h2>Workspace</h2>
                <p>Configure your AI project workspace.</p>
              </div>
            </div>

            <div className="settings-field">
              <label htmlFor="workspace-name">
                Workspace Name
              </label>
              <input
                id="workspace-name"
                value={workspaceName}
                onChange={(e) =>
  updateSetting(() => setWorkspaceName(e.target.value))
}
                placeholder="Enter workspace name"
              />
            </div>
          </section>

          {/* Appearance */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <Palette size={20} />
              <div>
                <h2>Appearance</h2>
                <p>Choose how Agent Black Box looks.</p>
              </div>
            </div>

            <div className="theme-options">
              <button
                type="button"
                className={`theme-option ${theme === 'dark' ? 'active' : ''
                  }`}
                onClick={() =>
                  updateSetting(() => setTheme('dark'))
                }
              >
                <Moon size={22} />
                <span>
                  <strong>Dark Mode</strong>
                  <small>Easy on the eyes</small>
                </span>
                {theme === 'dark' && <Check size={18} />}
              </button>

              <button
                type="button"
                className={`theme-option ${theme === 'light' ? 'active' : ''
                  }`}
                onClick={() =>
                  updateSetting(() => setTheme('light'))
                }
              >
                <Sun size={22} />
                <span>
                  <strong>Light Mode</strong>
                  <small>Bright and clean</small>
                </span>
                {theme === 'light' && <Check size={18} />}
              </button>
            </div>
          </section>

          {/* Notifications */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <Bell size={20} />
              <div>
                <h2>Notifications</h2>
                <p>Choose which alerts you want to receive.</p>
              </div>
            </div>

            <div className="settings-option">
              <div>
                <strong>Email Notifications</strong>
                <p>Receive project updates by email.</p>
              </div>

              <label className="settings-toggle">
                <input
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) =>
                    updateSetting(() =>
                      setEmailNotifications(e.target.checked)
                    )
                  }
                />
                <span className="settings-toggle-slider" />
              </label>
            </div>

            <div className="settings-option">
              <div>
                <strong>Execution Failure Alerts</strong>
                <p>Get notified when an agent execution fails.</p>
              </div>

              <label className="settings-toggle">
                <input
                  type="checkbox"
                  checked={failureAlerts}
                  onChange={(e) =>
                    updateSetting(() =>
                      setFailureAlerts(e.target.checked)
                    )
                  }
                />
                <span className="settings-toggle-slider" />
              </label>
            </div>
          </section>

          {/* Privacy */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <Shield size={20} />
              <div>
                <h2>Data & Privacy</h2>
                <p>Understand how execution data is handled.</p>
              </div>
            </div>

            <div className="settings-privacy-note">
              <strong>Execution Data</strong>
              <p>
                Agent Black Box stores execution traces for
                observability and debugging. Sensitive prompts,
                API keys, and personal data should be redacted
                before storing trace information.
              </p>
            </div>
          </section>

          {/* Account actions */}
          <section className="settings-card settings-danger-card">
            <div className="settings-section-heading">
              <LogOut size={20} />
              <div>
                <h2>Account Actions</h2>
                <p>Sign out of your current session.</p>
              </div>
            </div>

            <div className="settings-option">
              <div>
                <strong>Log Out</strong>
                <p>
                  You will be redirected to the login page.
                </p>
              </div>

              <button
                type="button"
                className="settings-logout-button"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Log Out
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
