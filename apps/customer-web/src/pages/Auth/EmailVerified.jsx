import { Link } from 'react-router-dom';

const EmailVerified = () => (
  <main className="container py-5 text-center">
    <div className="bx-card p-5 mx-auto" style={{ maxWidth: 480 }}>
      <i className="bi bi-patch-check-fill display-3 text-success"></i>
      <h3 className="fw-bold mt-3">E-mail confirmado!</h3>
      <p className="text-muted">Sua conta no BUCHO XEI! está pronta para fazer pedidos.</p>
      <Link to="/" className="btn bx-btn-primary px-4">Explorar cardápio</Link>
    </div>
  </main>
);

export default EmailVerified;
