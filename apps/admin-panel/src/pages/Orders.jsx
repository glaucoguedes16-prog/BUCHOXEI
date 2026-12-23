import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { listOrders, updateOrderStatus } from '../services/adminService';
import { ORDER_STATUSES, buildWhatsAppOrderLink, exportOrdersCsv, formatBRL } from '../utils/formatters';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');

  const load = () => listOrders().then(setOrders).catch((e) => toast.error(e.message));
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'Todos' && o.status !== statusFilter) return false;
      if (q && !(`${o.order_code || ''} ${o.customer_name || ''} ${o.neighborhood || ''}`.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [orders, search, statusFilter]);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h2 className="fw-bold mb-0">Histórico de Pedidos</h2>
        <button type="button" onClick={() => exportOrdersCsv(filtered)} className="btn btn-outline-success btn-sm rounded-pill">
          <i className="bi bi-download me-1"></i> Exportar CSV
        </button>
      </div>

      <div className="bx-admin-card p-3 mb-3 row g-2 align-items-center mx-0">
        <div className="col-md-6">
          <input className="form-control form-control-sm" placeholder="Buscar por código, cliente ou bairro..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="col-md-4">
          <select className="form-select form-select-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="Todos">Todos os status</option>
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="col-md-2 text-md-end small text-muted">{filtered.length} registro(s)</div>
      </div>

      <div className="bx-admin-card p-3 table-responsive">
        <table className="table align-middle mb-0">
          <thead>
            <tr><th>Código</th><th>Data</th><th>Cliente</th><th>Total</th><th>Status</th><th>Ação</th></tr>
          </thead>
          <tbody>
            {filtered.map((o) => {
              const wa = buildWhatsAppOrderLink(o.phone, o.customer_name, o.order_code, o.status);
              return (
                <tr key={o.id}>
                  <td className="fw-bold small">{o.order_code || o.id.slice(0, 8)}</td>
                  <td className="small">{new Date(o.created_at).toLocaleString('pt-BR')}</td>
                  <td className="small">{o.customer_name}<div className="text-muted">{o.neighborhood} - {o.city}/{o.state}</div></td>
                  <td className="fw-bold">{formatBRL(o.amount)}</td>
                  <td>
                    <select className="form-select form-select-sm" value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value).then(() => { toast.success('Atualizado!'); load(); })}>
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>{wa && <a href={wa} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-success"><i className="bi bi-whatsapp"></i></a>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Orders;
