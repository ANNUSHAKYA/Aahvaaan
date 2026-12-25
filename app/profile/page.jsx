import ProtectedRoute from '../../src/components/ProtectedRoute';
import Profile from '../../src/views/Profile';

export const metadata = {
  title: 'Profile & Account Settings',
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  );
}
