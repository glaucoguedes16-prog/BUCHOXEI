import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { isAdminAllowed } from '../utils/formatters';
import { assets } from '../assets/assets';

const Login = ({ onDemoLogin }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!isSupabaseConfigured) {
        onDemoLogin({ user: { id: 'demo-admin', email: email || 'admin@buchoxei.com.br' } });
        toast.success('Acesso liberado em modo demonstração.');
        navigate('/');
        return;
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (!isAdminAllowed(data.user.email)) {
        await supabase.auth.signOut();
        throw new Error('E-mail sem permissão configurada em VITE_ADMIN_EMAILS.');
      }
      toast.success('Bem-vindo ao Painel BUCHO XEI!');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Falha ao autenticar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: 'linear-gradient(135deg, #1c1917 0%, #431407 100%)' }}>
      <div className="bg-white rounded-4 shadow-lg p-4 p-md-5" style={{ maxWidth: 430, width: '100%' }}>
        <div className="text-center mb-4">
          <img src={assets.logo} alt="BUCHO XEI!" width="72" height="72" className="rounded-4 mb-2" />
          <h3 className="fw-bold mb-1">BUCHO XEI! Gestor</h3>
          <p className="text-muted small mb-0">Administração de pedidos, cardápio, Pix e região</p>
        </div>

        {!isSupabaseConfigured && (
          <div className="alert alert-warning small py-2">
            Modo demo: informe qualquer e-mail/senha para explorar o painel.
          </div>
        )}

        <form onSubmit={handleSubmit} className="d-grid gap-3">
          <div>
            <label className="form-label small fw-semibold">E-mail administrativo</label>
            <input type="email" required className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@buchoxei.com.br" />
          </div>
          <div>
            <label className="form-label small fw-semibold">Senha</label>
            <input type="password" required minLength={4} className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading} className="btn bx-btn-primary py-2 rounded-pill">
            {loading ? 'Entrando...' : 'Acessar painel'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
