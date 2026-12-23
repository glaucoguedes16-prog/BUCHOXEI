import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { supabase, isSupabaseConfigured } from './lib/supabaseClient';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import AddFood from './pages/AddFood';
import ListFood from './pages/ListFood';
import Coupons from './pages/Coupons';
import Settings from './pages/Settings';
import Support from './pages/Support';

const App = () => {
  const [session, setSession] = useState(() => {
    if (!isSupabaseConfigured) {
      const saved = localStorage.getItem('buchoxei_admin_demo_session');
      return saved ? JSON.parse(saved) : null;
    }
    return null;
  });

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_ev, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const handleDemoLogin = (demoSession) => {
    localStorage.setItem('buchoxei_admin_demo_session', JSON.stringify(demoSession));
    setSession(demoSession);
  };

  const handleLogout = async () => {
    if (!isSupabaseConfigured) {
      localStorage.removeItem('buchoxei_admin_demo_session');
      setSession(null);
      return;
    }
    await supabase.auth.signOut();
    setSession(null);
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={2800} theme="colored" />
      <Routes>
        <Route path="/login" element={<Login onDemoLogin={handleDemoLogin} />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute session={session}>
              <div className="d-flex flex-column flex-lg-row min-vh-100">
                <Sidebar onLogout={handleLogout} />
                <main className="flex-grow-1 p-3 p-lg-4">
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/orders" element={<Orders />} />
                    <Route path="/add" element={<AddFood />} />
                    <Route path="/list" element={<ListFood />} />
                    <Route path="/coupons" element={<Coupons />} />
                    <Route path="/support" element={<Support />} />
                    <Route path="/settings" element={<Settings />} />
                  </Routes>
                </main>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
};

export default App;
