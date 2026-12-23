import { useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { sendSupportMessage } from '../../services/supportService';

const Contact = () => {
  const { user } = useAuth();
  const { establishment } = useStore();
  const [form, setForm] = useState({
    name: user?.user_metadata?.name || '',
    email: user?.email || '',
    phone: '',
    subject: 'Dúvida sobre pedido',
    message: '',
  });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await sendSupportMessage({
        establishment_id: establishment.id,
        user_id: user?.id || null,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject,
        message: form.message.trim(),
      });
      toast.success('Mensagem enviada! Responderemos em breve.');
      setForm({ ...form, message: '' });
    } catch (err) {
      toast.error(err.message || 'Erro ao enviar mensagem.');
    } finally {
      setSending(false);
    }
  };

  const waClean = String(establishment.whatsapp || '').replace(/\D/g, '');

  return (
    <main className="container py-5">
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="bx-card p-4 h-100">
            <h2 className="fw-bold mb-2">Fale com o {establishment.name}</h2>
            <p className="text-muted small mb-4">Dúvidas sobre entrega, cardápio, encomendas ou parcerias? Chame nossa equipe.</p>
            <div className="d-grid gap-3 small">
              <div><i className="bi bi-geo-alt-fill text-danger me-2"></i>{establishment.address_line} — {establishment.neighborhood}, {establishment.city}/{establishment.state}</div>
              <div><i className="bi bi-telephone-fill text-success me-2"></i>{establishment.phone}</div>
              <div><i className="bi bi-envelope-fill text-warning me-2"></i>{establishment.email}</div>
              {waClean && (
                <a href={`https://wa.me/${waClean}`} target="_blank" rel="noreferrer" className="btn btn-success rounded-pill mt-2">
                  <i className="bi bi-whatsapp me-2"></i>Abrir WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="col-lg-7">
          <form onSubmit={handleSubmit} className="bx-card p-4 d-grid gap-3">
            <h4 className="fw-bold mb-0">Enviar mensagem</h4>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Nome *</label>
                <input required className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">E-mail *</label>
                <input required type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Telefone / WhatsApp</label>
                <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Assunto</label>
                <input className="form-control" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Mensagem *</label>
                <textarea required rows={4} className="form-control" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>
            </div>
            <button type="submit" disabled={sending} className="btn bx-btn-primary py-2">
              {sending ? 'Enviando...' : 'Enviar mensagem'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};

export default Contact;
