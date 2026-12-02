
import { useState } from 'react';
import {
  User,
  Folder,
  Bell,
  Palette,
  Shield,
  Save,
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

export default function Settings() {
  const [name, setName] = useState('Agent Black Box User');
  const [workspace, setWorkspace] = useState('My AI Project');

  const [emailNotifications, setEmailNotifications] =
    useState(true);

  const [failureAlerts, setFailureAlerts] =
    useState(true);

  const [darkMode, setDarkMode] = useState(true);

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);

    // Frontend demo only.
    // Later, send these settings to the backend API.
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
                Manage your account, workspace, and preferences.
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
              Settings saved in this demo.
              They are not yet stored on the server.
            </div>
          )}

          {/* Profile Settings */}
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
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                }}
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

          {/* Workspace Settings */}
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
                value={workspace}
                onChange={(e) => {
                  setWorkspace(e.target.value);
                  setSaved(false);
                }}
              />
            </div>
          </section>

          {/* Appearance Settings */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <Palette size={20} />
              <div>
                <h2>Appearance</h2>
                <p>Customize your dashboard experience.</p>
              </div>
            </div>

            <div className="settings-option">
              <div>
                <strong>Dark Mode</strong>
                <p>Use the dark theme for the dashboard.</p>
              </div>

              <label className="settings-toggle">
                <input
                  type="checkbox"
                  checked={darkMode}
                  onChange={(e) => {
                    setDarkMode(e.target.checked);
                    setSaved(false);
                  }}
                />
                <span className="settings-toggle-slider" />
              </label>
            </div>
          </section>

          {/* Notification Settings */}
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
                  onChange={(e) => {
                    setEmailNotifications(e.target.checked);
                    setSaved(false);
                  }}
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
                  onChange={(e) => {
                    setFailureAlerts(e.target.checked);
                    setSaved(false);
                  }}
                />
                <span className="settings-toggle-slider" />
              </label>
            </div>
          </section>

          {/* Privacy Settings */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <Shield size={20} />
              <div>
                <h2>Data & Privacy</h2>
                <p>Control how execution data is handled.</p>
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
        </div>
      </main>
    </div>
  );
}
