import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';
import Brand from './Brand.jsx';
import Icon from './Icon.jsx';

const sectionLabel = { student: 'Actions', staff: 'Queue', admin: 'Manage' };

const helpText = {
  student: 'Ask the staff at the counter.',
  staff: 'Ask an administrator.',
  admin: 'Check the README for setup and run steps.',
};

const links = {
  student: [['/take', 'Take a number', 'ticket'], ['/status', 'My status', 'clock']],
  staff: [['/staff', 'Dashboard', 'window'], ['/history', 'History', 'list']],
  admin: [
    ['/admin/counters', 'Counters', 'window'],
    ['/admin/services', 'Services', 'tag'],
    ['/admin/accounts', 'User accounts', 'people', 'Accounts'],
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
      <div className="sidebar-head">
        <div className="sidebar-top">
          <Brand />
          <button className="menu-button" onClick={toggle} aria-expanded={!collapsed}
            aria-controls="side-menu" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            <Icon name="menu" />
          </button>
        </div>
      </div>

      <div className="menu" id="side-menu">
        <nav aria-label="Main">
          <p className="nav-label">{sectionLabel[user.role]}</p>
          {links[user.role].map(([to, label, icon, short]) => (
            <NavLink key={to} to={to} title={label} className={short ? 'has-short' : undefined}>
              <Icon name={icon} />
              <span className="label label-full">{label}</span>
              {short && <span className="label-short">{short}</span>}
            </NavLink>
          ))}
        </nav>
        <p className="nav-note"><strong>Need help?</strong> {helpText[user.role]}</p>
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
