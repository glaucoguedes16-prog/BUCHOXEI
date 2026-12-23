import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchUserQueries } from '../../services/supportService';

const MyQueries = () => {
  const { user } = useAuth();
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetchUserQueries(user.id)
      .then(setQueries)
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <main className="container py-5 text-center">
        <h4>Faça login para ver suas mensagens de suporte.</h4>
        <Link to="/login" className="btn bx-btn-primary mt-3 px-4">Entrar</Link>
      </main>
    );
  }

  return (
    <main className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Minhas Mensagens</h2>
        <Link to="/contact" className="btn bx-btn-primary btn-sm px-3">Nova mensagem</Link>
      </div>
      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-warning" /></div>
      ) : queries.length === 0 ? (
        <div className="bx-card p-5 text-center text-muted">Você ainda não enviou mensagens ao suporte.</div>
      ) : (
        <div className="d-grid gap-3">
          {queries.map((q) => (
            <div key={q.id} className="bx-card p-4">
              <div className="d-flex justify-content-between mb-2">
                <strong>{q.subject || 'Atendimento'}</strong>
                <span className={`badge rounded-pill ${q.reply ? 'bg-success' : 'bg-warning text-dark'}`}>
                  {q.status || (q.reply ? 'Respondido' : 'Aberto')}
                </span>
              </div>
              <p className="mb-2">{q.message}</p>
              {q.reply && (
                <div className="bg-light border-start border-4 border-success p-3 rounded-2 small">
                  <strong>Resposta da equipe BUCHO XEI!:</strong> {q.reply}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default MyQueries;
