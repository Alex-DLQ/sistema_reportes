import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ role, children }) {
  const { user, ready } = useAuth();

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center text-sm text-stone-600">
        Comprobando sesión…
      </div>
    );
  }

  if (!user) return <Navigate to="/" replace />;
  if (role && user.rol !== role) {
    return <Navigate to={user.rol === 'ADMIN' ? '/admin' : '/usuario'} replace />;
  }
  return children;
}
