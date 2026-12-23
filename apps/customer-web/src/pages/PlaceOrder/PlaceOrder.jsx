import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { calculateCartTotals, formatBRL, getEffectiveUnitPrice } from '../../utils/cartUtils';
import { createOrder } from '../../services/orderService';
import { fetchAddressByCep } from '../../services/cepService';
import { generatePixPayload } from '../../utils/pixUtils';

const PlaceOrder = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    establishment,
    deliveryZones,
    selectedNeighborhood,
    setSelectedNeighborhood,
    foodList,
    quantities,
    clearCart,
    appliedCoupon,
  } = useStore();

  const [form, setForm] = useState({
    customerName: user?.user_metadata?.name || user?.user_metadata?.full_name || '',
    email: user?.email || '',
    phone: '',
    postalCode: establishment.postal_code || '58884-000',
    addressLine: '',
    neighborhood: selectedNeighborhood || 'Centro',
    city: establishment.city || 'Catolé do Rocha',
    state: establishment.state || 'PB',
    referencePoint: '',
    notes: '',
    paymentMethod: 'pix',
    changeFor: '',
  });
  const [lookingCep, setLookingCep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [pixOrder, setPixOrder] = useState(null);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      city: prev.city || establishment.city,
      state: prev.state || establishment.state,
      customerName: prev.customerName || user?.user_metadata?.name || '',
      email: prev.email || user?.email || '',
    }));
  }, [establishment, user]);

  const cartItems = foodList.filter((food) => (quantities[food.id] || 0) > 0);
  const matchedZone = deliveryZones.find((z) => z.neighborhood === form.neighborhood);
  const fee = matchedZone ? Number(matchedZone.delivery_fee) : Number(establishment.delivery_fee ?? 6);
  const totals = calculateCartTotals(cartItems, quantities, establishment, appliedCoupon, fee);

  const handleCepLookup = async () => {
    setLookingCep(true);
    try {
      const addr = await fetchAddressByCep(form.postalCode);
      setForm((prev) => ({
        ...prev,
        postalCode: addr.postalCode,
        addressLine: addr.street || prev.addressLine,
        neighborhood: addr.neighborhood || prev.neighborhood,
        city: addr.city || prev.city,
        state: addr.state || prev.state,
      }));
      toast.success('Endereço preenchido via ViaCEP!');
    } catch (err) {
      toast.warning(err.message || 'Não foi possível consultar o CEP.');
    } finally {
      setLookingCep(false);
    }
  };

  if (!user) {
    return (
      <main className="container py-5 text-center">
        <div className="bx-card p-5 mx-auto" style={{ maxWidth: 480 }}>
          <i className="bi bi-lock-fill display-4 text-warning"></i>
          <h4 className="fw-bold mt-3">Faça login para finalizar o pedido</h4>
          <p className="text-muted small">Assim você acompanha o preparo e entrega em tempo real.</p>
          <Link to="/login" className="btn bx-btn-primary px-4">Ir para Login</Link>
        </div>
      </main>
    );
  }

  if (pixOrder) {
    const payload = generatePixPayload({
      pixKey: establishment.pix_key || 'contato@buchoxei.com.br',
      merchantName: establishment.pix_merchant_name || establishment.name,
      merchantCity: establishment.pix_merchant_city || establishment.city,
      amount: pixOrder.amount,
      txid: pixOrder.order_code || 'BUCHOXEI',
    });

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(payload);
        toast.success('Código Pix Copia e Cola copiado!');
      } catch {
        toast.info('Selecione e copie o código manualmente.');
      }
    };

    return (
      <main className="container py-5">
        <div className="bx-card p-4 p-md-5 mx-auto text-center" style={{ maxWidth: 620 }}>
          <i className="bi bi-check-circle-fill display-4 text-success"></i>
          <h3 className="fw-bold mt-2">Pedido {pixOrder.order_code || ''} recebido!</h3>
          <p className="text-muted">Conclua o pagamento via Pix usando o código Copia e Cola abaixo:</p>
          <div className="fs-3 fw-bold mb-3" style={{ color: '#c2410c' }}>{formatBRL(pixOrder.amount)}</div>
          <div className="bg-light border rounded-3 p-3 text-break small font-monospace mb-3">{payload}</div>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <button type="button" onClick={handleCopy} className="btn bx-btn-primary px-4">
              <i className="bi bi-clipboard me-2"></i>Copiar Código Pix
            </button>
            <button type="button" onClick={() => navigate('/myorders')} className="btn btn-outline-dark rounded-pill px-4">
              Acompanhar Pedido
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="container py-5 text-center">
        <h4>Seu carrinho está vazio.</h4>
        <Link to="/explore" className="btn bx-btn-primary mt-3 px-4">Voltar ao cardápio</Link>
      </main>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!establishment.is_open) {
      toast.error('O estabelecimento está fechado no momento.');
      return;
    }
    setSubmitting(true);
    try {
      const orderPayload = {
        establishment_id: establishment.id,
        user_id: user.id,
        customer_name: form.customerName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        delivery_address: form.addressLine.trim(),
        neighborhood: form.neighborhood,
        city: form.city.trim(),
        state: form.state.trim().toUpperCase(),
        postal_code: form.postalCode.trim(),
        reference_point: form.referencePoint.trim(),
        notes: form.notes.trim(),
        items: cartItems.map((food) => ({
          id: food.id,
          name: food.name,
          quantity: quantities[food.id],
          price: getEffectiveUnitPrice(food),
          imageUrl: food.imageUrl,
        })),
        subtotal: totals.subtotal,
        discount_amount: totals.discount,
        delivery_fee: totals.deliveryFee,
        amount: totals.total,
        coupon_code: appliedCoupon?.code || '',
        payment_method: form.paymentMethod,
        payment_status: 'pending',
        change_for: form.paymentMethod === 'cash' && form.changeFor ? Number(form.changeFor) : null,
        status: 'Pedido Recebido',
      };

      const created = await createOrder(orderPayload);
      clearCart();

      if (form.paymentMethod === 'pix') {
        setPixOrder(created);
        toast.success('Pedido criado! Realize o Pix para confirmar.');
      } else {
        toast.success(`Pedido ${created.order_code || ''} enviado com sucesso!`);
        navigate('/myorders');
      }
    } catch (err) {
      toast.error(err.message || 'Erro ao registrar pedido.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container py-4">
      <h2 className="fw-bold mb-4">Finalizar Pedido</h2>
      <form onSubmit={handleSubmit} className="row g-4">
        <div className="col-lg-7">
          <div className="bx-card p-4 mb-4">
            <h5 className="fw-bold mb-3">1. Dados de Entrega</h5>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Nome completo *</label>
                <input required className="form-control" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Telefone / WhatsApp *</label>
                <input required className="form-control" placeholder="(83) 99999-0000" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="col-md-5">
                <label className="form-label small fw-semibold">CEP</label>
                <div className="input-group">
                  <input className="form-control" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} />
                  <button type="button" className="btn btn-outline-secondary" disabled={lookingCep} onClick={handleCepLookup}>
                    {lookingCep ? '...' : 'Buscar'}
                  </button>
                </div>
              </div>
              <div className="col-md-7">
                <label className="form-label small fw-semibold">Bairro (Área de entrega) *</label>
                <select
                  className="form-select"
                  value={form.neighborhood}
                  onChange={(e) => {
                    setForm({ ...form, neighborhood: e.target.value });
                    setSelectedNeighborhood(e.target.value);
                  }}
                >
                  {(deliveryZones.length ? deliveryZones.map((z) => z.neighborhood) : establishment.service_neighborhoods || ['Centro']).map((nb) => (
                    <option key={nb} value={nb}>{nb}</option>
                  ))}
                  <option value="Outro">Outro bairro / consultar taxa</option>
                </select>
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Rua, número e complemento *</label>
                <input required className="form-control" placeholder="Ex.: Rua das Flores, 210 - Casa A" value={form.addressLine} onChange={(e) => setForm({ ...form, addressLine: e.target.value })} />
              </div>
              <div className="col-md-8">
                <label className="form-label small fw-semibold">Cidade *</label>
                <input required className="form-control" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">UF *</label>
                <input required maxLength={2} className="form-control text-uppercase" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Ponto de referência</label>
                <input className="form-control" placeholder="Ex.: Próximo à praça" value={form.referencePoint} onChange={(e) => setForm({ ...form, referencePoint: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Observações do pedido</label>
                <input className="form-control" placeholder="Ex.: Sem cebola, caprichar no molho" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="bx-card p-4">
            <h5 className="fw-bold mb-3">2. Forma de Pagamento</h5>
            <div className="d-grid gap-2">
              {establishment.accepts_pix !== false && (
                <label className={`border rounded-3 p-3 d-flex align-items-center gap-3 ${form.paymentMethod === 'pix' ? 'border-warning bg-warning bg-opacity-10' : ''}`}>
                  <input type="radio" name="pay" value="pix" checked={form.paymentMethod === 'pix'} onChange={() => setForm({ ...form, paymentMethod: 'pix' })} />
                  <div>
                    <div className="fw-bold"><i className="bi bi-qr-code me-1 text-success"></i> Pix (Copia e Cola)</div>
                    <small className="text-muted">Confirmação rápida direto pelo seu banco</small>
                  </div>
                </label>
              )}
              {establishment.accepts_card !== false && (
                <label className={`border rounded-3 p-3 d-flex align-items-center gap-3 ${form.paymentMethod === 'card' ? 'border-warning bg-warning bg-opacity-10' : ''}`}>
                  <input type="radio" name="pay" value="card" checked={form.paymentMethod === 'card'} onChange={() => setForm({ ...form, paymentMethod: 'card' })} />
                  <div>
                    <div className="fw-bold"><i className="bi bi-credit-card me-1 text-primary"></i> Cartão (Débito / Crédito)</div>
                    <small className="text-muted">Maquininha enviada com o entregador ou gateway online configurado</small>
                  </div>
                </label>
              )}
              {establishment.accepts_cash !== false && (
                <label className={`border rounded-3 p-3 d-flex align-items-center gap-3 ${form.paymentMethod === 'cash' ? 'border-warning bg-warning bg-opacity-10' : ''}`}>
                  <input type="radio" name="pay" value="cash" checked={form.paymentMethod === 'cash'} onChange={() => setForm({ ...form, paymentMethod: 'cash' })} />
                  <div className="flex-grow-1">
                    <div className="fw-bold"><i className="bi bi-cash-coin me-1 text-success"></i> Dinheiro na entrega</div>
                    {form.paymentMethod === 'cash' && (
                      <input
                        type="number"
                        step="0.01"
                        className="form-control form-control-sm mt-2"
                        placeholder="Troco para quanto? (R$)"
                        value={form.changeFor}
                        onChange={(e) => setForm({ ...form, changeFor: e.target.value })}
                      />
                    )}
                  </div>
                </label>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="bx-card p-4 position-sticky" style={{ top: 88 }}>
            <h5 className="fw-bold mb-3">Resumo ({cartItems.length} itens)</h5>
            <div className="d-grid gap-2 mb-3 small">
              {cartItems.map((food) => (
                <div key={food.id} className="d-flex justify-content-between">
                  <span>{quantities[food.id]}x {food.name}</span>
                  <span className="fw-semibold">{formatBRL(getEffectiveUnitPrice(food) * quantities[food.id])}</span>
                </div>
              ))}
            </div>
            <hr />
            <div className="d-flex justify-content-between small mb-1">
              <span className="text-muted">Subtotal</span>
              <span>{formatBRL(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="d-flex justify-content-between small text-success mb-1">
                <span>Desconto ({appliedCoupon?.code})</span>
                <span>-{formatBRL(totals.discount)}</span>
              </div>
            )}
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-muted">Entrega ({form.neighborhood})</span>
              <span>{totals.deliveryFee === 0 ? 'Grátis' : formatBRL(totals.deliveryFee)}</span>
            </div>
            <div className="d-flex justify-content-between fs-5 fw-bold mt-2 mb-4">
              <span>Total</span>
              <span style={{ color: '#c2410c' }}>{formatBRL(totals.total)}</span>
            </div>

            <button type="submit" disabled={submitting} className="btn bx-btn-primary w-100 py-2 fs-6">
              {submitting ? 'Enviando pedido...' : `Confirmar pedido • ${formatBRL(totals.total)}`}
            </button>
          </div>
        </div>
      </form>
    </main>
  );
};

export default PlaceOrder;
