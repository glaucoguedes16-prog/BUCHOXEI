import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import FoodItem from './FoodItem';

const FoodDisplay = ({ category = 'All', searchText = '' }) => {
  const { foodList, loadingMenu } = useStore();
  const [onlyVeg, setOnlyVeg] = useState(false);
  const [sortBy, setSortBy] = useState('featured');

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = foodList.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (onlyVeg && !item.isVeg) return false;
      if (q && !(`${item.name} ${item.description} ${item.category}`.toLowerCase().includes(q))) return false;
      return true;
    });
    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [foodList, category, searchText, onlyVeg, sortBy]);

  return (
    <section className="container my-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
        <h3 className="fw-bold mb-0">
          {category === 'All' ? 'Destaques do Cardápio' : category}
          <span className="badge text-bg-light border ms-2 fs-6 fw-normal">{filtered.length} itens</span>
        </h3>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <div className="form-check form-switch me-2">
            <input
              id="onlyVegSwitch"
              className="form-check-input"
              type="checkbox"
              checked={onlyVeg}
              onChange={(e) => setOnlyVeg(e.target.checked)}
            />
            <label className="form-check-label small fw-semibold" htmlFor="onlyVegSwitch">
              Somente vegetarianos
            </label>
          </div>
          <select
            className="form-select form-select-sm w-auto rounded-pill"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Ordenar cardápio"
          >
            <option value="featured">Mais pedidos</option>
            <option value="price_asc">Menor preço</option>
            <option value="price_desc">Maior preço</option>
            <option value="rating">Melhor avaliados</option>
          </select>
        </div>
      </div>

      {loadingMenu ? (
        <div className="text-center py-5">
          <div className="spinner-border text-warning" role="status"></div>
          <p className="text-muted mt-2">Carregando cardápio...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bx-card p-5 text-center">
          <i className="bi bi-search display-5 text-muted"></i>
          <h5 className="mt-3 fw-bold">Nenhum prato encontrado</h5>
          <p className="text-muted mb-0">Tente limpar os filtros ou buscar por outro termo.</p>
        </div>
      ) : (
        <div className="row g-4">
          {filtered.map((food) => (
            <FoodItem key={food.id} food={food} />
          ))}
        </div>
      )}
    </section>
  );
};

export default FoodDisplay;
