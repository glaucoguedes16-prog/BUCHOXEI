import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { fetchFoodDetails } from '../../services/foodService';
import { useStore } from '../../context/StoreContext';
import { formatBRL, getEffectiveUnitPrice } from '../../utils/cartUtils';

const FoodDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { increaseQty } = useStore();
  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchFoodDetails(id)
      .then((res) => setFood(res))
      .catch(() => setFood(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning" role="status"></div>
      </div>
    );
  }

  if (!food) {
    return (
      <div className="container py-5 text-center">
        <h3>Item não encontrado</h3>
        <Link to="/explore" className="btn bx-btn-primary mt-3 px-4">Voltar ao cardápio</Link>
      </div>
    );
  }

  const effective = getEffectiveUnitPrice(food);
  const handleAdd = () => {
    increaseQty(food.id);
    toast.success(`${food.name} adicionado ao carrinho!`);
    navigate('/cart');
  };

  return (
    <main className="container py-5">
      <Link to="/explore" className="btn btn-sm btn-outline-secondary rounded-pill mb-3">
        <i className="bi bi-arrow-left me-1"></i> Voltar ao cardápio
      </Link>
      <div className="bx-card overflow-hidden">
        <div className="row g-0 align-items-center">
          <div className="col-md-6">
            <img
              src={food.imageUrl}
              alt={food.name}
              className="w-100 h-100"
              style={{ maxHeight: 460, objectFit: 'cover' }}
              onError={(e) => { e.currentTarget.src = '/menu-images/prato-artesanal-01.png'; }}
            />
          </div>
          <div className="col-md-6 p-4 p-lg-5">
            <div className="d-flex flex-wrap gap-2 mb-2">
              <span className="badge text-bg-warning text-dark">{food.category}</span>
              {food.isVeg && <span className="badge bg-success">Vegetariano</span>}
              <span className="badge text-bg-light border">
                <i className="bi bi-clock me-1"></i>~{food.prepTimeMinutes} min
              </span>
              <span className="badge text-bg-light border text-warning">
                <i className="bi bi-star-fill me-1"></i>{Number(food.rating || 4.8).toFixed(1)}
              </span>
            </div>

            <h1 className="fw-bold mb-3">{food.name}</h1>
            <p className="text-muted mb-4">{food.description}</p>

            <div className="mb-4">
              {effective < food.price && (
                <div className="text-muted text-decoration-line-through small">
                  De {formatBRL(food.price)}
                </div>
              )}
              <div className="display-6 fw-bold" style={{ color: '#c2410c' }}>
                {formatBRL(effective)}
              </div>
            </div>

            {food.isAvailable ? (
              <button type="button" onClick={handleAdd} className="btn bx-btn-primary btn-lg px-5">
                <i className="bi bi-bag-plus me-2"></i> Adicionar ao carrinho
              </button>
            ) : (
              <span className="badge bg-secondary fs-6 px-3 py-2">Produto temporariamente indisponível</span>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default FoodDetails;
