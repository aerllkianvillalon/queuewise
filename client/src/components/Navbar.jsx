import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';
import Icon from './Icon.jsx';

const links = {
  student: [['/take', 'Take a number', 'ticket'], ['/status', 'My status', 'clock']],
  staff: [['/staff', 'Dashboard', 'window'], ['/history', 'History', 'list']],
  admin: [
    ['/admin/counters', 'Counters', 'window'],
    ['/admin/services', 'Services', 'tag'],
    ['/admin/staff', 'Staff', 'people'],
    ['/history', 'History', 'list'],
    ['/admin/reports', 'Reports', 'chart'],
  ],
};

// Remembering the sidebar size is only a convenience, so errors are ignored.
function readCollapsed() {
  try { return localStorage.getItem('sidebar') === 'collapsed'; } catch { return false; }
}

export default function Navbar() {
  const { user, logout } = useAuth();
  // Computers only: the hamburger button shrinks the sidebar to icons.
  // Phones use the bottom menu instead (see index.css).
  const [collapsed, setCollapsed] = useState(readCollapsed);

  if (!user) return null; // the login page has its own branding

  function toggle() {
    setCollapsed(!collapsed);
    try { localStorage.setItem('sidebar', collapsed ? 'full' : 'collapsed'); } catch { /* ignore */ }
  }

  return (
    <header className={collapsed ? 'sidebar collapsed' : 'sidebar'}>
      <div className="sidebar-top">
        <div className="brand"><span aria-hidden="true">Q</span><b>QueueWise</b></div>
        <button className="menu-button" onClick={toggle} aria-expanded={!collapsed}
          aria-controls="side-menu" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          <Icon name="menu" />
        </button>
      </div>

      <div className="menu" id="side-menu">
        <nav aria-label="Main">
          {links[user.role].map(([to, label, icon]) => (
            <NavLink key={to} to={to} title={label}>
              <Icon name={icon} /><span className="label">{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="account">
          <div className="who">
            <Avatar name={user.full_name} />
            <div className="label">
              <strong>{user.full_name}</strong>
              <small>{user.role[0].toUpperCase() + user.role.slice(1)}</small>
            </div>
          </div>
          <button className="secondary logout" onClick={logout} title="Log out">
            <Icon name="logout" /><span className="label">Log out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
