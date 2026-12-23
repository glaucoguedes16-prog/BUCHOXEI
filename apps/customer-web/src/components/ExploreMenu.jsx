import { categories } from '../assets/assets';

const ExploreMenu = ({ category, setCategory }) => {
  return (
    <section className="container my-5" id="explore-menu">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-1">Explore o Cardápio</h2>
          <p className="text-muted mb-0">Escolha uma categoria e encontre seu pedido favorito</p>
        </div>
        {category !== 'All' && (
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary rounded-pill"
            onClick={() => setCategory('All')}
          >
            Mostrar todas
          </button>
        )}
      </div>

      <div className="row g-3">
        {categories.map((item) => {
          const isActive = category === item.category;
          return (
            <div key={item.category} className="col-6 col-sm-4 col-md-3 col-lg">
              <button
                type="button"
                onClick={() => setCategory(isActive ? 'All' : item.category)}
                className={`bx-category-pill w-100 text-center ${isActive ? 'active' : ''}`}
              >
                <img src={item.icon} alt={item.category} className="bx-category-img mb-2" />
                <div className="fw-semibold small text-dark">{item.category}</div>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ExploreMenu;
