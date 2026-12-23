import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      toast.info('Redefinição disponível quando conectado ao Supabase.');
      navigate('/login');
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success('Senha atualizada com sucesso!');
      navigate('/login');
    } catch (err) {
      toast.error(err.message || 'Erro ao atualizar senha.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="container py-5">
      <div className="bx-card p-4 p-md-5 mx-auto" style={{ maxWidth: 460 }}>
        <h3 className="fw-bold mb-3">Definir nova senha</h3>
        <form onSubmit={handleSubmit} className="d-grid gap-3">
          <input type="password" required minLength={6} className="form-control" placeholder="Nova senha (mín. 6 caracteres)" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" disabled={saving} className="btn bx-btn-primary py-2">
            {saving ? 'Salvando...' : 'Salvar nova senha'}
          </button>
        </form>
      </div>
    </main>
  );
};

export default ResetPassword;
