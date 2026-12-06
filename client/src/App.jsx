import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth, homeFor } from './context/AuthContext.jsx';
import Login from './pages/student/Login.jsx';
import TakeNumber from './pages/student/TakeNumber.jsx';
import Register from './pages/student/Register.jsx';
import Counters from './pages/admin/Counters.jsx';

const pages = [
  { path: '/take', roles: ['student'], element: <TakeNumber /> },
  { path: '/admin/counters', roles: ['admin'], element: <Counters /> },
];

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <main>Loading…</main>;
  // Temporary: removed once every role has its first page.
  const homeReady = user && pages.some((page) => page.path === homeFor(user.role));

  return (
    <div className={user ? 'shell' : undefined}>
      <Navbar />
      <main>
        <Routes>
          <Route path="/login" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Register />} />
          {pages.map((page) => (
            <Route
              key={page.path}
              path={page.path}
              element={<ProtectedRoute roles={page.roles}>{page.element}</ProtectedRoute>}
            />
          ))}
          <Route path="*" element={user && !homeReady
            ? <p>Your pages are not built yet. They arrive in later tasks.</p>
            : <Navigate to={user ? homeFor(user.role) : '/login'} replace />} />
        </Routes>
      </main>
    </div>
  );
}
