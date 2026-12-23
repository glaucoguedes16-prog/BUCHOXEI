import { Link } from 'react-router-dom';
import { assets } from '../assets/assets';
import { useStore } from '../context/StoreContext';

const Footer = () => {
  const { establishment } = useStore();
  const whatsappClean = String(establishment.whatsapp || '').replace(/\D/g, '');

  return (
    <footer className="bx-footer mt-5 pt-5 pb-4">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <img src={assets.logo} alt={establishment.name} width="46" height="46" className="rounded-3" />
              <h4 className="fw-bold mb-0 text-warning">{establishment.name}</h4>
            </div>
            <p className="text-light opacity-75 small">{establishment.tagline}.</p>
            <p className="small text-light opacity-75 mb-1">
              <i className="bi bi-geo-alt-fill text-warning me-2"></i>
              {establishment.address_line} — {establishment.neighborhood}, {establishment.city} – {establishment.state}, {establishment.country}
            </p>
            <p className="small text-light opacity-75 mb-1">
              <i className="bi bi-clock-fill text-warning me-2"></i>
              Seg–Qui: {establishment.opening_hours?.seg_qui || '11:00 - 22:30'} | Sex–Dom: {establishment.opening_hours?.sex_dom || '11:00 - 23:30'}
            </p>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="fw-bold text-white mb-3">Navegação</h6>
            <ul className="list-unstyled small d-grid gap-2">
              <li><Link to="/">Início</Link></li>
              <li><Link to="/explore">Cardápio</Link></li>
              <li><Link to="/cart">Carrinho</Link></li>
              <li><Link to="/myorders">Meus Pedidos</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="fw-bold text-white mb-3">Atendimento</h6>
            <ul className="list-unstyled small d-grid gap-2">
              <li><i className="bi bi-telephone me-2 text-warning"></i>{establishment.phone}</li>
              <li><i className="bi bi-envelope me-2 text-warning"></i>{establishment.email}</li>
              {whatsappClean && (
                <li>
                  <a href={`https://wa.me/${whatsappClean}`} target="_blank" rel="noreferrer">
                    <i className="bi bi-whatsapp me-2"></i>Falar no WhatsApp
                  </a>
                </li>
              )}
              <li><Link to="/contact">Enviar mensagem</Link></li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h6 className="fw-bold text-white mb-3">Institucional</h6>
            <ul className="list-unstyled small d-grid gap-2">
              <li><Link to="/terms">Termos de Uso</Link></li>
              <li><Link to="/privacy-policy">Política de Privacidade (LGPD)</Link></li>
              <li className="text-light opacity-75 mt-2">
                <i className="bi bi-phone me-2 text-warning"></i>
                Disponível como Web App (PWA) e Android
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-secondary my-4" />
        <div className="d-flex flex-wrap justify-content-between align-items-center small text-light opacity-75 gap-2">
          <span>© {new Date().getFullYear()} {establishment.name}. Todos os direitos reservados.</span>
          <span>Localização padrão configurável: {establishment.city} – {establishment.state} – {establishment.country}</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
