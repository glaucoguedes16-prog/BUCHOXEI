import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      navigate('/login');
      return;
    }
    const { error } = await supabase.auth.updateUser({ password });
    if (error) toast.error(error.message);
    else {
      toast.success('Senha atualizada!');
      navigate('/login');
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 420 }}>
      <form onSubmit={handleSave} className="bx-admin-card p-4 d-grid gap-3">
        <h4 className="fw-bold mb-0">Nova senha</h4>
        <input type="password" required minLength={6} className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn bx-btn-primary rounded-pill">Salvar</button>
      </form>
    </div>
  );
};

export default ResetPassword;
