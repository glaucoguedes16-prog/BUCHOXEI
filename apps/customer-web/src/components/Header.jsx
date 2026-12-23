import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatBRL } from '../utils/cartUtils';

const Header = () => {
  const navigate = useNavigate();
  const {
    establishment,
    deliveryZones,
    selectedNeighborhood,
    setSelectedNeighborhood,
    activeDeliveryFee,
  } = useStore();
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(searchTerm.trim() ? `/explore?q=${encodeURIComponent(searchTerm.trim())}` : '/explore');
  };

  const neighborhoods = deliveryZones.length
    ? deliveryZones.map((z) => z.neighborhood)
    : establishment.service_neighborhoods || ['Centro'];

  return (
    <section className="container my-4">
      <div className="bx-hero p-4 p-md-5 shadow-lg">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <div className="d-inline-flex flex-wrap align-items-center gap-2 mb-3">
              <span className={`badge rounded-pill px-3 py-2 ${establishment.is_open ? 'bg-success' : 'bg-danger'}`}>
                <i className="bi bi-circle-fill me-1 small"></i>
                {establishment.is_open ? 'Aberto agora' : 'Fechado no momento'}
              </span>
              <span className="badge rounded-pill bg-dark bg-opacity-75 border border-warning border-opacity-50 px-3 py-2">
                <i className="bi bi-geo-alt-fill text-warning me-1"></i>
                {establishment.city} – {establishment.state} • {establishment.country}
              </span>
            </div>

            <h1 className="display-5 fw-bold mb-3">
              Fome bateu? <span style={{ color: '#fbbf24' }}>{establishment.name}</span> resolve!
            </h1>
            <p className="lead text-light opacity-90 mb-4" style={{ maxWidth: 580 }}>
              {establishment.description}
            </p>

            <form onSubmit={handleSearch} className="bg-white rounded-4 p-2 shadow d-flex flex-column flex-md-row gap-2">
              <div className="d-flex align-items-center px-2 border-end-md" style={{ minWidth: 195 }}>
                <i className="bi bi-geo-alt text-danger me-2"></i>
                <select
                  className="form-select border-0 shadow-none fw-semibold small"
                  value={selectedNeighborhood}
                  onChange={(e) => setSelectedNeighborhood(e.target.value)}
                  aria-label="Selecione o bairro"
                >
                  {neighborhoods.map((nb) => (
                    <option key={nb} value={nb}>{nb}</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                className="form-control border-0 shadow-none"
                placeholder="Buscar hambúrguer, pizza, prato regional..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" className="btn bx-btn-primary px-4 py-2 text-nowrap">
                <i className="bi bi-search me-1"></i> Buscar
              </button>
            </form>

            <div className="d-flex flex-wrap gap-3 mt-4 small text-light opacity-90">
              <span><i className="bi bi-clock-fill text-warning me-1"></i> {establishment.estimated_delivery_min}–{establishment.estimated_delivery_max} min</span>
              <span><i className="bi bi-bicycle text-warning me-1"></i> Taxa ({selectedNeighborhood}): {formatBRL(activeDeliveryFee)}</span>
              <span><i className="bi bi-tag-fill text-warning me-1"></i> Frete grátis acima de {formatBRL(establishment.free_delivery_threshold)}</span>
            </div>
          </div>

          <div className="col-lg-5 text-center">
            <img
              src="/menu-images/prato-artesanal-01.png"
              alt="Destaque do cardápio BUCHO XEI!"
              className="img-fluid rounded-4 shadow-lg"
              style={{ maxHeight: 330, objectFit: 'cover', border: '3px solid rgba(251, 191, 36, 0.5)' }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Header;
