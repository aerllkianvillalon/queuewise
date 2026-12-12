import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Brand from './Brand.jsx';

// Page links shown in the footer, depending on who is logged in.
const linksFor = {
  student: [['/take', 'Take a number'], ['/status', 'My status']],
  staff: [['/staff', 'Dashboard'], ['/history', 'History']],
  admin: [['/admin/counters', 'Counters'], ['/admin/services', 'Services'], ['/admin/accounts', 'User accounts'],
    ['/history', 'History'], ['/admin/reports', 'Reports']],
  guest: [['/login', 'Log in'], ['/register', 'Register']],
};

export default function Footer() {
  const { user } = useAuth();
  const links = [...linksFor[user?.role || 'guest'], ['/about', 'About'], ['/privacy', 'Privacy']];
  return (
    <footer className="site-footer">
      <div className="site-footer-main">
        <div>
          <Brand light />
          <p className="site-footer-about">A free campus queue manager. Take a number, watch your place in line and see your estimated wait.</p>
        </div>
        <nav aria-label="Footer" style={{ '--rows': Math.ceil(links.length / 2) }}>
          {links.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
        </nav>
      </div>
      <div className="site-footer-bottom">
        <p className="site-footer-note">
          QueueWise is a student project. Wait times are estimates based on recent service times and
          do not replace the instructions of the staff at the counter.
        </p>
        <p className="site-footer-note">&copy; 2026 QueueWise</p>
      </div>
    </footer>
  );
}
