import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from './redux/store';
import { Toaster, toast } from 'react-hot-toast';
import io from 'socket.io-client';
import { initializeLocation } from './redux/slices/locationSlice';

// Components
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Footer from './components/Footer';
import LocationModal from './components/LocationModal';
import WhatsAppButton from './components/WhatsAppButton';

// Pages
import Home from './pages/Home';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import ProductDetails from './pages/ProductDetails';
import OrderTracking from './pages/OrderTracking';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import DeliveryDashboard from './pages/DeliveryDashboard';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import Sitemap from './pages/Sitemap';

// Admin Pages
import AdminLayout from './pages/admin/AdminLayout';
import AdminAnalytics from './pages/admin/Analytics';
import AdminUsers from './pages/admin/Users';
import AdminOrders from './pages/admin/Orders';
import AdminDelivery from './pages/admin/Delivery';
import AdminProducts from './pages/admin/Products';
import AdminSettings from './pages/admin/Settings';
import AdminReviews from './pages/admin/Reviews';
import AdminContactMessages from './pages/admin/ContactMessages';
import AdminOffers from './pages/admin/Offers';

const socket = io();

const PrivateRoute = ({ children, roles }: { children: React.ReactNode; roles?: string[] }) => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/" />;
  
  return <>{children}</>;
};

function App() {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(initializeLocation());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      socket.emit('joinUser', user.id);
      
      socket.on('orderNotification', (data) => {
        toast.success(data.message, {
          duration: 5000,
          position: 'top-right',
          style: {
            borderRadius: '1rem',
            background: '#fff',
            color: '#1a1a1a',
            fontWeight: 'bold',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          },
        });
      });
    }

    return () => {
      socket.off('orderNotification');
    };
  }, [isAuthenticated, user]);

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
        <Toaster />
        <LocationModal />
        <Routes>
          {/* Admin Routes with separate layout */}
          <Route path="/admin" element={
            <PrivateRoute roles={['admin']}>
              <AdminLayout />
            </PrivateRoute>
          }>
            <Route index element={<Navigate to="/admin/analytics" />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="delivery" element={<AdminDelivery />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="contact-messages" element={<AdminContactMessages />} />
            <Route path="offers" element={<AdminOffers />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Main App Routes */}
          <Route path="*" element={
            <>
              <Navbar />
              <main className="pb-20 md:pb-0">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/menu" element={<Menu />} />
                  <Route path="/product/:id" element={<ProductDetails />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password/:token" element={<ResetPassword />} />
                  
                  <Route path="/profile" element={
                    <PrivateRoute>
                      <Profile />
                    </PrivateRoute>
                  } />

                  <Route path="/checkout" element={
                    <PrivateRoute>
                      <Checkout />
                    </PrivateRoute>
                  } />
                  
                  <Route path="/order-tracking/:id" element={
                    <PrivateRoute>
                      <OrderTracking />
                    </PrivateRoute>
                  } />

                  <Route path="/delivery" element={
                    <PrivateRoute roles={['delivery']}>
                      <DeliveryDashboard />
                    </PrivateRoute>
                  } />

                  <Route path="/sitemap" element={<Sitemap />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
              <Footer />
              <BottomNav />
              <WhatsAppButton />
            </>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
