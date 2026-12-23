import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { categories } from '../../assets/assets';
import FoodDisplay from '../../components/FoodDisplay';

const ExploreFood = () => {
  const [searchParams] = useSearchParams();
  const [category, setCategory] = useState('All');
  const [searchText, setSearchText] = useState(searchParams.get('q') || '');

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearchText(q);
  }, [searchParams]);

  return (
    <main className="py-4">
      <div className="container mb-3">
        <div className="bx-card p-3 p-md-4">
          <div className="row g-3 align-items-center">
            <div className="col-md-5">
              <h2 className="fw-bold mb-0">Cardápio Completo</h2>
              <p className="text-muted small mb-0">Busque por nome, ingrediente ou filtre por categoria</p>
            </div>
            <div className="col-md-4">
              <select
                className="form-select rounded-pill"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="All">Todas as categorias</option>
                {categories.map((c) => (
                  <option key={c.category} value={c.category}>{c.category}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <input
                type="search"
                className="form-control rounded-pill"
                placeholder="Buscar prato..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <FoodDisplay category={category} searchText={searchText} />
    </main>
  );
};

export default ExploreFood;
