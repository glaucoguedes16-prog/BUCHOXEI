import { NavLink } from 'react-router-dom';
import { assets } from '../assets/assets';

const Sidebar = ({ onLogout }) => {
  return (
    <aside className="bx-sidebar p-3 d-flex flex-column">
      <div className="d-flex align-items-center gap-2 mb-4 px-2 pt-1">
        <img src={assets.logo} alt="BUCHO XEI!" width="42" height="42" className="rounded-3" />
        <div className="lh-1">
          <div className="fw-bold text-warning">BUCHO XEI!</div>
          <small className="text-secondary">Painel Gestor</small>
        </div>
      </div>

      <nav className="nav flex-column gap-1 flex-grow-1">
        <NavLink to="/" end className="nav-link"><i className="bi bi-speedometer2 me-2"></i>Dashboard</NavLink>
        <NavLink to="/orders" className="nav-link"><i className="bi bi-receipt-cutoff me-2"></i>Pedidos</NavLink>
        <NavLink to="/add" className="nav-link"><i className="bi bi-plus-circle me-2"></i>Novo Item</NavLink>
        <NavLink to="/list" className="nav-link"><i className="bi bi-grid me-2"></i>Cardápio</NavLink>
        <NavLink to="/coupons" className="nav-link"><i className="bi bi-ticket-perforated me-2"></i>Cupons</NavLink>
        <NavLink to="/support" className="nav-link"><i className="bi bi-chat-left-text me-2"></i>Suporte</NavLink>
        <NavLink to="/settings" className="nav-link"><i className="bi bi-geo-alt me-2"></i>Estabelecimento</NavLink>
      </nav>

      <button type="button" onClick={onLogout} className="btn btn-outline-light btn-sm mt-3 rounded-pill">
        <i className="bi bi-box-arrow-left me-1"></i> Sair
      </button>
    </aside>
  );
};

export default Sidebar;
