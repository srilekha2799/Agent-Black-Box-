
import { Bell, ChevronDown } from 'lucide-react';

function Navbar() {
  return (
    <header className="navbar">
      <div>
        <p className="navbar-subtitle">Workspace</p>
        <h2>My AI Project</h2>
      </div>

      <div className="navbar-actions">
        <button className="icon-button" aria-label="Notifications">
          <Bell size={20} />
        </button>

        <button className="profile-button">
          <div className="avatar">S</div>
          <span>Developer</span>
          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
