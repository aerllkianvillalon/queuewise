import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import StatusAlert from './components/StatusAlert.jsx';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth, homeFor } from './context/AuthContext.jsx';
import About from './pages/About.jsx';
import Privacy from './pages/Privacy.jsx';
import Login from './pages/student/Login.jsx';
import TakeNumber from './pages/student/TakeNumber.jsx';
import Register from './pages/student/Register.jsx';
import MyStatus from './pages/student/MyStatus.jsx';
import StaffDashboard from './pages/staff/StaffDashboard.jsx';
import Counters from './pages/admin/Counters.jsx';
import ServiceTypes from './pages/admin/ServiceTypes.jsx';
import UserAccounts from './pages/admin/UserAccounts.jsx';
import History from './pages/admin/History.jsx';
import Reports from './pages/admin/Reports.jsx';

const pages = [
  { path: '/take', roles: ['student'], element: <TakeNumber /> },
  { path: '/status', roles: ['student'], element: <MyStatus /> },
  { path: '/staff', roles: ['staff'], element: <StaffDashboard /> },
  { path: '/admin/counters', roles: ['admin'], element: <Counters /> },
  { path: '/admin/services', roles: ['admin'], element: <ServiceTypes /> },
  { path: '/admin/accounts', roles: ['admin'], element: <UserAccounts /> },
  { path: '/admin/reports', roles: ['admin'], element: <Reports /> },
  { path: '/history', roles: ['staff', 'admin'], element: <History /> },
];

export default function App() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <main>Loading…</main>;

  const showFooter = user && !['/about', '/privacy'].includes(location.pathname);

  return (
    <div className={user ? 'shell' : undefined}>
      <Navbar />
      <div className={user ? 'content' : undefined}>
        <main>
          {/* On Take a number the alert sits under the greeting instead, and it is the only page that shows "your turn" (My status has its own card). */}
          {user?.role === 'student' && location.pathname !== '/take' && <StatusAlert hideCalled />}
          <Routes>
            <Route path="/login" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Login />} />
            <Route path="/register" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Register />} />
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<Privacy />} />
            {pages.map((page) => (
              <Route
                key={page.path}
                path={page.path}
                element={<ProtectedRoute roles={page.roles}>{page.element}</ProtectedRoute>}
              />
            ))}
            <Route path="*" element={<Navigate to={user ? homeFor(user.role) : '/login'} replace />} />
          </Routes>
        </main>
        {showFooter && <Footer />}
      </div>
    </div>
  );
}
