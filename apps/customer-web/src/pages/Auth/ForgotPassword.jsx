import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const ForgotPassword = () => {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await resetPassword(email);
      setSent(true);
      toast.success('Se o e-mail estiver cadastrado, enviaremos um link de redefinição.');
    } catch (err) {
      toast.error(err.message || 'Erro ao solicitar redefinição.');
    }
  };

  return (
    <main className="container py-5">
      <div className="bx-card p-4 p-md-5 mx-auto" style={{ maxWidth: 460 }}>
        <h3 className="fw-bold mb-2">Recuperar senha</h3>
        <p className="text-muted small mb-4">Informe seu e-mail cadastrado para receber o link de redefinição.</p>
        {sent ? (
          <div className="alert alert-success small">Instruções enviadas para <strong>{email}</strong>.</div>
        ) : (
          <form onSubmit={handleSubmit} className="d-grid gap-3">
            <input type="email" required className="form-control" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button type="submit" className="btn bx-btn-primary py-2">Enviar link</button>
          </form>
        )}
        <div className="text-center mt-3"><Link to="/login" className="small">Voltar para login</Link></div>
      </div>
    </main>
  );
};

export default ForgotPassword;
