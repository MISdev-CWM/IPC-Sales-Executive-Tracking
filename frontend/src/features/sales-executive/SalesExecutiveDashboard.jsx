import { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, BriefcaseBusiness, CalendarDays, Mail, Pencil, Phone, ShieldCheck } from 'lucide-react';
import { request } from '../../shared/api/client.js';
import { useAuth } from '../../shared/auth/AuthContext.jsx';
import { Avatar, Button, Field, Modal, StatusBadge } from '../../shared/components/UI.jsx';
import { useToast } from '../../shared/components/Toast.jsx';

function ProfileEditor({ user, onClose, onSaved }) {
  const [form, setForm] = useState({ fullName: user.fullName, email: user.email || '', mobileNumber: user.mobileNumber });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const save = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try { const result = await request(`/users/${user._id}`, 'PUT', form); onSaved(result.user); onClose(); }
    catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  };
  return <Modal title="Edit profile" onClose={onClose}><form className="grid gap-4" onSubmit={save}>{error && <p className="rounded bg-[#fff3f0] p-3 text-sm text-[#a8493e]">{error}</p>}<Field label="Full name" value={form.fullName} onChange={set('fullName')} minLength={2} maxLength={100} required /><Field label="Email" type="email" value={form.email} onChange={set('email')} /><Field label="Mobile number" type="tel" value={form.mobileNumber} onChange={set('mobileNumber')} required /><div className="mt-2 flex justify-end gap-2"><Button variant="secondary" type="button" onClick={onClose}>Cancel</Button><Button disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</Button></div></form></Modal>;
}

export default function SalesExecutiveDashboard() {
  const { user: sessionUser, updateUser } = useAuth();
  const showToast = useToast();
  const [user, setUser] = useState(sessionUser);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    request('/users/profile').then(({ user: profile }) => { setUser(profile); updateUser(profile); }).catch((requestError) => setError(requestError.message));
  }, []);
  const saved = (profile) => {
    setUser(profile);
    updateUser(profile);
    showToast('Profile updated successfully.');
  };
  const roleLabel = user.role === 'super_admin' ? 'Super Admin' : user.role === 'admin' ? 'Administrator' : 'Sales Executive';

  return <div className="animate-in">
    <div><p className="text-xs font-bold uppercase tracking-[0.13em] text-[#548264]">Personal workspace</p><h1 className="display-font mt-2 text-[27px] font-bold tracking-[-0.035em] text-[#263329]">My profile</h1><p className="mt-1.5 text-sm text-[#7b857c]">Your account details and sign-in information.</p></div>
    {error && <div className="mt-6 rounded-md border border-[#f1d2cd] bg-[#fff4f1] px-4 py-3 text-sm text-[#a8493e]">{error}</div>}
    <div className="mt-7 grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
      <section className="overflow-hidden rounded-lg border border-[#e6ebe4] bg-white"><div className="h-28 bg-[linear-gradient(110deg,#193d2d_0%,#2d6547_55%,#6b8d55_100%)]" /><div className="px-6 pb-6"><div className="-mt-8 flex flex-wrap items-end justify-between gap-4"><Avatar name={user.fullName} size="lg" /><Button variant="secondary" onClick={() => setEditing(true)}><Pencil size={15} />Edit profile</Button></div><div className="mt-4 flex flex-wrap items-center gap-3"><h2 className="display-font text-xl font-bold text-[#2c382e]">{user.fullName}</h2><StatusBadge active={user.status} /></div><p className="mt-1 text-sm text-[#828b82]">{roleLabel} · {user.employeeId}</p>
        <div className="mt-7 grid gap-5 border-t border-[#edf0eb] pt-6 sm:grid-cols-2"><Info icon={Mail} label="Email address" value={user.email || 'Not provided'} /><Info icon={Phone} label="Mobile number" value={user.mobileNumber} /><Info icon={BriefcaseBusiness} label="Employee ID" value={user.employeeId} /><Info icon={CalendarDays} label="Member since" value={new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })} /></div>
      </div></section>
      <aside className="grid content-start gap-4"><section className="rounded-lg border border-[#e6ebe4] bg-white p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-[#edf4eb] text-[#397a50]"><ShieldCheck size={19} /></span><div><h3 className="text-sm font-bold text-[#344137]">Account security</h3><p className="mt-0.5 text-xs text-[#899189]">Your access is managed by your administrator.</p></div></div><div className="mt-5 flex items-center justify-between border-t border-[#edf0eb] pt-4"><span className="text-sm text-[#687268]">Account status</span><StatusBadge active={user.status} /></div></section>
        <section className="rounded-lg border border-[#dce8da] bg-[#edf4eb] p-5"><div className="flex items-center gap-2 text-[#37734a]"><BadgeCheck size={17} /><h3 className="text-sm font-bold">Profile up to date</h3></div><p className="mt-2 text-sm leading-6 text-[#687b69]">Keep your contact details current so your team can reach you when it matters.</p><button className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#397a50] hover:underline" onClick={() => setEditing(true)}>Review details<ArrowRight size={14} /></button></section>
      </aside>
    </div>
    {editing && <ProfileEditor user={user} onClose={() => setEditing(false)} onSaved={saved} />}
  </div>;
}

function Info({ icon: Icon, label, value }) {
  return <div className="flex items-start gap-3"><span className="mt-0.5 text-[#6d8b70]"><Icon size={16} /></span><div><p className="text-xs text-[#899189]">{label}</p><p className="mt-1 text-sm font-semibold text-[#3d493f]">{value}</p></div></div>;
}