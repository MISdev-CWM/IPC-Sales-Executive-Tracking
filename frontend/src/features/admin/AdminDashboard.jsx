import ManagementDashboard from '../management/ManagementDashboard.jsx';
import TeamDirectory from '../management/TeamDirectory.jsx';

export function AdminDashboard() {
  return <ManagementDashboard role="admin" />;
}

export function AdminDirectory() {
  return <TeamDirectory role="admin" />;
}