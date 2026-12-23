import { Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import Menubar from './components/Menubar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import ScrollToTopButton from './components/ScrollToTopButton';
import InstallPwaBanner from './components/InstallPwaBanner';
import Login from './components/Login';
import Register from './components/Register';
import Home from './pages/Home/Home';
import ExploreFood from './pages/ExploreFood/ExploreFood';
import FoodDetails from './pages/FoodDetails/FoodDetails';
import Cart from './pages/Cart/Cart';
import PlaceOrder from './pages/PlaceOrder/PlaceOrder';
import MyOrders from './pages/MyOrders/MyOrders';
import MyQueries from './pages/MyQueries/MyQueries';
import Contact from './pages/Contact/Contact';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';
import EmailVerified from './pages/Auth/EmailVerified';
import PaymentSuccess from './pages/PaymentSuccess/PaymentSuccess';
import Terms from './pages/Terms/Terms';
import PrivacyPolicy from './pages/PrivacyPolicy/PrivacyPolicy';
import NotFound from './pages/NotFound/NotFound';

const App = () => {
  return (
    <div className="d-flex flex-column min-vh-100">
      <ScrollToTop />
      <Menubar />
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />

      <div className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<ExploreFood />} />
          <Route path="/food/:id" element={<FoodDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order" element={<PlaceOrder />} />
          <Route path="/myorders" element={<MyOrders />} />
          <Route path="/my-queries" element={<MyQueries />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/email-verified" element={<EmailVerified />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      <Footer />
      <ScrollToTopButton />
      <InstallPwaBanner />
    </div>
  );
};

export default App;
