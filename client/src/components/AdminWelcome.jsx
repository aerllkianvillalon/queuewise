import { useAuth } from '../context/AuthContext.jsx';

// The greeting strip for admins, matching the student and staff pages.
export default function AdminWelcome() {
  const { user } = useAuth();
  return (
    <section className="st-intro" aria-label="Welcome">
      <div>
        <h2>Hi, {user.full_name.split(' ')[0]}</h2>
        <p>Manage counters, services and user accounts here. Check History and Reports to see how the queue is doing.</p>
      </div>
    </section>
  );
}
