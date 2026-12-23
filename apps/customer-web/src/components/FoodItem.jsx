import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatBRL, getEffectiveUnitPrice } from '../utils/cartUtils';

const FoodItem = ({ food }) => {
  const { quantities, increaseQty, decreaseQty } = useStore();
  const qty = quantities[food.id] || 0;
  const effectivePrice = getEffectiveUnitPrice(food);
  const hasPromo = effectivePrice < Number(food.price);

  return (
    <div className="col-12 col-sm-6 col-lg-4 col-xl-3">
      <div className="bx-food-card h-100 d-flex flex-column">
        <Link to={`/food/${food.id}`} className="text-decoration-none position-relative">
          <img
            src={food.imageUrl}
            alt={food.name}
            className="bx-food-img"
            onError={(e) => { e.currentTarget.src = '/menu-images/prato-artesanal-01.png'; }}
          />
          {hasPromo && (
            <span className="badge bg-danger position-absolute top-0 start-0 m-2 rounded-pill px-2 py-1">
              Promoção
            </span>
          )}
          {food.isVeg && (
            <span className="badge bg-success position-absolute top-0 end-0 m-2 rounded-pill px-2 py-1">
              Veg
            </span>
          )}
          {!food.isAvailable && (
            <div className="position-absolute inset-0 top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50">
              <span className="badge bg-dark fs-6">Indisponível</span>
            </div>
          )}
        </Link>

        <div className="p-3 d-flex flex-column flex-grow-1">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span className="badge text-bg-light border small">{food.category}</span>
            <span className="small fw-semibold text-warning">
              <i className="bi bi-star-fill me-1"></i>{Number(food.rating || 4.8).toFixed(1)}
            </span>
          </div>

          <Link to={`/food/${food.id}`} className="text-decoration-none text-dark">
            <h6 className="fw-bold mb-1">{food.name}</h6>
          </Link>
          <p className="text-muted small mb-3 flex-grow-1" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {food.description}
          </p>

          <div className="d-flex justify-content-between align-items-center mt-auto pt-2 border-top">
            <div>
              {hasPromo && (
                <div className="small text-muted text-decoration-line-through lh-1">
                  {formatBRL(food.price)}
                </div>
              )}
              <div className="fw-bold fs-6" style={{ color: '#c2410c' }}>
                {formatBRL(effectivePrice)}
              </div>
            </div>

            {food.isAvailable ? (
              qty === 0 ? (
                <button
                  type="button"
                  onClick={() => increaseQty(food.id)}
                  className="btn btn-sm bx-btn-primary px-3"
                >
                  <i className="bi bi-plus-lg me-1"></i> Adicionar
                </button>
              ) : (
                <div className="d-flex align-items-center gap-2 bg-light rounded-pill px-2 py-1 border">
                  <button type="button" className="btn btn-sm btn-outline-danger rounded-circle p-0" style={{ width: 26, height: 26 }} onClick={() => decreaseQty(food.id)} aria-label="Remover um">
                    -
                  </button>
                  <span className="fw-bold small">{qty}</span>
                  <button type="button" className="btn btn-sm btn-success rounded-circle p-0" style={{ width: 26, height: 26 }} onClick={() => increaseQty(food.id)} aria-label="Adicionar um">
                    +
                  </button>
                </div>
              )
            ) : (
              <span className="small text-muted">Esgotado</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodItem;
