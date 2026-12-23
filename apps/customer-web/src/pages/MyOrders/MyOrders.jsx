import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchUserOrders } from '../../services/orderService';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { formatBRL } from '../../utils/cartUtils';
import { ORDER_STATUS_STEPS, PAYMENT_METHOD_LABELS } from '../../utils/constants';

const MyOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    try {
      const data = await fetchUserOrders(user.id);
      setOrders(data);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadOrders();
    if (!isSupabaseConfigured || !user) return undefined;

    const channel = supabase
      .channel(`user-orders-${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders', filter: `user_id=eq.${user.id}` }, loadOrders)
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [user, loadOrders]);

  if (!user) {
    return (
      <main className="container py-5 text-center">
        <h4>Entre na sua conta para ver seus pedidos.</h4>
        <Link to="/login" className="btn bx-btn-primary mt-3 px-4">Entrar</Link>
      </main>
    );
  }

  return (
    <main className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Meus Pedidos</h2>
        <button type="button" className="btn btn-outline-secondary rounded-pill btn-sm" onClick={loadOrders}>
          <i className="bi bi-arrow-clockwise me-1"></i> Atualizar
        </button>
      </div>

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-warning" /></div>
      ) : orders.length === 0 ? (
        <div className="bx-card p-5 text-center">
          <i className="bi bi-receipt display-4 text-muted"></i>
          <h5 className="mt-3 fw-bold">Nenhum pedido ainda</h5>
          <Link to="/explore" className="btn bx-btn-primary mt-2 px-4">Fazer primeiro pedido</Link>
        </div>
      ) : (
        <div className="d-grid gap-3">
          {orders.map((order) => {
            const currentIdx = ORDER_STATUS_STEPS.indexOf(order.status);
            return (
              <div key={order.id} className="bx-card p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                  <div>
                    <span className="fw-bold me-2">Pedido {order.order_code || order.id.slice(0, 8)}</span>
                    <small className="text-muted">
                      {new Date(order.created_at).toLocaleString('pt-BR')}
                    </small>
                  </div>
                  <div className="d-flex gap-2">
                    <span className={`badge rounded-pill ${order.status === 'Cancelado' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                      {order.status}
                    </span>
                    <span className="badge text-bg-light border">
                      {PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method}
                    </span>
                  </div>
                </div>

                {order.status !== 'Cancelado' && (
                  <div className="progress mb-3" style={{ height: 8 }}>
                    <div
                      className="progress-bar bg-success"
                      style={{ width: `${Math.max(15, ((currentIdx + 1) / ORDER_STATUS_STEPS.length) * 100)}%` }}
                    />
                  </div>
                )}

                <div className="small text-muted mb-2">
                  {(order.items || []).map((it) => `${it.quantity}x ${it.name}`).join(' • ')}
                </div>
                <div className="d-flex flex-wrap justify-content-between align-items-center small">
                  <span>
                    <i className="bi bi-geo-alt me-1 text-danger"></i>
                    {order.delivery_address}, {order.neighborhood} — {order.city}/{order.state}
                  </span>
                  <span className="fs-6 fw-bold" style={{ color: '#c2410c' }}>{formatBRL(order.amount)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default MyOrders;
