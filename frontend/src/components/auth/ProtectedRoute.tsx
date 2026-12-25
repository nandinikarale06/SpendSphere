import { Navigate, Outlet } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { dataService } from '@/services/dataService';

export default function ProtectedRoute() {
  const { user } = useAppStore();
  const currentUser = user || dataService.getCurrentUser();
  if (!currentUser) return <Navigate to="/login" replace />;
  return <Outlet />;
}
