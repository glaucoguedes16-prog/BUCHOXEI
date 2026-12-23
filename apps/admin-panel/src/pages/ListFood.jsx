import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { listFoods, removeFood, updateFood } from '../services/adminService';
import { formatBRL } from '../utils/formatters';

const ListFood = () => {
  const [foods, setFoods] = useState([]);
  const [editing, setEditing] = useState(null);

  const load = () => listFoods().then(setFoods).catch((e) => toast.error(e.message));
  useEffect(() => { load(); }, []);

  const handleToggle = async (food) => {
    await updateFood(food.id, { is_available: !food.is_available });
    toast.success('Disponibilidade atualizada!');
    load();
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    await updateFood(editing.id, {
      name: editing.name,
      price: Number(editing.price),
      promo_price: editing.promo_price ? Number(editing.promo_price) : null,
      description: editing.description,
    });
    toast.success('Item atualizado!');
    setEditing(null);
    load();
  };

  return (
    <div>
      <h2 className="fw-bold mb-4">Gerenciar Cardápio ({foods.length} itens)</h2>

      {editing && (
        <form onSubmit={handleSaveEdit} className="bx-admin-card p-3 mb-4 border border-warning">
          <div className="row g-2 align-items-end">
            <div className="col-md-4"><label className="small fw-semibold">Nome</label><input className="form-control form-control-sm" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
            <div className="col-md-2"><label className="small fw-semibold">Preço</label><input type="number" step="0.01" className="form-control form-control-sm" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} /></div>
            <div className="col-md-2"><label className="small fw-semibold">Promo</label><input type="number" step="0.01" className="form-control form-control-sm" value={editing.promo_price || ''} onChange={(e) => setEditing({ ...editing, promo_price: e.target.value })} /></div>
            <div className="col-md-4 d-flex gap-2">
              <button type="submit" className="btn btn-sm btn-success">Salvar</button>
              <button type="button" onClick={() => setEditing(null)} className="btn btn-sm btn-outline-secondary">Cancelar</button>
            </div>
          </div>
        </form>
      )}

      <div className="bx-admin-card p-3 table-responsive">
        <table className="table align-middle mb-0">
          <thead><tr><th>Nome</th><th>Categoria</th><th>Preço</th><th>Disponível</th><th>Ações</th></tr></thead>
          <tbody>
            {foods.map((f) => (
              <tr key={f.id}>
                <td className="fw-semibold">{f.name}</td>
                <td className="small">{f.category}</td>
                <td className="small">
                  {formatBRL(f.price)}
                  {f.promo_price ? <span className="badge bg-danger ms-1">{formatBRL(f.promo_price)}</span> : null}
                </td>
                <td>
                  <button type="button" onClick={() => handleToggle(f)} className={`btn btn-sm rounded-pill ${f.is_available !== false ? 'btn-success' : 'btn-secondary'}`}>
                    {f.is_available !== false ? 'Ativo' : 'Pausado'}
                  </button>
                </td>
                <td className="d-flex gap-2">
                  <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setEditing({ ...f })}><i className="bi bi-pencil"></i></button>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeFood(f.id).then(() => { toast.info('Removido'); load(); })}><i className="bi bi-trash"></i></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ListFood;
