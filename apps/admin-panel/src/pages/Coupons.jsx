import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { createCoupon, getEstablishment, listCoupons, removeCoupon, toggleCoupon } from '../services/adminService';
import { formatBRL } from '../utils/formatters';

const Coupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [estId, setEstId] = useState(null);
  const [form, setForm] = useState({ code: '', description: '', discount_type: 'percent', discount_value: 10, min_order_amount: 30, max_discount_amount: '' });

  const load = () => listCoupons().then(setCoupons);
  useEffect(() => {
    getEstablishment().then((e) => setEstId(e.id));
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await createCoupon({
        establishment_id: estId,
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        discount_type: form.discount_type,
        discount_value: Number(form.discount_value || 0),
        min_order_amount: Number(form.min_order_amount || 0),
        max_discount_amount: form.max_discount_amount ? Number(form.max_discount_amount) : null,
        is_active: true,
      });
      toast.success('Cupom criado!');
      setForm({ code: '', description: '', discount_type: 'percent', discount_value: 10, min_order_amount: 30, max_discount_amount: '' });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <h2 className="fw-bold mb-4">Cupons Promocionais</h2>
      <form onSubmit={handleAdd} className="bx-admin-card p-4 mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-md-2"><label className="small fw-semibold">Código *</label><input required className="form-control text-uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="PROMO10" /></div>
          <div className="col-md-3"><label className="small fw-semibold">Descrição</label><input className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="col-md-2">
            <label className="small fw-semibold">Tipo</label>
            <select className="form-select" value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value })}>
              <option value="percent">% Percentual</option>
              <option value="fixed">R$ Fixo</option>
              <option value="free_delivery">Frete grátis</option>
            </select>
          </div>
          <div className="col-md-1"><label className="small fw-semibold">Valor</label><input type="number" step="0.01" className="form-control" value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} /></div>
          <div className="col-md-2"><label className="small fw-semibold">Mín. (R$)</label><input type="number" step="0.01" className="form-control" value={form.min_order_amount} onChange={(e) => setForm({ ...form, min_order_amount: e.target.value })} /></div>
          <div className="col-md-2"><button type="submit" className="btn bx-btn-primary w-100 rounded-pill">Criar</button></div>
        </div>
      </form>

      <div className="bx-admin-card p-3 table-responsive">
        <table className="table align-middle mb-0">
          <thead><tr><th>Código</th><th>Regra</th><th>Mínimo</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="fw-bold">{c.code}</td>
                <td className="small">{c.discount_type === 'free_delivery' ? 'Frete grátis' : c.discount_type === 'percent' ? `${c.discount_value}% OFF` : `${formatBRL(c.discount_value)} OFF`} — {c.description}</td>
                <td className="small">{formatBRL(c.min_order_amount)}</td>
                <td>
                  <button type="button" onClick={() => toggleCoupon(c.id, !c.is_active).then(load)} className={`btn btn-sm rounded-pill ${c.is_active ? 'btn-success' : 'btn-secondary'}`}>
                    {c.is_active ? 'Ativo' : 'Inativo'}
                  </button>
                </td>
                <td><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeCoupon(c.id).then(load)}><i className="bi bi-trash"></i></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Coupons;
