import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getEstablishment, listFoods, listOrders, updateOrderStatus } from '../services/adminService';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { ORDER_STATUSES, buildWhatsAppOrderLink, formatBRL } from '../utils/formatters';

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  const [foods, setFoods] = useState([]);
  const [est, setEst] = useState(null);

  const loadAll = useCallback(async () => {
    const [o, f, e] = await Promise.all([listOrders(), listFoods(), getEstablishment()]);
    setOrders(o);
    setFoods(f);
    setEst(e);
  }, []);

  useEffect(() => {
    loadAll();
    if (!isSupabaseConfigured) return undefined;
    const ch = supabase
      .channel('admin-live-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, loadAll)
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, [loadAll]);

  const activeOrders = orders.filter((o) => !['Entregue', 'Cancelado'].includes(o.status));
  const revenue = orders.filter((o) => o.status !== 'Cancelado').reduce((sum, o) => sum + Number(o.amount || 0), 0);

  const handleStatusChange = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status);
      toast.success(`Status alterado para "${status}".`);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h2 className="fw-bold mb-0">Dashboard Operacional</h2>
          <small className="text-muted">
            {est ? `${est.name} • ${est.city} – ${est.state} – ${est.country}` : 'Carregando...'}
          </small>
        </div>
        <button type="button" onClick={loadAll} className="btn btn-outline-dark btn-sm rounded-pill">
          <i className="bi bi-arrow-clockwise me-1"></i> Atualizar
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="bx-admin-card p-3">
            <div className="text-muted small">Pedidos Ativos</div>
            <div className="fs-3 fw-bold text-warning">{activeOrders.length}</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="bx-admin-card p-3">
            <div className="text-muted small">Total de Pedidos</div>
            <div className="fs-3 fw-bold">{orders.length}</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="bx-admin-card p-3">
            <div className="text-muted small">Faturamento (ativos/entregues)</div>
            <div className="fs-3 fw-bold text-success">{formatBRL(revenue)}</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="bx-admin-card p-3">
            <div className="text-muted small">Itens no Cardápio</div>
            <div className="fs-3 fw-bold">{foods.length}</div>
          </div>
        </div>
      </div>

      <div className="bx-admin-card p-3 p-md-4">
        <h5 className="fw-bold mb-3">Fila de Pedidos em Andamento</h5>
        {activeOrders.length === 0 ? (
          <p className="text-muted mb-0">Nenhum pedido aguardando operação no momento.</p>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Cliente / Bairro</th>
                  <th>Itens</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>WhatsApp</th>
                </tr>
              </thead>
              <tbody>
                {activeOrders.map((o) => {
                  const wa = buildWhatsAppOrderLink(o.phone, o.customer_name, o.order_code, o.status);
                  return (
                    <tr key={o.id}>
                      <td className="fw-bold small">{o.order_code || o.id.slice(0, 8)}</td>
                      <td className="small">
                        <div className="fw-semibold">{o.customer_name}</div>
                        <div className="text-muted">{o.neighborhood} • {o.city}/{o.state}</div>
                      </td>
                      <td className="small">{(o.items || []).map((it) => `${it.quantity}x ${it.name}`).join(', ')}</td>
                      <td className="fw-bold">{formatBRL(o.amount)}</td>
                      <td style={{ minWidth: 185 }}>
                        <select
                          className="form-select form-select-sm"
                          value={o.status}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        >
                          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td>
                        {wa && (
                          <a href={wa} target="_blank" rel="noreferrer" className="btn btn-sm btn-success rounded-pill">
                            <i className="bi bi-whatsapp"></i>
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
