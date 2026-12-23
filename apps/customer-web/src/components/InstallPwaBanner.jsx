import { useEffect, useState } from 'react';

const InstallPwaBanner = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!deferredPrompt || dismissed) return null;

  const handleInstall = async () => {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  return (
    <div
      className="position-fixed start-50 translate-middle-x bg-dark text-white rounded-4 shadow-lg px-3 py-2 d-flex align-items-center gap-3"
      style={{ bottom: 18, zIndex: 1040, maxWidth: 440, width: 'calc(100% - 28px)', border: '1px solid #f97316' }}
    >
      <img src="/icons/icon-72.png" alt="BUCHO XEI!" width="40" height="40" className="rounded-3" />
      <div className="flex-grow-1 small">
        <div className="fw-bold text-warning">Instalar BUCHO XEI!</div>
        <div className="text-light opacity-75">Acesso rápido como aplicativo no seu celular</div>
      </div>
      <button type="button" onClick={handleInstall} className="btn btn-sm bx-btn-primary px-3">
        Instalar
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="btn-close btn-close-white btn-sm"
        aria-label="Fechar"
      />
    </div>
  );
};

export default InstallPwaBanner;
