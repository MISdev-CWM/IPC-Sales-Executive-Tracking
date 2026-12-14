import { useEffect, useState } from 'react';
import { CircleAlert, MapPin, Pencil, Plus, Store, Trash2, X } from 'lucide-react';
import { request } from '../../shared/api/client.js';
import { Button, EmptyState, Field, Modal } from '../../shared/components/UI.jsx';
import { useToast } from '../../shared/components/Toast.jsx';

const emptyShop = { name: '', latitude: '', longitude: '', address: '' };

function ShopFormModal({ shop, onClose, onSaved }) {
  const [form, setForm] = useState(shop ? {
    name: shop.name,
    latitude: shop.latitude === undefined ? '' : String(shop.latitude),
    longitude: shop.longitude === undefined ? '' : String(shop.longitude),
    address: shop.address,
  } : emptyShop);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = {
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
      };
      await request(shop ? `/shops/${shop._id}` : '/shops', shop ? 'PUT' : 'POST', body);
      onSaved();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return <Modal title={shop ? 'Edit shop' : 'Add a shop'} onClose={onClose}>
    <form className="grid gap-4" onSubmit={save}>
      {error && <div className="flex gap-2 rounded-md bg-[#fff3f0] p-3 text-sm text-[#a8493e]" role="alert"><CircleAlert size={17} className="mt-0.5 shrink-0" />{error}</div>}
      <Field label="Shop name" placeholder="Central Market Shop" value={form.name} onChange={set('name')} minLength={2} maxLength={120} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Latitude" type="number" placeholder="6.9271" value={form.latitude} onChange={set('latitude')} min="-90" max="90" step="any" required />
        <Field label="Longitude" type="number" placeholder="79.8612" value={form.longitude} onChange={set('longitude')} min="-180" max="180" step="any" required />
      </div>
      <label className="grid gap-1.5 text-sm font-semibold text-[#465147]">
        <span>Address</span>
        <textarea className="input-base min-h-24 resize-y font-normal" placeholder="Street address and additional details" value={form.address} onChange={set('address')} minLength={2} maxLength={300} required />
      </label>
      <div className="mt-2 flex justify-end gap-2"><Button variant="secondary" type="button" onClick={onClose}>Cancel</Button><Button disabled={busy}>{busy ? 'Saving…' : shop ? 'Save changes' : 'Create shop'}</Button></div>
    </form>
  </Modal>;
}

export default function ShopManagement() {
  const showToast = useToast();
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState(null);

  const refresh = async () => {
    setError('');
    try {
      const result = await request('/shops');
      setShops(result.shops);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  const saveShop = async () => {
    showToast(`Shop ${editor.shop ? 'updated' : 'created'} successfully.`);
    setEditor(null);
    await refresh();
  };

  const removeShop = async (shop) => {
    if (!window.confirm(`Delete ${shop.name}? This action cannot be undone.`)) return;
    setError('');
    try {
      await request(`/shops/${shop._id}`, 'DELETE');
      showToast(`${shop.name} was deleted.`);
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return <div className="animate-in">
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div><p className="text-xs font-bold uppercase tracking-[0.13em] text-[#548264]">Locations & stores</p><h1 className="display-font mt-2 text-[27px] font-bold tracking-[-0.035em] text-[#263329]">Shop management</h1><p className="mt-1.5 text-sm text-[#7b857c]">Manage shop details and geographic coordinates.</p></div>
      <Button onClick={() => setEditor({ shop: null })}><Plus size={16} />Add a shop</Button>
    </div>
    {error && <div className="mt-5 flex items-center justify-between rounded-md border border-[#f1d2cd] bg-[#fff4f1] px-4 py-2.5 text-sm text-[#a8493e]" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss error"><X size={15} /></button></div>}
    <section className="mt-7 overflow-hidden rounded-lg border border-[#e6ebe4] bg-white">
      {loading ? <div className="px-6 py-14 text-center text-sm text-[#858e85]">Loading shops…</div> : shops.length ? <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left"><thead><tr className="bg-[#fafbf9] text-[10px] font-bold uppercase tracking-[0.12em] text-[#899189]"><th className="px-5 py-3.5">Shop</th><th className="px-4 py-3.5">Coordinates (lat, long)</th><th className="px-4 py-3.5">Address</th><th className="px-4 py-3.5 text-right">Actions</th></tr></thead><tbody className="divide-y divide-[#eff1ed]">{shops.map((shop) => <tr key={shop._id} className="hover:bg-[#fcfdfb]"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#edf3ec] text-[#4c8058]"><Store size={17} /></span><span className="text-sm font-semibold text-[#364137]">{shop.name}</span></div></td><td className="px-4 py-4 text-sm text-[#657066]"><span className="inline-flex items-center gap-1.5"><MapPin size={14} className="shrink-0 text-[#8a928a]" />{shop.latitude ?? '—'}, {shop.longitude ?? '—'}</span></td><td className="max-w-[360px] whitespace-pre-wrap px-4 py-4 text-sm text-[#657066]">{shop.address}</td><td className="px-4 py-4"><div className="flex justify-end gap-1"><IconButton title={`Edit ${shop.name}`} onClick={() => setEditor({ shop })}><Pencil size={15} /></IconButton><IconButton title={`Delete ${shop.name}`} onClick={() => removeShop(shop)} danger><Trash2 size={15} /></IconButton></div></td></tr>)}</tbody></table></div> : <EmptyState icon={Store} title="No shops yet" detail="Add your first shop to keep its name, coordinates, and address in one place." action={<Button onClick={() => setEditor({ shop: null })}><Plus size={15} />Add a shop</Button>} />}
    </section>
    {editor && <ShopFormModal shop={editor.shop} onClose={() => setEditor(null)} onSaved={saveShop} />}
  </div>;
}

function IconButton({ children, title, onClick, danger = false }) {
  return <button className={`grid h-8 w-8 place-items-center rounded text-[#778078] transition-colors ${danger ? 'hover:bg-[#fff1ef] hover:text-[#b8493e]' : 'hover:bg-[#edf3ec] hover:text-[#397a50]'}`} title={title} aria-label={title} onClick={onClick}>{children}</button>;
}
