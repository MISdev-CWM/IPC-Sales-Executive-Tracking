import { useEffect } from 'react';
import { X } from 'lucide-react';

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'bg-[#2d754f] text-white hover:bg-[#245f40] shadow-sm',
    secondary: 'border border-[#dfe5dd] bg-white text-[#344238] hover:bg-[#f7f9f6]',
    danger: 'bg-[#fff1ef] text-[#b8493e] hover:bg-[#ffe6e2]',
    ghost: 'text-[#6f796f] hover:bg-[#f0f3ef] hover:text-[#26352a]',
  };
  return <button className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-3.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${styles[variant]} ${className}`} {...props}>{children}</button>;
}

export function Field({ label, hint, error, className = '', ...props }) {
  return <label className={`grid gap-1.5 text-sm font-semibold text-[#465147] ${className}`}>
    {label && <span>{label}</span>}
    <input className={`input-base font-normal ${error ? 'border-[#c94d41]' : ''}`} {...props} />
    {error && <span className="text-xs font-medium text-[#bd463b]">{error}</span>}
    {!error && hint && <span className="text-xs font-normal text-[#899188]">{hint}</span>}
  </label>;
}

export function SelectField({ label, children, className = '', ...props }) {
  return <label className={`grid gap-1.5 text-sm font-semibold text-[#465147] ${className}`}>
    {label && <span>{label}</span>}
    <select className="input-base cursor-pointer font-normal" {...props}>{children}</select>
  </label>;
}

export function Avatar({ name = 'User', size = 'md' }) {
  const dimensions = size === 'sm' ? 'h-8 w-8 text-[11px]' : size === 'lg' ? 'h-14 w-14 text-lg' : 'h-10 w-10 text-sm';
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  return <span className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#dceadd] font-bold text-[#2d6542] ${dimensions}`}>{initials || 'U'}</span>;
}

export function StatusBadge({ active }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${active ? 'bg-[#eaf5ec] text-[#35794a]' : 'bg-[#f1f2ef] text-[#7b8178]'}`}>
    <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-[#4b9b61]' : 'bg-[#9aa097]'}`} />{active ? 'Active' : 'Inactive'}
  </span>;
}

export function StatCard({ label, value, note, icon: Icon, tone = 'green' }) {
  const tones = {
    green: 'bg-[#e9f2e9] text-[#2f744b]',
    yellow: 'bg-[#f8f0d9] text-[#9c7920]',
    coral: 'bg-[#f8e9e3] text-[#ae5b43]',
    blue: 'bg-[#e5eef0] text-[#3e737a]',
  };
  return <section className="rounded-lg border border-[#e6ebe4] bg-white p-5 shadow-[0_2px_8px_rgba(27,48,31,0.025)]">
    <div className="flex items-start justify-between gap-3">
      <div><p className="text-sm font-medium text-[#778078]">{label}</p><p className="display-font mt-3 text-[28px] font-bold leading-none text-[#273329]">{value}</p></div>
      <span className={`grid h-10 w-10 place-items-center rounded-lg ${tones[tone]}`}><Icon size={19} strokeWidth={1.8} /></span>
    </div>
    {note && <p className="mt-4 text-xs text-[#8a928a]">{note}</p>}
  </section>;
}

export function Modal({ title, children, onClose, wide = false }) {
  useEffect(() => {
    const closeOnEscape = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);
  return <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#17241a]/45 p-4 backdrop-blur-[2px]" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className={`animate-in my-auto w-full rounded-xl bg-white shadow-2xl ${wide ? 'max-w-3xl' : 'max-w-lg'}`} role="dialog" aria-modal="true" aria-label={title}>
      <header className="flex items-center justify-between border-b border-[#edf0eb] px-6 py-5"><h2 className="display-font text-lg font-bold text-[#263329]">{title}</h2><button className="grid h-8 w-8 place-items-center rounded-md text-[#727b72] hover:bg-[#f0f3ef]" aria-label="Close dialog" onClick={onClose}><X size={18} /></button></header>
      <div className="p-6">{children}</div>
    </section>
  </div>;
}

export function EmptyState({ icon: Icon, title, detail, action }) {
  return <div className="grid justify-items-center px-6 py-14 text-center"><span className="grid h-12 w-12 place-items-center rounded-xl bg-[#edf3ec] text-[#4c8058]">{Icon && <Icon size={22} />}</span><h3 className="mt-4 font-semibold text-[#344137]">{title}</h3><p className="mt-1 max-w-sm text-sm leading-6 text-[#818a81]">{detail}</p>{action && <div className="mt-5">{action}</div>}</div>;
}