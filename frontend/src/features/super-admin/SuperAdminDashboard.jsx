import ManagementDashboard from '../management/ManagementDashboard.jsx';
import TeamDirectory from '../management/TeamDirectory.jsx';

export function SuperAdminDashboard() {
  return <ManagementDashboard role="super_admin" />;
}

export function SuperAdminDirectory() {
  return <TeamDirectory role="super_admin" />;
}