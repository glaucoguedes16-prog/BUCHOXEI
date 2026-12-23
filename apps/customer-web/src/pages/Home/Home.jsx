import { useState } from 'react';
import Header from '../../components/Header';
import ExploreMenu from '../../components/ExploreMenu';
import FoodDisplay from '../../components/FoodDisplay';

const Home = () => {
  const [category, setCategory] = useState('All');

  return (
    <main>
      <Header />
      <ExploreMenu category={category} setCategory={setCategory} />
      <FoodDisplay category={category} />

      <section className="container my-5">
        <div className="row g-3">
          <div className="col-md-4">
            <div className="bx-card p-4 h-100">
              <i className="bi bi-lightning-charge-fill fs-2 text-warning"></i>
              <h5 className="fw-bold mt-2">Entrega Ágil</h5>
              <p className="text-muted small mb-0">Acompanhe cada etapa do seu pedido em tempo real direto na tela.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="bx-card p-4 h-100">
              <i className="bi bi-qr-code-scan fs-2 text-success"></i>
              <h5 className="fw-bold mt-2">Pix, Cartão ou Dinheiro</h5>
              <p className="text-muted small mb-0">Pagamento simples com Pix Copia e Cola EMV padrão Banco Central ou na entrega.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="bx-card p-4 h-100">
              <i className="bi bi-phone-fill fs-2 text-danger"></i>
              <h5 className="fw-bold mt-2">Web App e Android</h5>
              <p className="text-muted small mb-0">Instale o PWA no celular em segundos ou gere o aplicativo Android via Capacitor.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;
