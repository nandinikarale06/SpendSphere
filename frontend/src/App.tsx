import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { dataService } from '@/services/dataService';
import Layout from '@/components/layout/Layout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import GalaxyBackground from '@/components/layout/GalaxyBackground';

// Pages
import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/auth/LoginPage';
import SignupPage from '@/pages/auth/SignupPage';
import DashboardPage from '@/pages/DashboardPage';
import ExpensesPage from '@/pages/ExpensesPage';
import ReportsPage from '@/pages/ReportsPage';
import BudgetPage from '@/pages/BudgetPage';
import AlertsPage from '@/pages/AlertsPage';
import GoalsPage from '@/pages/GoalsPage';
import BillsPage from '@/pages/BillsPage';
import ForecastPage from '@/pages/ForecastPage';
import HealthPage from '@/pages/HealthPage';
import WishlistPage from '@/pages/WishlistPage';
import ProfilePage from '@/pages/ProfilePage';
import SettingsPage from '@/pages/SettingsPage';
import DemoPage from '@/pages/DemoPage';
// Coming soon pages
import ScanReceiptPage from '@/pages/coming-soon/ScanReceiptPage';
import SubscriptionsPage from '@/pages/coming-soon/SubscriptionsPage';
import WrappedPage from '@/pages/coming-soon/WrappedPage';
import RoundUpPage from '@/pages/coming-soon/RoundUpPage';
import VoiceAddPage from '@/pages/coming-soon/VoiceAddPage';
import SplitBillsPage from '@/pages/coming-soon/SplitBillsPage';

export default function App() {
  const { setUser, loadUserData, theme } = useAppStore();

  useEffect(() => {
    const user = dataService.getCurrentUser();
    if (user) {
      setUser(user);
      loadUserData(user.id);
    }
    // Apply saved theme
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, []);

  return (
    <>
      <GalaxyBackground />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/demo" element={<DemoPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/expenses" element={<ExpensesPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/budget" element={<BudgetPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/bills" element={<BillsPage />} />
            <Route path="/forecast" element={<ForecastPage />} />
            <Route path="/health" element={<HealthPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            {/* Coming Soon */}
            <Route path="/scan-receipt" element={<ScanReceiptPage />} />
            <Route path="/subscriptions" element={<SubscriptionsPage />} />
            <Route path="/wrapped" element={<WrappedPage />} />
            <Route path="/round-up" element={<RoundUpPage />} />
            <Route path="/voice-add" element={<VoiceAddPage />} />
            <Route path="/split-bills" element={<SplitBillsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
