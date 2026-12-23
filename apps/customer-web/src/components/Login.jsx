import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { assets } from '../assets/assets';

const Login = () => {
  const { signIn, signInWithGoogle, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await signIn(form.email, form.password);
      toast.success('Login realizado com sucesso!');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Não foi possível entrar.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="bx-card p-4 p-md-5">
            <div className="text-center mb-4">
              <img src={assets.logo} alt="BUCHO XEI!" width="64" height="64" className="rounded-4 mb-2" />
              <h3 className="fw-bold mb-1">Entrar na sua conta</h3>
              <p className="text-muted small mb-0">Acompanhe seus pedidos e agilize o checkout</p>
            </div>

            {isDemoMode && (
              <div className="alert alert-warning small py-2">
                Modo demonstração ativo: informe qualquer e-mail e senha para testar localmente.
              </div>
            )}

            <form onSubmit={handleSubmit} className="d-grid gap-3">
              <div>
                <label className="form-label small fw-semibold">E-mail</label>
                <input
                  type="email"
                  required
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="voce@exemplo.com"
                />
              </div>
              <div>
                <div className="d-flex justify-content-between">
                  <label className="form-label small fw-semibold">Senha</label>
                  <Link to="/forgot-password" className="small text-decoration-none">Esqueceu a senha?</Link>
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  className="form-control"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Sua senha"
                />
              </div>
              <button type="submit" disabled={submitting} className="btn bx-btn-primary py-2">
                {submitting ? 'Entrando...' : 'Entrar'}
              </button>
            </form>

            <button
              type="button"
              onClick={() => signInWithGoogle().catch((e) => toast.info(e.message))}
              className="btn btn-outline-dark w-100 rounded-pill mt-3"
            >
              <i className="bi bi-google me-2"></i>Entrar com Google
            </button>

            <p className="text-center small text-muted mt-4 mb-0">
              Ainda não tem conta? <Link to="/register" className="fw-semibold">Cadastre-se grátis</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
