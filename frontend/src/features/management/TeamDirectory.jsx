import { useEffect, useState } from 'react';
import { CircleAlert, Filter, Mail, Pencil, Plus, Search, Trash2, UserRound, UserRoundPlus, Users, X } from 'lucide-react';
import { request } from '../../shared/api/client.js';
import { useAuth } from '../../shared/auth/AuthContext.jsx';
import { Avatar, Button, EmptyState, Field, Modal, SelectField, StatusBadge } from '../../shared/components/UI.jsx';
import { useToast } from '../../shared/components/Toast.jsx';

const emptyForm = { fullName: '', employeeId: '', email: '', mobileNumber: '', password: '', role: 'sales_executive' };

export function UserFormModal({ role, user, onClose, onSaved }) {
  const [form, setForm] = useState(user ? {
    fullName: user.fullName,
    employeeId: user.employeeId,
    email: user.email || '',
    mobileNumber: user.mobileNumber,
    password: '',
  } : emptyForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const showToast = useToast();
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const save = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const body = user
        ? {
            fullName: form.fullName,
            employeeId: form.employeeId,
            email: form.email,
            mobileNumber: form.mobileNumber,
            ...(form.password ? { password: form.password } : {}),
          }
        : { ...form, role: role === 'admin' ? 'sales_executive' : form.role };
      const result = await request(user ? `/users/${user._id}` : '/auth/register', user ? 'PUT' : 'POST', body);
      showToast(`${result.user.fullName} ${user ? 'was updated' : 'was added'} successfully.`);
      onSaved(result.user);
      onClose();
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  };

  return <Modal title={user ? 'Edit account' : 'Add a team member'} onClose={onClose}>
    <form className="grid gap-4" onSubmit={save}>
      {error && <div className="flex gap-2 rounded-md bg-[#fff3f0] p-3 text-sm text-[#a8493e]"><CircleAlert size={17} className="mt-0.5 shrink-0" />{error}</div>}
      <Field label="Full name" autoComplete="name" placeholder="Full name" value={form.fullName} onChange={set('fullName')} minLength={2} maxLength={100} required />
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Employee ID" placeholder="SE-1042" value={form.employeeId} onChange={set('employeeId')} minLength={2} maxLength={30} pattern="[A-Za-z0-9_-]+" required />{!user && <label className="grid gap-1.5 text-sm font-semibold text-[#465147]"><span>Role</span><select className="input-base" value={form.role} onChange={set('role')}><option value="sales_executive">Sales Executive</option>{role === 'super_admin' && <option value="admin">Admin</option>}</select></label>}</div>
      <Field label="Email" type="email" autoComplete="email" placeholder="name@company.com" value={form.email} onChange={set('email')} />
      <Field label="Mobile number" type="tel" placeholder="+15551234567" value={form.mobileNumber} onChange={set('mobileNumber')} required />
      <Field label={user ? 'New password (optional)' : 'Temporary password'} type="password" autoComplete="new-password" placeholder={user ? 'Leave blank to keep the current password' : 'At least 10 characters'} value={form.password} onChange={set('password')} minLength={user ? 0 : 10} maxLength={128} required={!user} />
      <div className="mt-2 flex justify-end gap-2"><Button variant="secondary" type="button" onClick={onClose}>Cancel</Button><Button disabled={busy}>{busy ? 'Saving…' : user ? 'Save changes' : 'Create account'}</Button></div>
    </form>
  </Modal>;
}

export default function TeamDirectory({ role }) {
  const { user: currentUser } = useAuth();
  const showToast = useToast();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ users: [], pagination: { pages: 1, total: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState(null);
  const superAdmin = role === 'super_admin';

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(search.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => { setPage(1); }, [query, roleFilter, statusFilter]);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    const params = new URLSearchParams({ page: String(page), limit: '20' });
    if (query) params.set('search', query);
    if (roleFilter && superAdmin) params.set('role', roleFilter);
    if (statusFilter) params.set('status', statusFilter);
    request(`/users?${params}`).then((data) => { if (active) setResult(data); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page, query, roleFilter, statusFilter, superAdmin]);

  const refresh = async () => {
    const params = new URLSearchParams({ page: String(page), limit: '20' });
    if (query) params.set('search', query);
    if (roleFilter && superAdmin) params.set('role', roleFilter);
    if (statusFilter) params.set('status', statusFilter);
    try { setResult(await request(`/users?${params}`)); }
    catch (requestError) { setError(requestError.message); }
  };

  const toggleStatus = async (user) => {
    try {
      await request(`/users/${user._id}/status`, 'PATCH', { status: !user.status });
      showToast(`${user.fullName} is now ${user.status ? 'inactive' : 'active'}.`);
      await refresh();
    } catch (requestError) { setError(requestError.message); }
  };
  const removeUser = async (user) => {
    if (!window.confirm(`Delete ${user.fullName}? This action cannot be undone.`)) return;
    try {
      await request(`/users/${user._id}`, 'DELETE');
      showToast(`${user.fullName} was deleted.`);
      await refresh();
    } catch (requestError) { setError(requestError.message); }
  };
  const createdOrUpdated = () => { refresh(); };
  const clearFilters = () => { setSearch(''); setRoleFilter(''); setStatusFilter(''); };

  return <div className="animate-in">
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[0.13em] text-[#548264]">People & access</p><h1 className="display-font mt-2 text-[27px] font-bold tracking-[-0.035em] text-[#263329]">Team directory</h1><p className="mt-1.5 text-sm text-[#7b857c]">Search, review, and manage accounts in your scope.</p></div><Button onClick={() => setEditor({ user: null })}><Plus size={16} />Add a user</Button></div>
    {error && <div className="mt-5 flex items-center justify-between rounded-md border border-[#f1d2cd] bg-[#fff4f1] px-4 py-2.5 text-sm text-[#a8493e]" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss error"><X size={15} /></button></div>}
    <section className="mt-7 overflow-hidden rounded-lg border border-[#e6ebe4] bg-white">
      <div className="flex flex-col gap-3 border-b border-[#edf0eb] p-4 sm:flex-row sm:items-center sm:px-5">
        <label className="relative min-w-0 flex-1 sm:max-w-[360px]"><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#959d95]" /><input className="input-base h-10 pl-9 pr-9 text-sm" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or employee ID" aria-label="Search team" />{search && <button className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center text-[#8b938b]" aria-label="Clear search" onClick={() => setSearch('')}><X size={14} /></button>}</label>
        <div className="flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-1.5 pr-1 text-xs font-semibold text-[#858e85]"><Filter size={14} />Filter</span>
          {superAdmin && <select className="input-base h-10 w-auto min-w-[145px] py-2 text-sm" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} aria-label="Filter by role"><option value="">All roles</option><option value="admin">Admin</option><option value="sales_executive">Sales Executive</option></select>}
          <select className="input-base h-10 w-auto min-w-[130px] py-2 text-sm" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status"><option value="">All statuses</option><option value="true">Active</option><option value="false">Inactive</option></select>
          {(search || roleFilter || statusFilter) && <button className="px-2 py-2 text-xs font-semibold text-[#397a50] hover:underline" onClick={clearFilters}>Clear</button>}
        </div>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="bg-[#fafbf9] text-[10px] font-bold uppercase tracking-[0.12em] text-[#899189]"><th className="px-5 py-3.5">User</th><th className="px-4 py-3.5">Employee ID</th><th className="px-4 py-3.5">Role</th><th className="px-4 py-3.5">Status</th><th className="px-4 py-3.5">Joined</th><th className="px-4 py-3.5 text-right">Actions</th></tr></thead>
        <tbody className="divide-y divide-[#eff1ed]">{!loading && result.users.map((user) => { const isSelf = String(user._id) === String(currentUser._id); return <tr key={user._id} className="hover:bg-[#fcfdfb]"><td className="px-5 py-3.5"><div className="flex items-center gap-3"><Avatar name={user.fullName} size="sm" /><span className="min-w-0"><span className="block max-w-[220px] truncate text-sm font-semibold text-[#364137]">{user.fullName}</span><span className="mt-0.5 flex max-w-[220px] items-center gap-1 truncate text-xs text-[#8a928a]"><Mail size={11} className="shrink-0" />{user.email || 'No email provided'}</span></span></div></td><td className="px-4 py-3.5 text-sm text-[#657066]">{user.employeeId}</td><td className="px-4 py-3.5 text-sm text-[#657066]">{user.role === 'sales_executive' ? 'Sales Executive' : user.role === 'admin' ? 'Admin' : 'Super Admin'}</td><td className="px-4 py-3.5"><StatusBadge active={user.status} /></td><td className="px-4 py-3.5 text-sm text-[#657066]">{new Date(user.createdAt).toLocaleDateString()}</td><td className="px-4 py-3.5"><div className="flex justify-end gap-1"><IconButton title="Edit account" onClick={() => setEditor({ user })}><Pencil size={15} /></IconButton>{!isSelf && <IconButton title={user.status ? 'Deactivate account' : 'Activate account'} onClick={() => toggleStatus(user)}><span className={`h-2 w-2 rounded-full ${user.status ? 'bg-[#c57a45]' : 'bg-[#4b9b61]'}`} /></IconButton>}{superAdmin && !isSelf && <IconButton title="Delete account" onClick={() => removeUser(user)} danger><Trash2 size={15} /></IconButton>}</div></td></tr>; })}</tbody>
      </table></div>
      {loading ? <div className="px-6 py-14 text-center text-sm text-[#858e85]">Loading directory…</div> : result.users.length === 0 ? <EmptyState icon={search || roleFilter || statusFilter ? UserRound : UserRoundPlus} title={search || roleFilter || statusFilter ? 'No matching accounts' : 'Your directory is empty'} detail={search || roleFilter || statusFilter ? 'Try another search or clear the filters.' : 'Add your first team member to get started.'} action={search || roleFilter || statusFilter ? <Button variant="secondary" onClick={clearFilters}>Clear filters</Button> : <Button onClick={() => setEditor({ user: null })}><Plus size={15} />Add a user</Button>} /> : null}
      {!loading && result.users.length > 0 && <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#edf0eb] px-5 py-3.5 sm:flex-row"><p className="text-xs text-[#858e85]">Showing <span className="font-semibold text-[#566157]">{(page - 1) * 20 + 1}–{Math.min(page * 20, result.pagination.total)}</span> of <span className="font-semibold text-[#566157]">{result.pagination.total}</span> accounts</p><div className="flex items-center gap-2"><Button variant="secondary" className="min-h-8 px-3 text-xs" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button><span className="min-w-16 text-center text-xs text-[#768076]">{page} / {Math.max(result.pagination.pages, 1)}</span><Button variant="secondary" className="min-h-8 px-3 text-xs" disabled={page >= result.pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</Button></div></footer>}
    </section>
    {editor && <UserFormModal role={role} user={editor.user} onClose={() => setEditor(null)} onSaved={createdOrUpdated} />}
  </div>;
}

function IconButton({ children, title, onClick, danger = false }) {
  return <button className={`grid h-8 w-8 place-items-center rounded text-[#778078] transition-colors ${danger ? 'hover:bg-[#fff1ef] hover:text-[#b8493e]' : 'hover:bg-[#edf3ec] hover:text-[#397a50]'}`} title={title} aria-label={title} onClick={onClick}>{children}</button>;
}