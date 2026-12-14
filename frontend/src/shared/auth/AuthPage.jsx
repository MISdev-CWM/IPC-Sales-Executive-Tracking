import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CircleAlert, Leaf, ShieldCheck } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Field, Button } from '../components/UI.jsx';
import { useToast } from '../components/Toast.jsx';
import { useAuth } from './AuthContext.jsx';
import { request } from '../api/client.js';

const initialForm = { fullName: '', employeeId: '', email: '', mobileNumber: '', password: '', proof: '' };

export default function AuthPage({ mode }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const showToast = useToast();
  const [form, setForm] = useState({ ...initialForm, identifier: '', token: params.get('token') || '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError(''); setSuccess(''); setBusy(true);
    try {
      if (mode === 'login') {
        const user = await login(form.identifier.trim(), form.password);
        showToast('Signed in successfully.');
        navigate(user.role === 'sales_executive' ? '/app/profile' : '/app', { replace: true });
      } else if (mode === 'forgot') {
        await request('/auth/forgot-password', 'POST', { email: form.email });
        setSuccess('If an account exists for that email, a one-time reset code is on its way.');
      } else if (mode === 'reset') {
        if (form.password !== form.confirmPassword) throw new Error('Passwords do not match.');
        await request('/auth/reset-password', 'POST', { token: form.token, password: form.password });
        showToast('Password updated successfully.');
      } else {
        if (form.password.length < 10) throw new Error('Use a password with at least 10 characters.');
        await request('/auth/initial-superadmin', 'POST', {
          fullName: form.fullName, employeeId: form.employeeId, email: form.email,
          mobileNumber: form.mobileNumber, password: form.password,
        }, { headers: { 'x-initialization-proof': form.proof } });
        showToast('Super Admin account created successfully.');
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally { setBusy(false); }
  };

  const heading = mode === 'login' ? 'Welcome back' : mode === 'forgot' ? 'Reset your password' : mode === 'reset' ? 'Choose a new password' : 'Create your workspace owner';
  const subheading = mode === 'login' ? 'Sign in to your IPC Sales workspace.' : mode === 'forgot' ? 'We’ll send a one-time code to your account email.' : mode === 'reset' ? 'Enter the 10-digit code from your reset email.' : 'Set up the first Super Admin account for this installation.';

  return <main className="grid min-h-screen bg-white lg:grid-cols-[minmax(380px,0.9fr)_1.1fr]">
    {/* <section className="relative hidden overflow-hidden bg-[#193d2d] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
      <div className="absolute -right-36 -top-32 h-[440px] w-[440px] rounded-full border border-white/[0.08]" /><div className="absolute -right-20 -top-16 h-[310px] w-[310px] rounded-full border border-white/[0.08]" />
      <Link to="/login" className="relative z-10 inline-flex w-fit items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-[#c4db74] text-[#244b31]"><Leaf size={21} /></span><span className="display-font text-base font-extrabold">IPC <span className="font-medium text-white/55">SALES</span></span></Link>
      <div className="relative z-10 max-w-md pb-10"><span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/75"><ShieldCheck size={14} className="text-[#c4db74]" />Sales operations platform</span><h1 className="display-font text-[38px] font-bold leading-[1.14] tracking-[-0.03em]">Clear view.<br />Confident teams.</h1><p className="mt-5 max-w-sm text-sm leading-6 text-white/60">A focused workspace for the people who keep your sales operation moving.</p>
        <div className="mt-12 grid grid-cols-3 gap-3 border-t border-white/15 pt-5">{[['01', 'People'], ['02', 'Access'], ['03', 'Momentum']].map(([number, label]) => <div key={number}><p className="text-[10px] font-bold tracking-[0.14em] text-[#c4db74]">{number}</p><p className="mt-1.5 text-xs text-white/60">{label}</p></div>)}</div>
      </div><p className="relative z-10 text-[11px] text-white/35">IPC Sales Operations · Secure access</p>
    </section> */}

    <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
      <div className="w-full max-w-[430px] animate-in">
        <Link to="/login" className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-[#5d6c5e] lg:hidden"><Leaf size={17} className="text-[#36784e]" />IPC Sales</Link>
        <div className="mb-8"><p className="text-xs font-bold uppercase tracking-[0.15em] text-[#548264]">{mode === 'login' ? 'Your workspace' : mode === 'setup' ? 'First-time setup' : 'Account access'}</p><h2 className="display-font mt-3 text-[30px] font-bold tracking-[-0.035em] text-[#253127]">{heading}</h2><p className="mt-2 text-sm leading-6 text-[#7a847b]">{subheading}</p></div>
        {error && <div className="mb-5 flex items-start gap-2.5 rounded-md border border-[#f2d5d0] bg-[#fff5f2] px-3.5 py-3 text-sm text-[#a7473d]"><CircleAlert size={17} className="mt-0.5 shrink-0" />{error}</div>}
        {success && <div className="mb-5 flex items-start gap-2.5 rounded-md border border-[#cfe6d2] bg-[#f0f8f0] px-3.5 py-3 text-sm text-[#367449]"><Check size={17} className="mt-0.5 shrink-0" />{success}</div>}
        <form className="grid gap-4" onSubmit={submit}>
          {mode === 'login' && <><Field label="Employee ID or email" autoComplete="username" placeholder="e.g. SE-1042 or name@company.com" value={form.identifier} onChange={set('identifier')} required /><Field label="Password" type="password" autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={set('password')} required /><div className="-mt-1 flex justify-end"><Link className="text-xs font-semibold text-[#397a50] hover:underline" to="/forgot-password">Forgot password?</Link></div></>}
          {mode === 'forgot' && <Field label="Account email" type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={set('email')} required />}
          {mode === 'reset' && <><Field label="10-digit reset code" inputMode="numeric" maxLength={10} placeholder="0000000000" value={form.token} onChange={set('token')} required /><Field label="New password" type="password" autoComplete="new-password" placeholder="At least 10 characters" value={form.password} onChange={set('password')} minLength={10} required /><Field label="Confirm new password" type="password" autoComplete="new-password" placeholder="Re-enter your password" value={form.confirmPassword} onChange={set('confirmPassword')} minLength={10} required /></>}
          {mode === 'setup' && <><Field label="Full name" autoComplete="name" placeholder="Workspace owner" value={form.fullName} onChange={set('fullName')} minLength={2} maxLength={100} required /><div className="grid gap-4 sm:grid-cols-2"><Field label="Employee ID" placeholder="OWNER-001" value={form.employeeId} onChange={set('employeeId')} minLength={2} maxLength={30} required /><Field label="Mobile number" type="tel" placeholder="+15551234567" value={form.mobileNumber} onChange={set('mobileNumber')} required /></div><Field label="Email" type="email" autoComplete="email" placeholder="owner@company.com" value={form.email} onChange={set('email')} required /><Field label="Password" type="password" autoComplete="new-password" placeholder="At least 10 characters" value={form.password} onChange={set('password')} minLength={10} required /><Field label="Initialization proof" type="password" hint="Enter the secret or derived proof configured for your backend." value={form.proof} onChange={set('proof')} required /></>}
          <Button type="submit" disabled={busy} className="mt-2 w-full">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : mode === 'setup' ? 'Create Super Admin' : mode === 'forgot' ? 'Send reset code' : 'Update password'}{!busy && <ArrowRight size={16} />}</Button>
        </form>
        {/* <div className="mt-7 border-t border-[#edf0eb] pt-5 text-center text-sm text-[#828b82]">
          {mode === 'login' ? <><span>First time setting up?</span> <Link to="/setup" className="font-semibold text-[#397a50] hover:underline">Create Super Admin</Link></> : mode === 'forgot' ? <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-[#397a50]"><ArrowLeft size={14} />Back to sign in</Link> : mode === 'reset' ? <Link to="/login" className="font-semibold text-[#397a50] hover:underline">Back to sign in</Link> : <Link to="/login" className="font-semibold text-[#397a50] hover:underline">Back to sign in</Link>}
        </div> */}
      </div>
    </section>
  </main>;
}