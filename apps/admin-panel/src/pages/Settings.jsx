import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { addZone, deleteZone, getEstablishment, listZones, saveEstablishment } from '../services/adminService';
import { DEFAULT_ESTABLISHMENT, formatBRL } from '../utils/formatters';

const Settings = () => {
  const [form, setForm] = useState(DEFAULT_ESTABLISHMENT);
  const [zones, setZones] = useState([]);
  const [newZone, setNewZone] = useState({ neighborhood: '', delivery_fee: 6, estimated_minutes: 30 });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const est = await getEstablishment();
    setForm(est);
    const z = await listZones(est.id);
    setZones(z);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const neighborhoods = zones.map((z) => z.neighborhood);
      await saveEstablishment({
        ...form,
        delivery_fee: Number(form.delivery_fee),
        free_delivery_threshold: Number(form.free_delivery_threshold),
        min_order_amount: Number(form.min_order_amount),
        service_area_radius_km: Number(form.service_area_radius_km),
        service_neighborhoods: neighborhoods.length ? neighborhoods : form.service_neighborhoods,
      });
      toast.success('Configurações do estabelecimento salvas!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddZone = async (e) => {
    e.preventDefault();
    if (!newZone.neighborhood.trim()) return;
    try {
      await addZone({
        establishment_id: form.id,
        neighborhood: newZone.neighborhood.trim(),
        city: form.city,
        state: form.state,
        delivery_fee: Number(newZone.delivery_fee),
        estimated_minutes: Number(newZone.estimated_minutes),
        is_active: true,
      });
      setNewZone({ neighborhood: '', delivery_fee: 6, estimated_minutes: 30 });
      toast.success('Bairro/zona de entrega adicionada!');
      setZones(await listZones(form.id));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <h2 className="fw-bold mb-1">Configurações do Estabelecimento</h2>
      <p className="text-muted small mb-4">
        Localização padrão inicial: <strong>Catolé do Rocha – Paraíba – Brasil</strong>. Personalize cidade, endereço, áreas de atendimento, taxas e Pix para qualquer operação.
      </p>

      <form onSubmit={handleSave} className="bx-admin-card p-4 mb-4 d-grid gap-3">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="fw-bold mb-0">Dados & Localização</h5>
          <div className="form-check form-switch">
            <input id="swOpen" className="form-check-input" type="checkbox" checked={Boolean(form.is_open)} onChange={(e) => setForm({ ...form, is_open: e.target.checked })} />
            <label htmlFor="swOpen" className="form-check-label fw-semibold small">{form.is_open ? 'Loja Aberta' : 'Loja Fechada'}</label>
          </div>
        </div>
        <div className="row g-3">
          <div className="col-md-6"><label className="small fw-semibold">Nome do Estabelecimento</label><input className="form-control" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="col-md-6"><label className="small fw-semibold">Slogan</label><input className="form-control" value={form.tagline || ''} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></div>
          <div className="col-md-5"><label className="small fw-semibold">Cidade</label><input className="form-control" value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
          <div className="col-md-3"><label className="small fw-semibold">Estado (UF)</label><input className="form-control text-uppercase" maxLength={2} value={form.state || ''} onChange={(e) => setForm({ ...form, state: e.target.value })} /></div>
          <div className="col-md-4"><label className="small fw-semibold">País</label><input className="form-control" value={form.country || ''} onChange={(e) => setForm({ ...form, country: e.target.value })} /></div>
          <div className="col-md-5"><label className="small fw-semibold">Endereço</label><input className="form-control" value={form.address_line || ''} onChange={(e) => setForm({ ...form, address_line: e.target.value })} /></div>
          <div className="col-md-4"><label className="small fw-semibold">Bairro</label><input className="form-control" value={form.neighborhood || ''} onChange={(e) => setForm({ ...form, neighborhood: e.target.value })} /></div>
          <div className="col-md-3"><label className="small fw-semibold">CEP</label><input className="form-control" value={form.postal_code || ''} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} /></div>
          <div className="col-md-4"><label className="small fw-semibold">Telefone</label><input className="form-control" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div className="col-md-4"><label className="small fw-semibold">WhatsApp (55 + DDD + num)</label><input className="form-control" value={form.whatsapp || ''} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} /></div>
          <div className="col-md-4"><label className="small fw-semibold">E-mail</label><input className="form-control" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        </div>

        <hr />
        <h5 className="fw-bold mb-0">Entrega & Pix</h5>
        <div className="row g-3">
          <div className="col-md-3"><label className="small fw-semibold">Taxa padrão (R$)</label><input type="number" step="0.01" className="form-control" value={form.delivery_fee} onChange={(e) => setForm({ ...form, delivery_fee: e.target.value })} /></div>
          <div className="col-md-3"><label className="small fw-semibold">Frete grátis a partir (R$)</label><input type="number" step="0.01" className="form-control" value={form.free_delivery_threshold} onChange={(e) => setForm({ ...form, free_delivery_threshold: e.target.value })} /></div>
          <div className="col-md-3"><label className="small fw-semibold">Pedido mínimo (R$)</label><input type="number" step="0.01" className="form-control" value={form.min_order_amount} onChange={(e) => setForm({ ...form, min_order_amount: e.target.value })} /></div>
          <div className="col-md-3"><label className="small fw-semibold">Raio atendido (km)</label><input type="number" step="0.5" className="form-control" value={form.service_area_radius_km} onChange={(e) => setForm({ ...form, service_area_radius_km: e.target.value })} /></div>
          <div className="col-md-5"><label className="small fw-semibold">Chave Pix</label><input className="form-control" value={form.pix_key || ''} onChange={(e) => setForm({ ...form, pix_key: e.target.value })} /></div>
          <div className="col-md-4"><label className="small fw-semibold">Nome Recebedor Pix</label><input className="form-control" value={form.pix_merchant_name || ''} onChange={(e) => setForm({ ...form, pix_merchant_name: e.target.value })} /></div>
          <div className="col-md-3"><label className="small fw-semibold">Cidade Recebedor Pix</label><input className="form-control" value={form.pix_merchant_city || ''} onChange={(e) => setForm({ ...form, pix_merchant_city: e.target.value })} /></div>
        </div>

        <button type="submit" disabled={saving} className="btn bx-btn-primary rounded-pill py-2 mt-2" style={{ maxWidth: 260 }}>
          {saving ? 'Salvando...' : 'Salvar configurações'}
        </button>
      </form>

      <div className="bx-admin-card p-4">
        <h5 className="fw-bold mb-3">Bairros / Áreas de Entrega ({form.city} – {form.state})</h5>
        <form onSubmit={handleAddZone} className="row g-2 align-items-end mb-3">
          <div className="col-md-5"><label className="small fw-semibold">Bairro / Localidade</label><input required className="form-control form-control-sm" value={newZone.neighborhood} onChange={(e) => setNewZone({ ...newZone, neighborhood: e.target.value })} placeholder="Ex.: Centro" /></div>
          <div className="col-md-3"><label className="small fw-semibold">Taxa (R$)</label><input type="number" step="0.01" className="form-control form-control-sm" value={newZone.delivery_fee} onChange={(e) => setNewZone({ ...newZone, delivery_fee: e.target.value })} /></div>
          <div className="col-md-2"><label className="small fw-semibold">Tempo (min)</label><input type="number" className="form-control form-control-sm" value={newZone.estimated_minutes} onChange={(e) => setNewZone({ ...newZone, estimated_minutes: e.target.value })} /></div>
          <div className="col-md-2"><button type="submit" className="btn btn-sm btn-dark w-100 rounded-pill">Adicionar</button></div>
        </form>
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead><tr><th>Bairro</th><th>Taxa</th><th>Prazo estimado</th><th></th></tr></thead>
            <tbody>
              {zones.map((z) => (
                <tr key={z.id}>
                  <td className="fw-semibold">{z.neighborhood}</td>
                  <td>{formatBRL(z.delivery_fee)}</td>
                  <td>{z.estimated_minutes} min</td>
                  <td className="text-end"><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => deleteZone(z.id).then(load)}><i className="bi bi-trash"></i></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Settings;
