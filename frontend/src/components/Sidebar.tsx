
import { NavLink } from 'react-router-dom';
import {
  Activity,
  LayoutDashboard,
  ListTree,
  BarChart3,
  Bug,
  Settings,
  GitBranch,
  Settings2,
  Settings2Icon,
} from 'lucide-react';

const menuItems = [
  { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Traces', path: '/traces', icon: ListTree },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  { name: 'AI Debugging', path: '/debugging', icon: Bug },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Activity size={25} />
        <span>Agent Black Box</span>
      </div>

      <p className="sidebar-label">MONITORING</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/settings" className="sidebar-link">
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>
      </div>
    </aside>
  );
}

export default Sidebar;
