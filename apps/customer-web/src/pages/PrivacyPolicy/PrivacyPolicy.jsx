import { useStore } from '../../context/StoreContext';

const PrivacyPolicy = () => {
  const { establishment } = useStore();
  return (
    <main className="container py-5" style={{ maxWidth: 860 }}>
      <div className="bx-card p-4 p-md-5">
        <h1 className="fw-bold mb-3">Política de Privacidade (LGPD)</h1>
        <p className="text-muted small">Responsável: {establishment.name} • {establishment.city} – {establishment.state} – {establishment.country}</p>
        <h5 className="fw-bold mt-4">1. Dados coletados</h5>
        <p>Coletamos apenas os dados necessários para processar seu pedido e atendimento: nome, e-mail, telefone e endereço de entrega.</p>
        <h5 className="fw-bold mt-3">2. Finalidade e segurança</h5>
        <p>Os dados são protegidos por políticas de controle de acesso (RLS no banco de dados) e utilizados exclusivamente para execução do pedido, comunicação de status e suporte.</p>
        <h5 className="fw-bold mt-3">3. Direitos do titular</h5>
        <p>Você pode solicitar acesso, correção ou exclusão dos seus dados pessoais a qualquer momento pelo e-mail {establishment.email}.</p>
      </div>
    </main>
  );
};

export default PrivacyPolicy;
