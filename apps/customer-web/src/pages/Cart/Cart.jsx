import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStore } from '../../context/StoreContext';
import { calculateCartTotals, formatBRL, getEffectiveUnitPrice } from '../../utils/cartUtils';
import { validateCouponCode } from '../../services/couponService';

const Cart = () => {
  const navigate = useNavigate();
  const {
    foodList,
    quantities,
    increaseQty,
    decreaseQty,
    removeFromCart,
    establishment,
    activeDeliveryFee,
    selectedNeighborhood,
    appliedCoupon,
    setAppliedCoupon,
  } = useStore();
  const [couponInput, setCouponInput] = useState(appliedCoupon?.code || '');
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const cartItems = foodList.filter((food) => (quantities[food.id] || 0) > 0);
  const totals = calculateCartTotals(cartItems, quantities, establishment, appliedCoupon, activeDeliveryFee);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCheckingCoupon(true);
    try {
      const res = await validateCouponCode(couponInput, totals.subtotal, totals.deliveryFee, establishment.id);
      if (res.valid) {
        setAppliedCoupon(res.coupon);
        toast.success(`Cupom ${res.code} aplicado!`);
      } else {
        setAppliedCoupon(null);
        toast.error(res.message);
      }
    } finally {
      setCheckingCoupon(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <main className="container py-5 text-center">
        <div className="bx-card p-5 mx-auto" style={{ maxWidth: 520 }}>
          <i className="bi bi-bag-x display-3 text-warning"></i>
          <h3 className="fw-bold mt-3">Seu carrinho está vazio</h3>
          <p className="text-muted">Explore o cardápio do BUCHO XEI! e adicione seus pratos favoritos.</p>
          <Link to="/explore" className="btn bx-btn-primary px-4 py-2">Ver Cardápio</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container py-4">
      <h2 className="fw-bold mb-4">Meu Carrinho</h2>
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="bx-card p-3 p-md-4 d-grid gap-3">
            {cartItems.map((food) => {
              const qty = quantities[food.id];
              const unit = getEffectiveUnitPrice(food);
              return (
                <div key={food.id} className="d-flex align-items-center gap-3 pb-3 border-bottom">
                  <img
                    src={food.imageUrl}
                    alt={food.name}
                    width="82"
                    height="82"
                    className="rounded-3 object-fit-cover"
                    onError={(e) => { e.currentTarget.src = '/menu-images/prato-artesanal-01.png'; }}
                  />
                  <div className="flex-grow-1">
                    <h6 className="fw-bold mb-1">{food.name}</h6>
                    <div className="small text-muted">{food.category} • {formatBRL(unit)} cada</div>
                    <div className="d-flex align-items-center gap-2 mt-2">
                      <button type="button" className="btn btn-sm btn-outline-secondary rounded-circle p-0" style={{ width: 28, height: 28 }} onClick={() => decreaseQty(food.id)}>-</button>
                      <span className="fw-bold">{qty}</span>
                      <button type="button" className="btn btn-sm btn-outline-success rounded-circle p-0" style={{ width: 28, height: 28 }} onClick={() => increaseQty(food.id)}>+</button>
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="fw-bold" style={{ color: '#c2410c' }}>{formatBRL(unit * qty)}</div>
                    <button type="button" className="btn btn-link btn-sm text-danger p-0 mt-1" onClick={() => removeFromCart(food.id)}>
                      Remover
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="bx-card p-4">
            <h5 className="fw-bold mb-3">Resumo do Pedido</h5>

            <form onSubmit={handleApplyCoupon} className="input-group mb-3">
              <input
                type="text"
                className="form-control text-uppercase"
                placeholder="Cupom (ex.: BEMVINDO15)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
              />
              <button type="submit" disabled={checkingCoupon} className="btn btn-outline-dark">
                {checkingCoupon ? '...' : 'Aplicar'}
              </button>
            </form>

            {appliedCoupon && totals.couponFeedback?.valid && (
              <div className="alert alert-success py-2 small d-flex justify-content-between align-items-center">
                <span><i className="bi bi-tag-fill me-1"></i>{appliedCoupon.code}</span>
                <button type="button" className="btn-close btn-sm" onClick={() => setAppliedCoupon(null)} aria-label="Remover cupom" />
              </div>
            )}

            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Subtotal</span>
              <span className="fw-semibold">{formatBRL(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="d-flex justify-content-between mb-2 text-success">
                <span>Desconto</span>
                <span>-{formatBRL(totals.discount)}</span>
              </div>
            )}
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Entrega ({selectedNeighborhood})</span>
              <span className="fw-semibold">
                {totals.deliveryFee === 0 ? <span className="text-success">Grátis</span> : formatBRL(totals.deliveryFee)}
              </span>
            </div>
            {totals.remainingForFreeShipping > 0 && (
              <div className="small text-muted mb-3">
                Faltam <strong>{formatBRL(totals.remainingForFreeShipping)}</strong> para ganhar frete grátis!
              </div>
            )}

            <hr />
            <div className="d-flex justify-content-between fs-5 fw-bold mb-4">
              <span>Total</span>
              <span style={{ color: '#c2410c' }}>{formatBRL(totals.total)}</span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/order')}
              className="btn bx-btn-primary w-100 py-2"
            >
              Continuar para entrega
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Cart;
