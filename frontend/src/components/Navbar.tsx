
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Settings,
  LogOut,
  CheckCheck,
  Circle,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

function Navbar() {
  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const { workspaceName } = useWorkspace();

  const handleSettings = () => {
    setShowProfileMenu(false);
    navigate('/settings');
  };

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      'Are you sure you want to log out?'
    );

    if (!confirmLogout) return;

    localStorage.removeItem('access_token');
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');

    sessionStorage.clear();

    navigate('/login');
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(target)
      ) {
        setShowNotifications(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(target)
      ) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-heading">
        <p className="navbar-subtitle">
          <span className="workspace-dot" />
          WORKSPACE
        </p>

        <h2>{workspaceName}</h2>
      </div>

      <div className="navbar-actions">
        {/* Notifications */}
        <div
          className="navbar-menu-wrapper"
          ref={notificationsRef}
        >
          <button
            className={`icon-button ${showNotifications ? 'active' : ''
              }`}
            aria-label="Notifications"
            aria-expanded={showNotifications}
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
          >
            <Bell size={19} />

            <span className="notification-dot" />
          </button>

          {showNotifications && (
            <div className="navbar-dropdown notification-dropdown">
              <div className="dropdown-header">
                <div>
                  <h3>Notifications</h3>
                  <p>You have 2 recent updates</p>
                </div>

                <button
                  className="dropdown-icon-button"
                  aria-label="Mark all as read"
                  title="Mark all as read"
                >
                  <CheckCheck size={17} />
                </button>
              </div>

              <div className="notification-item">
                <span className="notification-icon error">
                  <Circle size={10} fill="currentColor" />
                </span>

                <div>
                  <p className="notification-title">
                    Agent execution failed
                  </p>
                  <p className="notification-description">
                    A recent execution ended with an error.
                  </p>
                  <span className="notification-time">
                    Recent activity
                  </span>
                </div>
              </div>

              <div className="notification-item">
                <span className="notification-icon success">
                  <Circle size={10} fill="currentColor" />
                </span>

                <div>
                  <p className="notification-title">
                    Trace completed
                  </p>
                  <p className="notification-description">
                    An agent execution completed successfully.
                  </p>
                  <span className="notification-time">
                    Recent activity
                  </span>
                </div>
              </div>

              <div className="dropdown-footer">
                <span>Demo notifications</span>
              </div>
            </div>
          )}
        </div>

        {/* Profile menu */}
        <div
          className="navbar-menu-wrapper"
          ref={profileRef}
        >
          <button
            className={`profile-button ${showProfileMenu ? 'active' : ''
              }`}
            aria-expanded={showProfileMenu}
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
          >
            <div className="avatar">S</div>

            <div className="profile-info">
              <span className="profile-name">Developer</span>
              <span className="profile-role">Workspace member</span>
            </div>

            <ChevronDown
              size={16}
              className={`profile-chevron ${showProfileMenu ? 'rotated' : ''
                }`}
            />
          </button>

          {showProfileMenu && (
            <div className="navbar-dropdown profile-dropdown">
              <div className="profile-dropdown-header">
                <div className="avatar large">S</div>

                <div>
                  <p className="profile-name">Developer</p>
                  <p className="profile-role">{workspaceName}</p>
                </div>
              </div>

              <div className="dropdown-divider" />

              <button
                className="dropdown-menu-item"
                onClick={handleSettings}
              >
                <Settings size={17} />
                <span>Settings</span>
              </button>

              <div className="dropdown-divider" />

              <button
                className="dropdown-menu-item logout-item"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
