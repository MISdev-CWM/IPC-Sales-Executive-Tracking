import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './shared/auth/AuthContext.jsx';
import AuthPage from './shared/auth/AuthPage.jsx';
import DashboardLayout from './shared/layout/DashboardLayout.jsx';
import { AdminDashboard, AdminDirectory } from './features/admin/AdminDashboard.jsx';
import { SuperAdminDashboard, SuperAdminDirectory } from './features/super-admin/SuperAdminDashboard.jsx';
import SalesExecutiveDashboard from './features/sales-executive/SalesExecutiveDashboard.jsx';
import ShopManagement from './features/management/ShopManagement.jsx';

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'sales_executive' ? '/app/profile' : '/app'} replace />;
}

function AuthRoute({ mode }) {
  const { user } = useAuth();
  return user && mode === 'login' ? <HomeRedirect /> : <AuthPage mode={mode} />;
}

function ProtectedLayout() {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <DashboardLayout />;
}

function ManagerHome() {
  const { user } = useAuth();
  if (user.role === 'super_admin') return <SuperAdminDashboard />;
  if (user.role === 'admin') return <AdminDashboard />;
  return <Navigate to="/app/profile" replace />;
}

function ManagerDirectory() {
  const { user } = useAuth();
  if (user.role === 'super_admin') return <SuperAdminDirectory />;
  if (user.role === 'admin') return <AdminDirectory />;
  return <Navigate to="/app/profile" replace />;
}

function ShopManager() {
  const { user } = useAuth();
  if (user.role === 'super_admin' || user.role === 'admin') return <ShopManagement />;
  return <Navigate to="/app/profile" replace />;
}

export default function App() {
  return <Routes>
    <Route path="/" element={<HomeRedirect />} />
    <Route path="/login" element={<AuthRoute mode="login" />} />
    <Route path="/forgot-password" element={<AuthRoute mode="forgot" />} />
    <Route path="/reset-password" element={<AuthRoute mode="reset" />} />
    <Route path="/setup" element={<AuthRoute mode="setup" />} />
    <Route path="/app" element={<ProtectedLayout />}>
      <Route index element={<ManagerHome />} />
      <Route path="team" element={<ManagerDirectory />} />
      <Route path="shops" element={<ShopManager />} />
      <Route path="profile" element={<SalesExecutiveDashboard />} />
    </Route>
    <Route path="*" element={<HomeRedirect />} />
  </Routes>;
}