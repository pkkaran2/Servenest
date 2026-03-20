import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { logout } from '../redux/slices/authSlice';
import { toggleModal } from '../redux/slices/locationSlice';
import { 
  ShoppingCart, 
  User, 
  Search, 
  Menu as MenuIcon, 
  X, 
  MapPin, 
  ChevronDown,
  Home,
  Utensils,
  Info,
  LogOut,
  LayoutDashboard,
  Truck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const { items } = useSelector((state: RootState) => state.cart);
  const { currentLocation } = useSelector((state: RootState) => state.location);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/menu?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsMenuOpen(false);
    }
  };

  const navLinks = [
    { to: '/', label: 'Home', icon: <Home size={18} /> },
    { to: '/menu', label: 'Menu', icon: <Utensils size={18} /> },
  ];

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? 'py-3 px-4 md:px-8' 
          : 'py-5 px-4 md:px-8'
      }`}
    >
      <div 
        className={`max-w-7xl mx-auto transition-all duration-500 rounded-[2rem] ${
          isScrolled 
            ? 'bg-white/70 backdrop-blur-xl border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.08)] px-6 py-3' 
            : 'bg-white/40 backdrop-blur-md border border-white/10 px-6 py-4'
        }`}
      >
        <div className="flex justify-between items-center">
          {/* Logo & Location */}
          <div className="flex items-center space-x-6">
            <Link to="/" className="flex items-center space-x-3 group">
              <motion.div 
                whileHover={{ rotate: 12, scale: 1.1 }}
                className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20"
              >
                <span className="text-white font-black text-xl">S</span>
              </motion.div>
              <span className="text-2xl font-black tracking-tighter text-gray-900 hidden sm:block">
                Serve<span className="text-orange-600">Nest</span>
              </span>
            </Link>

            {/* Location - Desktop */}
            <button 
              onClick={() => dispatch(toggleModal())}
              className="hidden md:flex items-center space-x-3 text-gray-500 hover:text-orange-600 transition-all bg-white/50 hover:bg-white px-4 py-2 rounded-2xl border border-white/40 group"
            >
              <div className="w-8 h-8 bg-orange-50 rounded-xl flex items-center justify-center shadow-sm group-hover:bg-orange-500 group-hover:text-white transition-all">
                <MapPin size={16} className="transition-colors" />
              </div>
              <div className="text-left">
                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 leading-none mb-1">Deliver to</p>
                <div className="flex items-center space-x-1">
                  <span className="text-sm font-black text-gray-900 truncate max-w-[100px]">{currentLocation}</span>
                  <ChevronDown size={12} className="text-gray-400 group-hover:text-orange-500 transition-colors" />
                </div>
              </div>
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            <div className="flex items-center space-x-6">
              {navLinks.map((link) => (
                <Link 
                  key={link.to}
                  to={link.to} 
                  className={`text-sm font-black uppercase tracking-widest transition-all hover:text-orange-600 ${
                    location.pathname === link.to ? 'text-orange-600' : 'text-gray-500'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <form onSubmit={handleSearch} className="relative group">
              <input
                type="text"
                placeholder="Search cravings..."
                className="w-48 xl:w-64 bg-white/50 border border-white/40 rounded-2xl py-2.5 pl-10 pr-4 focus:ring-4 focus:ring-orange-500/10 focus:bg-white focus:w-64 xl:focus:w-80 transition-all text-sm font-bold"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-3.5 top-3 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={16} />
            </form>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2 md:space-x-4">
            {isAuthenticated && <NotificationBell />}

            <Link to="/cart" className="relative p-2.5 text-gray-500 hover:bg-white rounded-2xl transition-all group">
              <ShoppingCart size={22} className="group-hover:scale-110 transition-transform" />
              {cartCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1 right-1 bg-orange-600 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white shadow-lg"
                >
                  {cartCount}
                </motion.span>
              )}
            </Link>

            <div className="hidden md:flex items-center border-l border-gray-200/50 pl-4 space-x-3">
              {isAuthenticated ? (
                <div className="flex items-center space-x-3">
                  <Link to="/profile" className="flex items-center space-x-3 group bg-white/50 hover:bg-white px-3 py-1.5 rounded-2xl border border-white/40 transition-all">
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl flex items-center justify-center text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-all shadow-sm">
                      <User size={16} />
                    </div>
                    <div className="hidden xl:block">
                      <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest leading-none mb-1">Account</p>
                      <p className="text-xs font-black text-gray-900 leading-none">{user?.name.split(' ')[0]}</p>
                    </div>
                  </Link>
                  
                  <div className="flex items-center space-x-2">
                    {user?.role === 'admin' && (
                      <Link 
                        to="/admin" 
                        className="p-2.5 text-orange-600 hover:bg-orange-50 rounded-2xl transition-all"
                        title="Admin Dashboard"
                      >
                        <LayoutDashboard size={20} />
                      </Link>
                    )}
                    {user?.role === 'delivery' && (
                      <Link 
                        to="/delivery" 
                        className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-2xl transition-all"
                        title="Delivery Dashboard"
                      >
                        <Truck size={20} />
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"
                      title="Logout"
                    >
                      <LogOut size={20} />
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="bg-gray-900 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-500/20 transition-all active:scale-95"
                >
                  Sign In
                </Link>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden w-11 h-11 flex items-center justify-center text-gray-500 bg-white/50 rounded-2xl border border-white/40 active:scale-90 transition-all"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={22} /> : <MenuIcon size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[-1]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="p-6 flex justify-between items-center border-b border-gray-50">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-orange-600 rounded-xl flex items-center justify-center text-white font-black">S</div>
                  <span className="font-black tracking-tighter text-xl">ServeNest</span>
                </div>
                <button 
                  onClick={() => setIsMenuOpen(false)}
                  className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-xl text-gray-400"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                {/* Mobile Location */}
                <button 
                  onClick={() => {
                    dispatch(toggleModal());
                    setIsMenuOpen(false);
                  }}
                  className="w-full flex items-center space-x-4 p-5 bg-orange-50 rounded-[2rem] border border-orange-100 group active:scale-95 transition-all"
                >
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                    <MapPin size={24} className="text-orange-500" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-orange-400 leading-none mb-1.5">Deliver to</p>
                    <p className="text-sm font-black text-gray-900 line-clamp-1">{currentLocation}</p>
                  </div>
                  <ChevronDown size={18} className="text-orange-300" />
                </button>

                {/* Mobile Search */}
                <form onSubmit={handleSearch} className="relative">
                  <input
                    type="text"
                    placeholder="What are you craving?"
                    className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-orange-500/20 transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Search className="absolute left-4 top-4 text-gray-400" size={20} />
                </form>

                {/* Navigation Links */}
                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2 mb-4">Explore</p>
                  {navLinks.map((link) => (
                    <Link 
                      key={link.to}
                      to={link.to} 
                      className={`flex items-center space-x-4 p-4 rounded-2xl font-black transition-all ${
                        location.pathname === link.to 
                          ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' 
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {link.icon}
                      <span>{link.label}</span>
                    </Link>
                  ))}
                  <Link 
                    to="/cart" 
                    className="flex items-center justify-between p-4 rounded-2xl font-black text-gray-600 hover:bg-gray-50 transition-all"
                  >
                    <div className="flex items-center space-x-4">
                      <ShoppingCart size={18} />
                      <span>My Cart</span>
                    </div>
                    {cartCount > 0 && (
                      <span className="bg-orange-600 text-white text-[10px] px-2 py-1 rounded-lg">{cartCount} items</span>
                    )}
                  </Link>
                </div>

                {/* Account Section */}
                <div className="pt-4 border-t border-gray-50">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2 mb-4">Account</p>
                  {isAuthenticated ? (
                    <div className="space-y-2">
                      <Link 
                        to="/profile" 
                        className="flex items-center space-x-4 p-4 rounded-2xl font-black text-gray-600 hover:bg-gray-50 transition-all"
                      >
                        <User size={18} />
                        <span>Profile Settings</span>
                      </Link>
                      {user?.role === 'admin' && (
                        <Link 
                          to="/admin" 
                          className="flex items-center space-x-4 p-4 rounded-2xl font-black text-orange-600 hover:bg-orange-50 transition-all"
                        >
                          <LayoutDashboard size={18} />
                          <span>Admin Dashboard</span>
                        </Link>
                      )}
                      <button 
                        onClick={handleLogout}
                        className="flex items-center space-x-4 p-4 w-full text-left rounded-2xl font-black text-red-600 hover:bg-red-50 transition-all"
                      >
                        <LogOut size={18} />
                        <span>Logout</span>
                      </button>
                    </div>
                  ) : (
                    <Link 
                      to="/login" 
                      className="flex items-center justify-center space-x-2 w-full bg-gray-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs active:scale-95 transition-all"
                    >
                      <span>Sign In</span>
                    </Link>
                  )}
                </div>
              </div>

              <div className="p-6 bg-gray-50/50 border-t border-gray-50">
                <div className="flex items-center space-x-3 text-gray-400">
                  <Info size={16} />
                  <p className="text-[10px] font-bold uppercase tracking-widest">Need help? Contact Support</p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
