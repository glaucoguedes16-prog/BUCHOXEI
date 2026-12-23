import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { updatePaymentStatus } from '../../services/orderService';

const PaymentSuccess = () => {
  const [params] = useSearchParams();
  const orderId = params.get('order_id');
  const reference = params.get('payment_id') || params.get('session_id') || '';
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    updatePaymentStatus(orderId, 'paid', reference)
      .then(() => setUpdated(true))
      .catch(() => setUpdated(false));
  }, [orderId, reference]);

  return (
    <main className="container py-5 text-center">
      <div className="bx-card p-5 mx-auto" style={{ maxWidth: 520 }}>
        <i className="bi bi-check-circle-fill display-3 text-success"></i>
        <h2 className="fw-bold mt-3">Pagamento confirmado!</h2>
        <p className="text-muted">
          {updated
            ? 'Seu pedido já foi confirmado e enviado para a cozinha.'
            : 'Recebemos seu retorno de pagamento. Você pode acompanhar o status em Meus Pedidos.'}
        </p>
        <div className="d-flex justify-content-center gap-2 mt-3">
          <Link to="/myorders" className="btn bx-btn-primary px-4">Ver Meus Pedidos</Link>
          <Link to="/" className="btn btn-outline-secondary rounded-pill px-4">Início</Link>
        </div>
      </div>
    </main>
  );
};

export default PaymentSuccess;
