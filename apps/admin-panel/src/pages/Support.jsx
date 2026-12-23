import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { listSupportMessages, replySupportMessage } from '../services/adminService';

const Support = () => {
  const [messages, setMessages] = useState([]);
  const [drafts, setDrafts] = useState({});

  const load = () => listSupportMessages().then(setMessages);
  useEffect(() => { load(); }, []);

  const handleReply = async (id) => {
    const text = (drafts[id] || '').trim();
    if (!text) return;
    await replySupportMessage(id, text);
    toast.success('Resposta salva!');
    load();
  };

  return (
    <div>
      <h2 className="fw-bold mb-4">Atendimento & Suporte</h2>
      {messages.length === 0 ? (
        <div className="bx-admin-card p-5 text-center text-muted">Nenhuma mensagem de suporte recebida ainda.</div>
      ) : (
        <div className="d-grid gap-3">
          {messages.map((m) => (
            <div key={m.id} className="bx-admin-card p-4">
              <div className="d-flex justify-content-between mb-2">
                <div>
                  <strong>{m.name}</strong> <span className="text-muted small">({m.email})</span>
                </div>
                <span className={`badge rounded-pill ${m.reply ? 'bg-success' : 'bg-warning text-dark'}`}>{m.status}</span>
              </div>
              <p className="mb-3">{m.message}</p>
              {m.reply ? (
                <div className="bg-light p-2 rounded small border-start border-4 border-success"><strong>Resposta enviada:</strong> {m.reply}</div>
              ) : (
                <div className="input-group">
                  <input className="form-control form-control-sm" placeholder="Escreva sua resposta..." value={drafts[m.id] || ''} onChange={(e) => setDrafts({ ...drafts, [m.id]: e.target.value })} />
                  <button type="button" className="btn btn-sm bx-btn-primary" onClick={() => handleReply(m.id)}>Responder</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Support;
