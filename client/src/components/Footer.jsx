import { Link } from 'react-router-dom';
import Brand from './Brand.jsx';

export default function Footer() {
  return (
    <footer className="site-footer">
      <Brand light />
      <p className="site-footer-about">A free campus queue manager. Take a number, watch your place in line and see your estimated wait.</p>
      <nav aria-label="Footer">
        <Link to="/about">About</Link>
        <Link to="/privacy">Privacy</Link>
      </nav>
      <p className="site-footer-note">
        QueueWise is a student project. Wait times are estimates based on recent service times and
        do not replace the instructions of the staff at the counter.
      </p>
      <p className="site-footer-note">&copy; 2026 QueueWise</p>
    </footer>
  );
}
