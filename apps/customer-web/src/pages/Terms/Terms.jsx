import { useStore } from '../../context/StoreContext';

const Terms = () => {
  const { establishment } = useStore();
  return (
    <main className="container py-5" style={{ maxWidth: 860 }}>
      <div className="bx-card p-4 p-md-5">
        <h1 className="fw-bold mb-3">Termos de Uso — {establishment.name}</h1>
        <p className="text-muted small">Vigência: 2026 • Jurisdição padrão: {establishment.city} – {establishment.state} – {establishment.country}</p>
        <h5 className="fw-bold mt-4">1. Objeto</h5>
        <p>Esta plataforma oferece cardápio digital, realização de pedidos para entrega/retirada e acompanhamento em tempo real pelo estabelecimento configurado.</p>
        <h5 className="fw-bold mt-3">2. Preços, taxas e entregas</h5>
        <p>Todos os valores são exibidos em Reais (BRL), com taxas de entrega calculadas conforme o bairro/zona configurada no painel administrativo.</p>
        <h5 className="fw-bold mt-3">3. Pagamentos e cancelamentos</h5>
        <p>Pedidos via Pix, cartão ou dinheiro podem ser cancelados antes do início do preparo mediante contato direto com o estabelecimento.</p>
        <h5 className="fw-bold mt-3">4. Contato</h5>
        <p>{establishment.email} • {establishment.phone}</p>
      </div>
    </main>
  );
};

export default Terms;
