import { useEffect, useState } from 'react';

const ScrollToTopButton = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Voltar ao topo"
      className="btn bx-btn-primary shadow position-fixed d-flex align-items-center justify-content-center"
      style={{ right: 20, bottom: 24, width: 46, height: 46, zIndex: 1025 }}
    >
      <i className="bi bi-arrow-up fs-5"></i>
    </button>
  );
};

export default ScrollToTopButton;
