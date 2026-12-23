import { Link } from 'react-router-dom';

const NotFound = () => (
  <main className="container py-5 text-center">
    <div className="bx-card p-5 mx-auto" style={{ maxWidth: 480 }}>
      <div className="display-1 fw-bold" style={{ color: '#ea580c' }}>404</div>
      <h4 className="fw-bold mt-2">Página não encontrada</h4>
      <p className="text-muted">O endereço acessado não existe ou foi movido.</p>
      <Link to="/" className="btn bx-btn-primary px-4">Voltar ao início</Link>
    </div>
  </main>
);

export default NotFound;
