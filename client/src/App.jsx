import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';

// Pages are added to this list as they are built.
const pages = [];

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <main>Loading…</main>;

  return (
    <div className={user ? 'shell' : undefined}>
      <Navbar />
      <main>
        <Routes>
          {pages.map((page) => (
            <Route
              key={page.path}
              path={page.path}
              element={<ProtectedRoute roles={page.roles}>{page.element}</ProtectedRoute>}
            />
          ))}
          <Route path="*" element={<p>The login page arrives in a later task.</p>} />
        </Routes>
      </main>
    </div>
  );
}
