import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Activity, ChevronDown, LayoutDashboard, LogOut, Menu, Users, X, UserRound, Store } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import { Avatar, Button } from '../components/UI.jsx';
import { useToast } from '../components/Toast.jsx';

const roleTitles = { super_admin: 'Super Admin', admin: 'Administrator', sales_executive: 'Sales Executive' };

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const showToast = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const navigate = useNavigate();
  const isManager = user.role !== 'sales_executive';
  const roleTitle = roleTitles[user.role] || 'Workspace';
  const links = [
    ...(isManager ? [{ to: '/app', label: 'Overview', icon: LayoutDashboard, end: true }, { to: '/app/team', label: 'Team directory', icon: Users }, { to: '/app/shops', label: 'Shop management', icon: Store }] : []),
    { to: '/app/profile', label: 'My profile', icon: UserRound },
  ];

  const signOut = async () => {
    try {
      await logout();
      showToast('Signed out successfully.');
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      navigate('/login', { replace: true });
    }
  };

  return <div className="min-h-screen bg-[#f4f6f3]">
    {menuOpen && <button className="fixed inset-0 z-30 bg-[#17241a]/40 lg:hidden" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col bg-[#193d2d] text-white transition-transform duration-200 lg:translate-x-0 ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-6">
        <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#c4db74] text-[#244b31]"><Activity size={20} strokeWidth={2.2} /></span><span className="display-font text-[15px] font-extrabold tracking-[0.02em]">IPC <span className="font-medium text-white/60">SALES</span></span></div>
        <button className="grid h-8 w-8 place-items-center text-white/70 lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={19} /></button>
      </div>
      <div className="px-5 pt-7"><p className="px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">Workspace</p>
        <nav className="mt-3 grid gap-1" aria-label="Main navigation">{links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={({ isActive }) => `flex h-11 items-center gap-3 rounded-md px-3 text-[13px] font-medium transition-colors ${isActive ? 'bg-[#2d6547] text-white' : 'text-white/65 hover:bg-white/[0.07] hover:text-white'}`}><Icon size={17} strokeWidth={1.8} />{label}</NavLink>)}</nav>
      </div>
      <div className="mt-auto p-5"><div className="rounded-lg border border-white/10 bg-white/[0.045] p-4"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/40">Signed in as</p><p className="mt-2 text-sm font-semibold">{roleTitle}</p><p className="mt-1 truncate text-xs text-white/50">{user.employeeId}</p></div><p className="mt-5 px-1 text-[10px] text-white/35">IPC SALES OPERATIONS · 1.0</p></div>
    </aside>

    <div className="min-h-screen lg:pl-[248px]">
      <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#e7ebe5] bg-white/95 px-5 backdrop-blur md:px-8">
        <div className="flex items-center gap-3"><button className="grid h-9 w-9 place-items-center rounded-md text-[#5b665d] hover:bg-[#f1f4ef] lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button><div className="hidden h-8 w-px bg-[#e8ece7] lg:block" /><div><p className="text-xs text-[#8b938b]">Sales Operations</p><p className="mt-0.5 text-sm font-semibold text-[#364138]">{roleTitle} workspace</p></div></div>
        <div className="relative"><button className="flex items-center gap-3 rounded-md p-1.5 pr-2 hover:bg-[#f4f6f3]" onClick={() => setProfileMenu((open) => !open)} aria-expanded={profileMenu}><Avatar name={user.fullName} size="sm" /><span className="hidden max-w-[150px] text-left sm:block"><span className="block truncate text-xs font-semibold text-[#38443a]">{user.fullName}</span><span className="mt-0.5 block text-[11px] text-[#8b938b]">{roleTitle}</span></span><ChevronDown size={15} className="text-[#8b938b]" /></button>
          {profileMenu && <div className="absolute right-0 top-[calc(100%+8px)] w-48 rounded-lg border border-[#e6ebe4] bg-white p-1.5 shadow-lg"><button onClick={() => { navigate('/app/profile'); setProfileMenu(false); }} className="flex w-full items-center gap-2.5 rounded px-3 py-2.5 text-left text-sm text-[#465147] hover:bg-[#f3f6f2]"><UserRound size={16} />My profile</button><button onClick={signOut} className="flex w-full items-center gap-2.5 rounded px-3 py-2.5 text-left text-sm text-[#a54c43] hover:bg-[#fff2ef]"><LogOut size={16} />Sign out</button></div>}
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] px-5 py-7 md:px-8 md:py-9"><Outlet /></main>
    </div>
  </div>;
}