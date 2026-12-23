import { Link, NavLink, useNavigate } from 'react-router-dom';
import { assets } from '../assets/assets';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { toast } from 'react-toastify';

const Menubar = () => {
  const { user, signOut, isDemoMode } = useAuth();
  const { establishment, cartCount, selectedNeighborhood } = useStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    toast.info('Você saiu da sua conta.');
    navigate('/');
  };

  const userName = user?.user_metadata?.name || user?.user_metadata?.full_name || user?.email?.split('@')[0];

  return (
    <nav className="navbar navbar-expand-lg bx-navbar py-2">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2 fw-bold text-dark" to="/">
          <img src={assets.logo} alt={establishment.name} width="42" height="42" className="rounded-3 shadow-sm" />
          <div className="lh-1">
            <span className="fs-5 d-block" style={{ color: '#ea580c', letterSpacing: '0.02em' }}>
              {establishment.name}
            </span>
            <small className="text-muted fw-normal" style={{ fontSize: '0.72rem' }}>
              {establishment.city} • {establishment.state}
            </small>
          </div>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#bxNavbar"
          aria-controls="bxNavbar"
          aria-expanded="false"
          aria-label="Abrir menu"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="bxNavbar">
          <ul className="navbar-nav me-auto ms-lg-4 mb-2 mb-lg-0 gap-lg-2">
            <li className="nav-item">
              <NavLink className="nav-link fw-semibold" to="/" end>Início</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link fw-semibold" to="/explore">Cardápio</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link fw-semibold" to="/contact">Contato</NavLink>
            </li>
            {user && (
              <li className="nav-item">
                <NavLink className="nav-link fw-semibold" to="/myorders">Meus Pedidos</NavLink>
              </li>
            )}
          </ul>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <span className="bx-badge-location d-none d-xl-inline-flex align-items-center gap-1">
              <i className="bi bi-geo-alt-fill text-danger"></i>
              {selectedNeighborhood}, {establishment.city}-{establishment.state}
            </span>

            {isDemoMode && (
              <span className="badge text-bg-warning text-dark" title="Conecte o Supabase no .env para persistência real">
                Modo Demo
              </span>
            )}

            <Link to="/cart" className="btn btn-outline-dark rounded-pill position-relative px-3">
              <i className="bi bi-bag-fill me-1"></i>
              Carrinho
              {cartCount > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="dropdown">
                <button
                  className="btn btn-light border rounded-pill dropdown-toggle d-flex align-items-center gap-2"
                  type="button"
                  data-bs-toggle="dropdown"
                >
                  <img src={assets.profile} alt="Perfil" width="24" height="24" className="rounded-circle" />
                  <span className="small fw-semibold">{userName}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0">
                  <li><Link className="dropdown-item" to="/myorders"><i className="bi bi-receipt me-2"></i>Meus Pedidos</Link></li>
                  <li><Link className="dropdown-item" to="/my-queries"><i className="bi bi-chat-dots me-2"></i>Minhas Mensagens</Link></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button type="button" className="dropdown-item text-danger" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2"></i>Sair
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex gap-2">
                <Link to="/login" className="btn btn-outline-secondary rounded-pill px-3">Entrar</Link>
                <Link to="/register" className="btn bx-btn-primary px-3">Criar conta</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Menubar;
