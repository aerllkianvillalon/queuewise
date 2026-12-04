import { Navigate } from 'react-router-dom';
import { useAuth, homeFor } from '../context/AuthContext.jsx';

// Hides pages from the wrong role. The API checks roles too.
export default function ProtectedRoute({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}
