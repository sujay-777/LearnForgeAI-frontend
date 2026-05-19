import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

/** Wrap any route that requires a logged-in user. */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-2 border-accent-blue border-t-transparent animate-spin" />
          <span className="text-text-secondary text-sm">Authenticating…</span>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
