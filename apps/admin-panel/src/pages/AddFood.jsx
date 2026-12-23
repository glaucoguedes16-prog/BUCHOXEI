import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { createFood, getEstablishment, uploadFoodImage } from '../services/adminService';
import { CATEGORIES } from '../utils/formatters';
import { assets } from '../assets/assets';

const AddFood = () => {
  const [estId, setEstId] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: CATEGORIES[0],
    price: '',
    promo_price: '',
    is_veg: false,
    is_featured: false,
    prep_time_minutes: 20,
  });

  useEffect(() => {
    getEstablishment().then((e) => setEstId(e.id));
  }, []);

  const handleFile = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const image_url = file ? await uploadFoodImage(file) : '';
      await createFood({
        establishment_id: estId,
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        price: Number(form.price),
        promo_price: form.promo_price ? Number(form.promo_price) : null,
        image_url,
        is_veg: form.is_veg,
        is_featured: form.is_featured,
        is_available: true,
        prep_time_minutes: Number(form.prep_time_minutes || 20),
      });
      toast.success('Item cadastrado no cardápio!');
      setForm({ name: '', description: '', category: CATEGORIES[0], price: '', promo_price: '', is_veg: false, is_featured: false, prep_time_minutes: 20 });
      setFile(null);
      setPreview('');
    } catch (err) {
      toast.error(err.message || 'Erro ao cadastrar item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 740 }}>
      <h2 className="fw-bold mb-4">Adicionar Item ao Cardápio</h2>
      <form onSubmit={handleSubmit} className="bx-admin-card p-4 d-grid gap-3">
        <div>
          <label className="form-label small fw-semibold d-block">Imagem do produto</label>
          <label htmlFor="foodImgInput" style={{ cursor: 'pointer' }}>
            <img src={preview || assets.upload} alt="Prévia" width="120" height="120" className="rounded-3 object-fit-cover border" />
          </label>
          <input id="foodImgInput" type="file" accept="image/*" hidden onChange={handleFile} />
        </div>
        <div className="row g-3">
          <div className="col-md-8">
            <label className="form-label small fw-semibold">Nome do prato *</label>
            <input required className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Categoria</label>
            <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Descrição</label>
            <textarea rows={3} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Preço (R$) *</label>
            <input type="number" step="0.01" required className="form-control" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Preço Promo (opcional)</label>
            <input type="number" step="0.01" className="form-control" value={form.promo_price} onChange={(e) => setForm({ ...form, promo_price: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Tempo preparo (min)</label>
            <input type="number" className="form-control" value={form.prep_time_minutes} onChange={(e) => setForm({ ...form, prep_time_minutes: e.target.value })} />
          </div>
        </div>
        <div className="d-flex gap-4">
          <div className="form-check">
            <input id="chkVeg" type="checkbox" className="form-check-input" checked={form.is_veg} onChange={(e) => setForm({ ...form, is_veg: e.target.checked })} />
            <label htmlFor="chkVeg" className="form-check-label small">Vegetariano</label>
          </div>
          <div className="form-check">
            <input id="chkFeat" type="checkbox" className="form-check-input" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
            <label htmlFor="chkFeat" className="form-check-label small">Destacar na vitrine</label>
          </div>
        </div>
        <button type="submit" disabled={saving} className="btn bx-btn-primary rounded-pill py-2">
          {saving ? 'Salvando...' : 'Salvar item'}
        </button>
      </form>
    </div>
  );
};

export default AddFood;
