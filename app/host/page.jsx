import ProtectedRoute from '../../src/components/ProtectedRoute';
import Dashboard from '../../src/views/Dashboard';

export const metadata = {
  title: 'Host Dashboard',
  robots: { index: false, follow: false },
};

export default function HostPage() {
  return (
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  );
}
