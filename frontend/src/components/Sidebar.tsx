
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ListTree,
  BarChart3,
  Bug,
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
         <img
              src="/agent_black_box_logo.svg"
              alt="Agent Black Box logo"
              width="27"
              height="27"
            />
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
    </aside>
  );
}

export default Sidebar;
