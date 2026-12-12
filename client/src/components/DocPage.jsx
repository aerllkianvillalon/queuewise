import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, homeFor } from '../context/AuthContext.jsx';
import Brand from './Brand.jsx';
import Footer from './Footer.jsx';

// Shared layout for the About and Privacy pages. Works with or without a login.
export default function DocPage({ title, eyebrow, lead, children }) {
  const { user } = useAuth();
  useEffect(() => { document.title = `${title} | QueueWise`; }, [title]);

  return (
    <div className={user ? 'doc-wrap' : 'doc-wrap public'}>
      {!user && (
        <header className="public-bar">
          <Link to="/login" aria-label="QueueWise home"><Brand light /></Link>
          <Link className="button" to="/login">Log in</Link>
        </header>
      )}
      <article className="doc">
        <p className="doc-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {lead && <p className="doc-lead">{lead}</p>}
        {children}
        <div className="doc-action">
          <Link className="button" to={user ? homeFor(user.role) : '/login'}>
            {user ? 'Back to QueueWise' : 'Log in to QueueWise'}
          </Link>
        </div>
      </article>
      {!user && <Footer />}
    </div>
  );
}
