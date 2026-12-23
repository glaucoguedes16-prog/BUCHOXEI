import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { assets } from '../assets/assets';

const Register = () => {
  const { signUp, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await signUp(form.email, form.password, form.name);
      toast.success(
        isDemoMode
          ? 'Conta criada no modo demonstração!'
          : 'Conta criada! Verifique seu e-mail se a confirmação estiver ativada.'
      );
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Não foi possível criar a conta.');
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
              <h3 className="fw-bold mb-1">Criar conta no BUCHO XEI!</h3>
              <p className="text-muted small mb-0">Peça em poucos toques e receba cupons exclusivos</p>
            </div>

            <form onSubmit={handleSubmit} className="d-grid gap-3">
              <div>
                <label className="form-label small fw-semibold">Nome completo</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Seu nome"
                />
              </div>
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
                <label className="form-label small fw-semibold">Senha (mín. 6 caracteres)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  className="form-control"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Crie uma senha forte"
                />
              </div>
              <button type="submit" disabled={submitting} className="btn bx-btn-primary py-2">
                {submitting ? 'Criando...' : 'Criar minha conta'}
              </button>
            </form>

            <p className="text-center small text-muted mt-4 mb-0">
              Já possui conta? <Link to="/login" className="fw-semibold">Entrar</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
