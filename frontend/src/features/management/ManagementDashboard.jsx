import { useEffect, useState } from 'react';
import { ArrowRight, BriefcaseBusiness, CircleCheck, Clock3, Plus, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { request } from '../../shared/api/client.js';
import { useAuth } from '../../shared/auth/AuthContext.jsx';
import { Avatar, Button, StatCard, StatusBadge } from '../../shared/components/UI.jsx';
import { UserFormModal } from './TeamDirectory.jsx';

export async function fetchDirectory() {
  const first = await request('/users?page=1&limit=100');
  const users = [...first.users];
  for (let page = 2; page <= first.pagination.pages; page += 1) {
    const result = await request(`/users?page=${page}&limit=100`);
    users.push(...result.users);
  }
  return users;
}

export default function ManagementDashboard({ role }) {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const refresh = async () => {
    setError('');
    try { setUsers(await fetchDirectory()); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { refresh(); }, []);
  const active = users.filter((item) => item.status).length;
  const executives = users.filter((item) => item.role === 'sales_executive').length;
  const recent = [...users].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const heading = role === 'super_admin' ? 'Organization overview' : 'Your team overview';

  return <div className="animate-in">
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.13em] text-[#548264]">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p><h1 className="display-font mt-2 text-[27px] font-bold tracking-[-0.035em] text-[#263329]">{heading}</h1><p className="mt-1.5 text-sm text-[#7b857c]">Good to see you, {user.fullName.split(' ')[0]}. Here’s the latest team snapshot.</p></div><Button onClick={() => setCreateOpen(true)}><Plus size={16} />Add a user</Button></div>
    {error && <div className="mt-6 rounded-md border border-[#f1d2cd] bg-[#fff4f1] px-4 py-3 text-sm text-[#a8493e]">{error}</div>}
    <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label={role === 'admin' ? 'Team members' : 'Total accounts'} value={loading ? '—' : users.length} note="People in your directory" icon={Users} tone="green" />
      <StatCard label="Sales Executives" value={loading ? '—' : executives} note="Across your workspace" icon={BriefcaseBusiness} tone="blue" />
      <StatCard label="Active accounts" value={loading ? '—' : active} note="Currently able to sign in" icon={CircleCheck} tone="green" />
      <StatCard label="Inactive accounts" value={loading ? '—' : users.length - active} note="Access currently paused" icon={Clock3} tone="yellow" />
    </div>
    <section className="mt-7 overflow-hidden rounded-lg border border-[#e6ebe4] bg-white">
      <div className="flex items-center justify-between border-b border-[#edf0eb] px-5 py-4 sm:px-6"><div><h2 className="display-font text-base font-bold text-[#2d382e]">Recently added</h2><p className="mt-1 text-xs text-[#8a928a]">Latest accounts in your directory</p></div><Link to="/app/team" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#397a50] hover:underline">Open directory<ArrowRight size={14} /></Link></div>
      {loading ? <div className="px-6 py-10 text-center text-sm text-[#858e85]">Loading team…</div> : recent.length ? <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left"><thead><tr className="bg-[#fafbf9] text-[10px] font-bold uppercase tracking-[0.12em] text-[#899189]"><th className="px-6 py-3">Name</th><th className="px-4 py-3">Employee ID</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Status</th></tr></thead><tbody className="divide-y divide-[#eff1ed]">{recent.map((item) => <tr key={item._id} className="hover:bg-[#fcfdfb]"><td className="px-6 py-3.5"><div className="flex items-center gap-3"><Avatar name={item.fullName} size="sm" /><span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#364137]">{item.fullName}</span><span className="mt-0.5 block truncate text-xs text-[#8a928a]">{item.email || 'No email'}</span></span></div></td><td className="px-4 py-3.5 text-sm text-[#657066]">{item.employeeId}</td><td className="px-4 py-3.5 text-sm text-[#657066]">{item.role === 'sales_executive' ? 'Sales Executive' : item.role === 'admin' ? 'Admin' : 'Super Admin'}</td><td className="px-4 py-3.5 text-sm text-[#657066]">{new Date(item.createdAt).toLocaleDateString()}</td><td className="px-4 py-3.5"><StatusBadge active={item.status} /></td></tr>)}</tbody></table></div> : <div className="px-6 py-12 text-center text-sm text-[#858e85]">No accounts found yet.</div>}
    </section>
    {createOpen && <UserFormModal role={role} onClose={() => setCreateOpen(false)} onSaved={() => { setCreateOpen(false); refresh(); }} />}
  </div>;
}