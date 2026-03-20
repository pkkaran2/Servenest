import React, { useEffect, useState, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { toggleModal } from '../redux/slices/locationSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { 
  ShoppingBag, 
  ArrowRight, 
  Star, 
  Clock, 
  ShieldCheck, 
  Zap, 
  MapPin, 
  ChevronDown, 
  Eye,
  Utensils,
  Truck,
  Heart,
  Smartphone,
  CheckCircle2,
  Quote,
  Flame,
  Timer,
  Percent,
  Gift,
  Sparkles,
  Award,
  Users,
  TrendingUp,
  Coffee,
  Pizza,
  Sandwich,
  IceCream,
  Soup,
  ChevronRight,
  Play,
  Info,
  Phone,
  Mail,
  Instagram,
  Facebook,
  Twitter,
  Youtube,
  Sun,
  Moon,
  Cloud,
  Wind,
  Droplets,
  Thermometer
} from 'lucide-react';
import api from '../services/api';

// SEO Head Component
const SEOHead = () => {
  React.useEffect(() => {
    // Update meta tags for SEO
    document.title = "ServeNest - Best Food Delivery in Bhubaneswar | Order Online";
    
    // Meta description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', 'Order authentic Odia food, biryani, street food and more in Bhubaneswar. Fast delivery from top restaurants in Patia, Saheed Nagar. Get 30-min delivery, exclusive offers!');
    
    // Meta keywords
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.setAttribute('name', 'keywords');
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.setAttribute('content', 'food delivery Bhubaneswar, Odia food online, order food Patia, best restaurants Bhubaneswar, online food ordering, ServeNest');
    
    // Open Graph tags
    const ogTags = [
      { property: 'og:title', content: 'ServeNest - Food Delivery in Bhubaneswar' },
      { property: 'og:description', content: 'Delicious food delivered fast in Bhubaneswar. Order now!' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: window.location.origin },
      { property: 'og:image', content: '/og-image.jpg' }
    ];
    
    ogTags.forEach(tag => {
      let meta = document.querySelector(`meta[property="${tag.property}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('property', tag.property);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', tag.content);
    });
  }, []);

  return null;
};

// Mobile Responsive Wrapper
const MobileWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="max-w-[100vw] overflow-x-hidden">
    <div className="px-4 sm:px-6 lg:px-8 md:px-12">
      {children}
    </div>
  </div>
);

// Custom Hook for Intersection Observer
const useInView = (options = {}) => {
  const [isInView, setIsInView] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setIsInView(entry.isIntersecting);
    }, { threshold: 0.1, ...options });

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [ref, options]);

  return [ref, isInView] as const;
};

const Home = () => {
  const { currentLocation } = useSelector((state: RootState) => state.location);
  const dispatch = useDispatch();
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [trendingItems, setTrendingItems] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [weather, setWeather] = useState({ temp: 28, condition: 'Sunny' });
  
  const { scrollYProgress } = useScroll();
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -400]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [1, 0.8, 0.8, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);
  
  const springConfig = { stiffness: 100, damping: 30, restDelta: 0.001 };
  const smoothY1 = useSpring(y1, springConfig);
  const smoothY2 = useSpring(y2, springConfig);

  // Refs for sections
  const [heroRef, heroInView] = useInView();
  const [trendingRef, trendingInView] = useInView();
  const [featuresRef, featuresInView] = useInView();

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [featuredRes, trendingRes, offersRes, restaurantsRes] = await Promise.all([
          api.get('/products'),
          api.get('/products/trending'),
          api.get('/offers'),
          api.get('/restaurants/featured')
        ]);
        setFeaturedProducts(featuredRes.data.slice(0, 8));
        setTrendingItems(trendingRes.data);
        setOffers(offersRes.data);
        setRestaurants(restaurantsRes.data);
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  const categories = [
    { name: 'Traditional Odia', icon: '🍲', iconComponent: Soup, count: '12+ Items', color: 'from-orange-400 to-red-400', bg: 'bg-orange-50' },
    { name: 'Biryani', icon: '🍚', iconComponent: Coffee, count: '8+ Items', color: 'from-blue-400 to-indigo-400', bg: 'bg-blue-50' },
    { name: 'Street Food', icon: '🍢', iconComponent: Sandwich, count: '20+ Items', color: 'from-green-400 to-emerald-400', bg: 'bg-green-50' },
    { name: 'Desserts', icon: '🍰', iconComponent: IceCream, count: '10+ Items', color: 'from-pink-400 to-rose-400', bg: 'bg-pink-50' },
    { name: 'Chinese', icon: '🍜', iconComponent: Pizza, count: '15+ Items', color: 'from-red-400 to-orange-400', bg: 'bg-red-50' },
    { name: 'Beverages', icon: '🥤', iconComponent: Coffee, count: '12+ Items', color: 'from-purple-400 to-violet-400', bg: 'bg-purple-50' },
    { name: 'South Indian', icon: '🥞', iconComponent: Coffee, count: '8+ Items', color: 'from-yellow-400 to-amber-400', bg: 'bg-yellow-50' },
    { name: 'North Indian', icon: '🍛', iconComponent: Soup, count: '14+ Items', color: 'from-teal-400 to-cyan-400', bg: 'bg-teal-50' },
  ];

  const steps = [
    { icon: MapPin, title: 'Set Location', desc: 'Select your delivery area in Bhubaneswar.', color: 'orange', gradient: 'from-orange-500 to-red-500' },
    { icon: Utensils, title: 'Choose Dish', desc: 'Browse our curated menu of local favorites.', color: 'blue', gradient: 'from-blue-500 to-cyan-500' },
    { icon: Truck, title: 'Fast Delivery', desc: 'Get your food hot and fresh in 30 minutes.', color: 'green', gradient: 'from-green-500 to-emerald-500' },
    { icon: Heart, title: 'Enjoy Meal', desc: 'Savor the authentic flavors of Odisha.', color: 'pink', gradient: 'from-pink-500 to-rose-500' },
  ];

  const testimonials = [
    { name: 'Rahul Mohanty', role: 'Food Blogger', text: 'The Dalma here tastes exactly like home. Best Odia food delivery in Patia!', rating: 5, avatar: 'https://i.pravatar.cc/150?img=12', location: 'Patia' },
    { name: 'Sasmita Jena', role: 'Software Engineer', text: 'Super fast delivery even during peak hours. The Dahi Bara is a must-try!', rating: 5, avatar: 'https://i.pravatar.cc/150?img=25', location: 'Saheed Nagar' },
    { name: 'Amit Kumar', role: 'Restaurant Owner', text: 'Partnering with ServeNest has doubled our business. Great platform!', rating: 5, avatar: 'https://i.pravatar.cc/150?img=32', location: 'Old Town' },
    { name: 'Priyanka Dash', role: 'Food Critic', text: 'Impressive variety and quality. The packaging keeps food hot for hours.', rating: 5, avatar: 'https://i.pravatar.cc/150?img=47', location: 'Kalinga Nagar' },
  ];

  const features = [
    { icon: Zap, title: '30-Min Delivery', desc: 'Lightning fast delivery guaranteed', color: 'yellow', bg: 'bg-yellow-100', iconColor: 'text-yellow-600' },
    { icon: ShieldCheck, title: '100% Hygiene', desc: 'Sanitized packaging & contactless', color: 'green', bg: 'bg-green-100', iconColor: 'text-green-600' },
    { icon: Clock, title: '24/7 Service', desc: 'Order anytime, day or night', color: 'blue', bg: 'bg-blue-100', iconColor: 'text-blue-600' },
    { icon: Award, title: 'Best in Town', desc: 'Award-winning restaurants', color: 'purple', bg: 'bg-purple-100', iconColor: 'text-purple-600' },
  ];

  const stats = [
    { label: 'Happy Customers', value: '50k+', icon: Users, suffix: 'customers' },
    { label: 'Restaurants', value: '200+', icon: Utensils, suffix: 'partners' },
    { label: 'Daily Orders', value: '1.2k+', icon: ShoppingBag, suffix: 'orders' },
    { label: 'Delivery Time', value: '30', icon: Clock, suffix: 'mins avg' },
    { label: '5-Star Reviews', value: '4.9', icon: Star, suffix: 'rating' },
    { label: 'Cities', value: '5', icon: MapPin, suffix: 'locations' },
  ];

  const blogPosts = [
    { title: 'Top 10 Odia Dishes You Must Try', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38', readTime: '5 min', category: 'Food Guide' },
    { title: 'Bhubaneswar Street Food Guide 2024', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1', readTime: '8 min', category: 'Local Guide' },
    { title: 'How We Ensure Food Safety', image: 'https://images.unsplash.com/photo-1576866209830-589e1bfbaa4d', readTime: '4 min', category: 'Safety' },
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <SEOHead />
      
      {/* Scroll to Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-50 bg-gradient-to-r from-orange-600 to-red-600 text-white p-4 rounded-2xl shadow-2xl hover:shadow-orange-200 transition-all duration-300 md:flex items-center justify-center hidden"
          >
            <ChevronRight size={24} className="rotate-[-90deg]" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Weather Widget */}
      <motion.div
        initial={{ x: 100 }}
        animate={{ x: 0 }}
        className="fixed top-32 right-0 z-40 bg-white/90 backdrop-blur-md p-4 rounded-l-2xl shadow-2xl border border-r-0 border-gray-200 hidden lg:block"
      >
        <div className="flex items-center space-x-3">
          <Sun className="text-yellow-500" size={24} />
          <div>
            <p className="text-xs font-black text-gray-400 uppercase">Bhubaneswar</p>
            <p className="text-lg font-black text-gray-900">{weather.temp}°C</p>
          </div>
        </div>
      </motion.div>

      {/* Advanced Hero Section */}
      <section ref={heroRef} className="relative min-h-screen flex items-center pt-20 pb-32 overflow-hidden bg-gradient-to-b from-white via-orange-50/30 to-white">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <motion.div 
            style={{ y: smoothY1 }}
            className="absolute top-20 right-[-10%] w-[40rem] h-[40rem] bg-gradient-to-r from-orange-200 to-red-200 rounded-full blur-[120px] opacity-30"
          />
          <motion.div 
            style={{ y: smoothY2 }}
            className="absolute bottom-[-10%] left-[-5%] w-[30rem] h-[30rem] bg-gradient-to-r from-red-200 to-pink-200 rounded-full blur-[100px] opacity-30"
          />
          
          {/* Floating Particles */}
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-orange-400/20 rounded-full"
              initial={{ 
                x: Math.random() * window.innerWidth, 
                y: Math.random() * window.innerHeight 
              }}
              animate={{
                y: [null, -30, 30, -30],
                x: [null, 30, -30, 30],
              }}
              transition={{
                duration: 10 + Math.random() * 10,
                repeat: Infinity,
                repeatType: 'reverse',
              }}
            />
          ))}
          
          {/* Floating Food Icons */}
          <motion.div 
            animate={{ y: [0, -40, 0], rotate: [0, 20, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[15%] left-[10%] text-orange-200/30 hidden lg:block"
          >
            <Utensils size={120} />
          </motion.div>
          <motion.div 
            animate={{ y: [0, 50, 0], rotate: [0, -15, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-[20%] right-[15%] text-red-200/30 hidden lg:block"
          >
            <Truck size={100} />
          </motion.div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-8 md:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -100 }}
              animate={heroInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 1, type: 'spring' }}
            >
              {/* Live Status Badge */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center space-x-3 bg-white/80 backdrop-blur-sm border border-orange-100 px-4 py-2 sm:px-5 sm:py-2.5 rounded-full mb-6 sm:mb-8 shadow-lg"
              >
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-600"></span>
                </span>
                <span className="text-orange-600 font-black text-[10px] sm:text-xs tracking-[0.2em] uppercase">Live • 120+ Orders Now</span>
              </motion.div>

              <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black text-gray-900 leading-[1.1] mb-6 sm:mb-8 tracking-tighter">
                Taste the <br />
                <span className="relative inline-block">
                  Tradition
                  <motion.svg 
                    animate={{ pathLength: [0, 1] }}
                    transition={{ duration: 2, delay: 1 }}
                    className="absolute -bottom-2 left-0 w-full h-4 text-orange-400" 
                    viewBox="0 0 100 10" 
                    preserveAspectRatio="none"
                  >
                    <path d="M0 5 Q 25 0, 50 5 T 100 5" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
                  </motion.svg>
                </span>
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-red-600 to-orange-600 bg-[length:200%_auto] animate-gradient-x">
                  Delivered.
                </span>
              </h1>

              <p className="text-base sm:text-lg md:text-xl text-gray-500 mb-8 sm:mb-12 max-w-lg leading-relaxed font-medium">
                From the legendary Dalma to the sweet Chhena Poda, explore the best flavors of Odisha delivered right to your doorstep in 30 minutes.
              </p>

              {/* Advanced Location Picker */}
              <div className="mb-8 sm:mb-12">
                <div className="relative max-w-md group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-orange-600 to-red-600 rounded-[2rem] sm:rounded-[2.5rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                  <button 
                    onClick={() => dispatch(toggleModal())}
                    className="relative flex items-center space-x-3 sm:space-x-5 p-4 sm:p-5 bg-white rounded-2xl sm:rounded-[2rem] border border-gray-100 shadow-2xl hover:border-orange-200 transition-all w-full"
                  >
                    <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl sm:rounded-2xl flex items-center justify-center text-orange-600 group-hover:bg-gradient-to-br group-hover:from-orange-600 group-hover:to-red-600 group-hover:text-white transition-all shadow-inner">
                      <MapPin size={24} className="sm:w-7 sm:h-7" />
                    </div>
                    <div className="text-left flex-1">
                      <p className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest text-gray-400 leading-none mb-1 sm:mb-2">Delivery Location</p>
                      <p className="text-base sm:text-lg font-black text-gray-900 line-clamp-1">{currentLocation === 'Select Location' ? '📍 Where are you?' : currentLocation}</p>
                    </div>
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-50 rounded-lg sm:rounded-xl flex items-center justify-center text-gray-300 group-hover:text-orange-500 transition-colors">
                      <ChevronDown size={16} className="sm:w-5 sm:h-5" />
                    </div>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-start sm:items-center">
                <Link
                  to="/menu"
                  className="w-full sm:w-auto bg-gradient-to-r from-gray-900 to-gray-800 text-white px-8 sm:px-12 py-4 sm:py-6 rounded-2xl sm:rounded-[2rem] font-black text-base sm:text-lg hover:from-orange-600 hover:to-red-600 transition-all shadow-2xl shadow-gray-200 hover:shadow-orange-200 flex items-center justify-center group relative overflow-hidden"
                >
                  <span className="relative z-10">Start Ordering</span>
                  <ArrowRight className="ml-2 sm:ml-3 group-hover:translate-x-2 transition-transform relative z-10" size={18} />
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-r from-orange-600 to-red-600"
                    initial={{ x: '-100%' }}
                    whileHover={{ x: 0 }}
                    transition={{ duration: 0.5 }}
                  />
                </Link>
                
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="flex -space-x-3 sm:-space-x-4">
                    {[1, 2, 3, 4].map(i => (
                      <motion.img 
                        key={i} 
                        whileHover={{ y: -5, scale: 1.1 }}
                        src={`https://i.pravatar.cc/100?img=${i+15}`} 
                        className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full border-2 sm:border-3 md:border-4 border-white shadow-lg" 
                        alt="User" 
                      />
                    ))}
                  </div>
                  <div>
                    <div className="flex text-orange-400 mb-0.5 sm:mb-1">
                      {[1, 2, 3, 4, 5].map(i => <Star key={i} size={12} className="sm:w-3 sm:h-3" fill="currentColor" />)}
                    </div>
                    <p className="text-[8px] sm:text-[10px] font-black text-gray-900 uppercase tracking-widest">10k+ Reviews</p>
                  </div>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="mt-8 sm:mt-12 flex flex-wrap gap-4 sm:gap-8">
                {['Secure Payment', 'Live Tracking', '24/7 Support'].map((badge, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="flex items-center space-x-2"
                  >
                    <CheckCircle2 size={16} className="text-green-500" />
                    <span className="text-xs sm:text-sm font-black text-gray-600">{badge}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
              animate={heroInView ? { opacity: 1, scale: 1, rotate: 0 } : {}}
              transition={{ duration: 1, type: 'spring' }}
              className="relative mt-8 lg:mt-0"
            >
              {/* Decorative Elements */}
              <div className="absolute -top-10 -left-10 w-32 h-32 sm:w-48 sm:h-48 lg:w-64 lg:h-64 bg-orange-100 rounded-full mix-blend-multiply filter blur-2xl sm:blur-3xl opacity-70 animate-blob" />
              <div className="absolute -bottom-10 -right-10 w-32 h-32 sm:w-48 sm:h-48 lg:w-64 lg:h-64 bg-red-100 rounded-full mix-blend-multiply filter blur-2xl sm:blur-3xl opacity-70 animate-blob animation-delay-2000" />
              
              <div className="relative z-10 rounded-3xl sm:rounded-[3rem] lg:rounded-[4rem] overflow-hidden shadow-[0_32px_64px_-15px_rgba(0,0,0,0.2)] border-4 sm:border-8 lg:border-[12px] border-white group">
                <img
                  src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1000&q=80"
                  alt="Delicious Food Spread"
                  className="w-full h-[300px] sm:h-[400px] lg:h-[600px] object-cover group-hover:scale-110 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                
                {/* Image Overlay Text */}
                <div className="absolute bottom-4 sm:bottom-8 left-4 sm:left-8 text-white">
                  <p className="text-xs sm:text-sm font-black uppercase tracking-widest mb-1 sm:mb-2">Featured Dish</p>
                  <h3 className="text-lg sm:text-2xl lg:text-3xl font-black">Authentic Odia Thali</h3>
                </div>
              </div>

              {/* Floating Status Cards */}
              <motion.div
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -top-5 -right-5 sm:-top-10 sm:-right-10 bg-white/90 backdrop-blur-md p-4 sm:p-6 rounded-2xl sm:rounded-[2.5rem] shadow-2xl z-20 hidden md:block border border-white"
              >
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl sm:rounded-2xl flex items-center justify-center text-green-600 shadow-inner">
                    <Zap size={20} className="sm:w-7 sm:h-7" />
                  </div>
                  <div>
                    <p className="text-[8px] sm:text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none mb-1 sm:mb-2">Delivery Time</p>
                    <p className="text-base sm:text-xl font-black text-gray-900">24 Mins</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 15, 0] }}
                transition={{ duration: 5, repeat: Infinity, delay: 1 }}
                className="absolute -bottom-5 -left-5 sm:bottom-10 sm:-left-16 bg-white/90 backdrop-blur-md p-4 sm:p-6 rounded-2xl sm:rounded-[2.5rem] shadow-2xl z-20 hidden md:block border border-white"
              >
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl sm:rounded-2xl flex items-center justify-center text-orange-600 shadow-inner">
                    <Heart size={20} className="sm:w-7 sm:h-7" fill="currentColor" />
                  </div>
                  <div>
                    <p className="text-[8px] sm:text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none mb-1 sm:mb-2">Popularity</p>
                    <p className="text-base sm:text-xl font-black text-gray-900">4.9/5 Rating</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Animated Curve Divider */}
        <div className="absolute bottom-0 left-0 right-0 h-24 sm:h-32 bg-gradient-to-t from-white to-transparent pointer-events-none">
          <svg className="absolute bottom-0 w-full h-full text-white" viewBox="0 0 1440 320" preserveAspectRatio="none">
            <path fill="currentColor" d="M0,160L48,176C96,192,192,224,288,224C384,224,480,192,576,165.3C672,139,768,117,864,128C960,139,1056,181,1152,197.3C1248,213,1344,203,1392,197.3L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
          </svg>
        </div>
      </section>

      {/* Features Strip */}
      <section className="py-12 sm:py-16 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8">
            {features.map((feature, i) => {
              const IconComponent = feature.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center group"
                >
                  <div className={`w-12 h-12 sm:w-16 sm:h-16 ${feature.bg} rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform`}>
                    <IconComponent className={`w-6 h-6 sm:w-8 sm:h-8 ${feature.iconColor}`} />
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-gray-900 mb-1">{feature.title}</h3>
                  <p className="text-xs text-gray-500 font-medium">{feature.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Stats Counter */}
      <section ref={featuresRef} className="py-16 sm:py-24 bg-gradient-to-br from-orange-600 to-red-600 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={featuresInView ? { opacity: 1, y: 0 } : {}}
            className="text-center text-white mb-12"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mb-4">ServeNest in Numbers</h2>
            <p className="text-orange-100 text-lg max-w-2xl mx-auto">Delivering happiness across Bhubaneswar</p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-8">
            {stats.map((stat, i) => {
              const IconComponent = stat.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={featuresInView ? { opacity: 1, scale: 1 } : {}}
                  transition={{ delay: i * 0.1 }}
                  className="text-center group"
                >
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/10 backdrop-blur rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform border border-white/20">
                    <IconComponent className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                  </div>
                  <div className="text-xl sm:text-2xl md:text-3xl font-black text-white mb-1">{stat.value}</div>
                  <p className="text-[10px] sm:text-xs text-orange-100 font-black uppercase tracking-widest">{stat.label}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trending Now Section */}
      <section ref={trendingRef} className="py-16 sm:py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 sm:mb-12 gap-4">
            <div>
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={trendingInView ? { opacity: 1, x: 0 } : {}}
                className="flex items-center space-x-2 text-orange-600 font-black text-xs uppercase tracking-widest mb-2"
              >
                <Flame size={16} className="animate-pulse" />
                <span>Hot Picks</span>
              </motion.div>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900">Trending <span className="text-orange-600">Now</span></h2>
            </div>
            
            {/* Category Tabs */}
            <div className="flex overflow-x-auto pb-2 sm:pb-0 gap-2 w-full sm:w-auto">
              {['All', 'Biryani', 'Street Food', 'Desserts'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab.toLowerCase())}
                  className={`px-4 py-2 rounded-xl font-black text-xs whitespace-nowrap transition-all ${
                    activeTab === tab.toLowerCase()
                      ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg shadow-orange-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex overflow-x-auto pb-8 gap-4 sm:gap-6 no-scrollbar -mx-4 px-4">
            {trendingItems.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="min-w-[240px] sm:min-w-[280px] md:min-w-[320px] bg-gradient-to-br from-gray-50 to-white rounded-2xl sm:rounded-[2.5rem] p-3 sm:p-4 group hover:bg-white hover:shadow-2xl transition-all duration-500 border border-transparent hover:border-orange-100 relative"
              >
                <Link to={`/product/${item.id}`} className="relative aspect-[4/3] rounded-xl sm:rounded-2xl overflow-hidden mb-3 sm:mb-4 block">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-gradient-to-r from-orange-600 to-red-600 text-white text-[8px] sm:text-[10px] font-black px-2 sm:px-3 py-1 rounded-full uppercase tracking-widest shadow-lg">
                    {item.salesCount > 10 ? '🔥 Best Seller' : '📈 Trending'}
                  </div>
                  
                  {/* Quick View Button */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button className="bg-white text-gray-900 px-4 py-2 rounded-xl font-black text-xs flex items-center space-x-2">
                      <Eye size={14} />
                      <span>Quick View</span>
                    </button>
                  </div>
                </Link>
                
                <div className="flex justify-between items-start mb-2">
                  <Link to={`/product/${item.id}`}>
                    <h3 className="font-black text-gray-900 text-sm sm:text-base md:text-lg leading-tight group-hover:text-orange-600 transition-colors line-clamp-1">{item.name}</h3>
                  </Link>
                  <div className="flex items-center space-x-1 bg-orange-50 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg">
                    <Star size={10} className="sm:w-3 sm:h-3 text-orange-500 fill-orange-500" />
                    <span className="text-[10px] sm:text-xs font-black text-gray-900">{item.averageRating?.toFixed(1) || '4.5'}</span>
                  </div>
                </div>
                
                <p className="text-xs text-gray-500 mb-3 line-clamp-2">{item.description || 'Delicious authentic flavor'}</p>
                
                <div className="flex items-center justify-between mt-3 sm:mt-4">
                  <div>
                    <p className="text-xs text-gray-400 line-through">₹{item.originalPrice || item.price + 50}</p>
                    <p className="text-lg sm:text-xl font-black text-gray-900">₹{item.price}</p>
                  </div>
                  <motion.button 
                    whileTap={{ scale: 0.9 }}
                    onClick={() => dispatch(addToCart(item))}
                    className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-lg sm:rounded-xl flex items-center justify-center hover:from-orange-600 hover:to-red-600 transition-all shadow-lg"
                  >
                    <ShoppingBag size={14} className="sm:w-4 sm:h-4" />
                  </motion.button>
                </div>
                
                {/* Delivery Time Badge */}
                <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-[8px] sm:text-[10px] font-black shadow-lg">
                  ⏱️ {item.deliveryTime || '25'} min
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Flash Deals Section - Mobile Optimized */}
      {offers.filter(o => o.type === 'flash').map((offer) => (
        <section key={offer.id} className="py-16 sm:py-24 bg-gradient-to-br from-orange-50 to-red-50 relative overflow-hidden">
          <div className="absolute inset-0 opacity-5 pointer-events-none">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute top-10 left-10"
            >
              <Percent size={80} className="sm:size-120" />
            </motion.div>
            <motion.div 
              animate={{ rotate: -360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute bottom-10 right-10"
            >
              <Percent size={80} className="sm:size-120" />
            </motion.div>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 relative z-10">
            <div className="bg-white rounded-3xl sm:rounded-[3rem] p-6 sm:p-8 md:p-16 shadow-2xl shadow-orange-200/50 border border-orange-100">
              <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                <div className="order-2 lg:order-1">
                  <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-orange-100 to-red-100 text-orange-600 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest mb-4 sm:mb-6">
                    <Timer size={14} className="sm:w-4 sm:h-4 animate-pulse" />
                    <span>Limited Time Offer</span>
                  </div>
                  
                  <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-4 sm:mb-6 leading-tight">
                    {offer.title}
                  </h2>
                  
                  <p className="text-gray-500 text-sm sm:text-base md:text-lg font-medium mb-6 sm:mb-10">
                    {offer.description}. Use code <span className="bg-gradient-to-r from-orange-600 to-red-600 text-white px-2 sm:px-3 py-1 rounded-lg font-black text-sm">{offer.code}</span> at checkout.
                  </p>
                  
                  {/* Countdown Timer */}
                  <div className="flex flex-wrap items-center gap-4 sm:gap-6 mb-6 sm:mb-8">
                    <div className="text-center">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-xl sm:rounded-2xl flex items-center justify-center text-xl sm:text-2xl font-black mb-1 sm:mb-2">02</div>
                      <p className="text-[8px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest">Hours</p>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-gray-900">:</div>
                    <div className="text-center">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-xl sm:rounded-2xl flex items-center justify-center text-xl sm:text-2xl font-black mb-1 sm:mb-2">45</div>
                      <p className="text-[8px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest">Mins</p>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-gray-900">:</div>
                    <div className="text-center">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-xl sm:rounded-2xl flex items-center justify-center text-xl sm:text-2xl font-black mb-1 sm:mb-2">12</div>
                      <p className="text-[8px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest">Secs</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-4">
                    <button className="bg-gradient-to-r from-gray-900 to-gray-800 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-black text-sm hover:from-orange-600 hover:to-red-600 transition-all shadow-2xl flex items-center">
                      Grab the Deal <ArrowRight size={16} className="ml-2" />
                    </button>
                    <span className="text-xs sm:text-sm text-gray-500 font-medium flex items-center">
                      <Gift size={16} className="mr-2" />
                      Limited stock available
                    </span>
                  </div>
                </div>
                
                <div className="relative order-1 lg:order-2">
                  <motion.div
                    animate={{ rotate: [0, 5, 0, -5, 0] }}
                    transition={{ duration: 10, repeat: Infinity }}
                    className="relative z-10 rounded-2xl sm:rounded-[3rem] overflow-hidden shadow-2xl"
                  >
                    <img src={offer.imageUrl} alt={offer.title} className="w-full h-[250px] sm:h-[350px] lg:h-[400px] object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-orange-600/80 via-orange-600/20 to-transparent" />
                    <div className="absolute bottom-4 sm:bottom-8 left-4 sm:left-8 text-white">
                      <p className="text-xs sm:text-sm font-black uppercase tracking-widest mb-1 sm:mb-2">Flash Deal</p>
                      <h3 className="text-xl sm:text-2xl lg:text-3xl font-black">{offer.title}</h3>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    animate={{ rotate: [0, 10, 0, -10, 0] }}
                    transition={{ duration: 5, repeat: Infinity }}
                    className="absolute -top-3 -right-3 sm:-top-6 sm:-right-6 w-16 h-16 sm:w-24 sm:h-24 bg-gradient-to-br from-red-600 to-orange-600 text-white rounded-full flex flex-col items-center justify-center shadow-2xl z-20 rotate-12 border-4 border-white"
                  >
                    <span className="text-[8px] sm:text-xs font-black uppercase">Save</span>
                    <span className="text-lg sm:text-2xl font-black">{offer.discountPercentage ? `${offer.discountPercentage}%` : `₹${offer.discountAmount}`}</span>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* How it Works Section - Mobile Optimized */}
      <section className="py-16 sm:py-32 relative overflow-hidden bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-12 sm:mb-24">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center space-x-2 bg-orange-100 text-orange-600 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-4"
            >
              <Sparkles size={16} />
              <span>Simple Process</span>
            </motion.div>
            
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-4 sm:mb-6">
              How it <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">Works</span>
            </h2>
            
            <p className="text-gray-500 max-w-2xl mx-auto text-sm sm:text-base md:text-lg font-medium px-4">
              Getting your favorite food is easier than ever. Just follow these simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 md:gap-12 relative">
            {/* Connecting Line - Hidden on mobile */}
            <div className="absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-orange-200 via-red-200 to-orange-200 hidden lg:block -translate-y-1/2 z-0" />
            
            {steps.map((step, i) => {
              const IconComponent = step.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.2 }}
                  className="relative z-10 flex flex-col items-center text-center group"
                >
                  {/* Step Number */}
                  <div className="absolute -top-3 -right-3 w-8 h-8 bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-full flex items-center justify-center font-black text-sm z-20">
                    {i + 1}
                  </div>
                  
                  <div className={`w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br ${step.gradient} rounded-2xl sm:rounded-[2rem] shadow-2xl flex items-center justify-center mb-6 sm:mb-8 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 relative overflow-hidden`}>
                    <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                    <IconComponent className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                  </div>
                  
                  <h3 className="text-lg sm:text-xl md:text-2xl font-black text-gray-900 mb-2 sm:mb-4">{step.title}</h3>
                  <p className="text-sm sm:text-base text-gray-500 leading-relaxed font-medium max-w-[200px] sm:max-w-none">{step.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Dishes Section - 2 per row on mobile */}
      <section className="py-16 sm:py-32 bg-gray-50/80 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 sm:mb-20 gap-6">
            <div className="max-w-2xl">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex items-center space-x-3 text-orange-600 font-black text-xs uppercase tracking-widest mb-4"
              >
                <div className="w-6 sm:w-8 h-[2px] bg-gradient-to-r from-orange-600 to-red-600" />
                <span>Chef's Choice</span>
              </motion.div>
              
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-4 sm:mb-6 leading-tight">
                Popular <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">Dishes</span>
              </h2>
              
              <p className="text-gray-500 text-sm sm:text-base md:text-lg font-medium">Handpicked favorites from our kitchen to your table, prepared with love and authentic ingredients.</p>
            </div>
            
            <Link 
              to="/menu" 
              className="bg-gradient-to-r from-gray-900 to-gray-800 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm hover:from-orange-600 hover:to-red-600 transition-all shadow-soft flex items-center group w-full sm:w-auto justify-center"
            >
              View Full Menu 
              <ArrowRight size={16} className="ml-2 group-hover:translate-x-2 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-8">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="bg-white rounded-xl sm:rounded-[2rem] p-3 sm:p-4 md:p-6 space-y-3 sm:space-y-4 animate-pulse border border-gray-100">
                  <div className="aspect-square bg-gray-100 rounded-lg sm:rounded-2xl"></div>
                  <div className="h-3 sm:h-4 bg-gray-100 rounded w-2/3"></div>
                  <div className="h-3 sm:h-4 bg-gray-100 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 lg:gap-8">
              {featuredProducts.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="group bg-white rounded-xl sm:rounded-2xl md:rounded-[2rem] p-2 sm:p-3 md:p-4 lg:p-5 border border-gray-100 hover:shadow-2xl hover:shadow-orange-200/20 transition-all duration-500 relative"
                >
                  <Link to={`/product/${product.id}`} className="relative aspect-square overflow-hidden rounded-lg sm:rounded-xl md:rounded-2xl mb-2 sm:mb-3 md:mb-4 lg:mb-6 block">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                    />
                    
                    {/* Rating Badge */}
                    <div className="absolute top-1 sm:top-2 left-1 sm:left-2 md:top-3 md:left-3 bg-white/90 backdrop-blur px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg flex items-center space-x-1 shadow-sm">
                      <Star size={8} className="sm:w-2.5 sm:h-2.5 text-orange-500 fill-orange-500" />
                      <span className="text-[8px] sm:text-[10px] font-black text-gray-900">{product.averageRating?.toFixed(1) || '4.5'}</span>
                    </div>
                    
                    {/* Price Badge */}
                    <div className="absolute bottom-1 sm:bottom-2 right-1 sm:right-2 md:bottom-3 md:right-3 bg-gradient-to-r from-orange-600 to-red-600 text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg text-[8px] sm:text-[10px] md:text-xs font-black shadow-lg">
                      ₹{product.price}
                    </div>
                    
                    {/* Vegetarian Badge */}
                    {product.isVegetarian && (
                      <div className="absolute top-1 sm:top-2 right-1 sm:right-2 md:top-3 md:right-3 bg-green-600 w-3 h-3 sm:w-4 sm:h-4 rounded-full border-2 border-white" />
                    )}
                  </Link>
                  
                  <div className="px-0.5 sm:px-1 md:px-2">
                    <Link to={`/product/${product.id}`}>
                      <h3 className="font-black text-gray-900 text-xs sm:text-sm md:text-base lg:text-lg leading-tight group-hover:text-orange-600 transition-colors line-clamp-1 mb-0.5 sm:mb-1">{product.name}</h3>
                    </Link>
                    
                    <div className="flex items-center space-x-1 sm:space-x-2 mb-1 sm:mb-2 text-[8px] sm:text-[10px] font-black uppercase tracking-widest">
                      <span className="text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-full">{product.category}</span>
                    </div>

                    <div className="flex items-center justify-between mt-1 sm:mt-2">
                      <p className="text-xs sm:text-sm font-black text-gray-500 line-through">₹{product.originalPrice || product.price + 40}</p>
                      <p className="text-xs sm:text-sm md:text-base font-black text-gray-900">₹{product.price}</p>
                    </div>

                    <button
                      onClick={() => dispatch(addToCart(product))}
                      disabled={!product.isAvailable}
                      className={`w-full mt-2 sm:mt-3 py-2 sm:py-2.5 md:py-3 lg:py-4 rounded-lg sm:rounded-xl md:rounded-2xl font-black text-[10px] sm:text-xs md:text-sm transition-all flex items-center justify-center space-x-1 sm:space-x-2 group/btn shadow-lg ${
                        product.isAvailable 
                        ? 'bg-gradient-to-r from-gray-900 to-gray-800 text-white hover:from-orange-600 hover:to-red-600 shadow-gray-200 hover:shadow-orange-200' 
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                      }`}
                    >
                      <ShoppingBag size={12} className="sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 group-hover/btn:scale-110 transition-transform" />
                      <span>{product.isAvailable ? 'Add' : 'Sold Out'}</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
          
          {/* View More Link */}
          <div className="text-center mt-8 sm:mt-12">
            <Link 
              to="/menu" 
              className="inline-flex items-center space-x-2 text-orange-600 font-black text-sm sm:text-base hover:text-orange-700 transition-colors"
            >
              <span>Browse All Items</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Special Offers Section */}
      <section className="py-16 sm:py-24 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12 sm:mb-16">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-red-50 to-orange-50 text-red-600 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-4"
            >
              <Gift size={16} />
              <span>Exclusive Deals</span>
            </motion.div>
            
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-4">Special <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">Offers</span></h2>
            
            <p className="text-gray-500 font-medium text-sm sm:text-base max-w-xl mx-auto px-4">Don't miss out on our limited-time discounts and special combo deals curated just for you.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
            {offers.filter(o => o.type === 'special').map((offer, i) => (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                whileHover={{ y: -5 }}
                className="relative h-[200px] sm:h-[250px] md:h-[300px] rounded-2xl sm:rounded-3xl md:rounded-[3rem] overflow-hidden group cursor-pointer shadow-xl hover:shadow-2xl transition-all duration-500"
              >
                <img src={offer.imageUrl} alt={offer.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent flex flex-col justify-center p-4 sm:p-6 md:p-8 lg:p-12">
                  <span className="text-orange-500 font-black text-[10px] sm:text-xs uppercase tracking-widest mb-2 sm:mb-4">Special Offer</span>
                  <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-black text-white mb-2 sm:mb-4 leading-tight">{offer.title}</h3>
                  <p className="text-gray-300 text-xs sm:text-sm font-medium mb-4 sm:mb-6 md:mb-8 line-clamp-2">{offer.description}</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button className="w-fit bg-gradient-to-r from-orange-600 to-red-600 text-white px-4 sm:px-5 md:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl font-black text-[10px] sm:text-xs uppercase tracking-widest hover:shadow-xl transition-all">
                      Order Now
                    </button>
                    {offer.code && (
                      <span className="bg-white/10 backdrop-blur-md text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg font-black text-[8px] sm:text-xs border border-white/20">
                        CODE: {offer.code}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section - Mobile Grid */}
      <section className="py-16 sm:py-32 bg-gradient-to-b from-gray-50 to-white relative">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12 sm:mb-20">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-4 sm:mb-6">
              Explore <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">Cuisines</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-sm sm:text-base md:text-lg font-medium px-4">
              Discover the wide range of cuisines we offer in Bhubaneswar, from local delicacies to global favorites.
            </p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 lg:gap-8">
            {categories.map((cat, i) => {
              const IconComponent = cat.iconComponent;
              return (
                <motion.div
                  key={i}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className={`${cat.bg} p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl md:rounded-[3rem] text-center transition-all duration-500 cursor-pointer border border-transparent hover:shadow-2xl hover:shadow-gray-200 group`}
                >
                  <div className={`w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-br ${cat.color} rounded-xl sm:rounded-2xl md:rounded-[2rem] flex items-center justify-center mx-auto mb-3 sm:mb-4 md:mb-6 text-2xl sm:text-3xl md:text-4xl shadow-lg group-hover:rotate-12 transition-transform`}>
                    <span>{cat.icon}</span>
                  </div>
                  <h3 className="font-black text-gray-900 text-xs sm:text-sm md:text-base mb-1">{cat.name}</h3>
                  <p className="text-[8px] sm:text-[10px] text-gray-400 font-black uppercase tracking-widest">{cat.count}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 sm:mb-12 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 mb-2">Partner <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">Restaurants</span></h2>
              <p className="text-gray-500 text-sm sm:text-base">Explore top-rated restaurants near you</p>
            </div>
            <Link to="/restaurants" className="text-orange-600 font-black text-sm flex items-center group">
              View All <ArrowRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {restaurants?.map?.((restaurant, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100"
              >
                <div className="relative h-32 sm:h-40 md:h-48">
                  <img src={restaurant.coverImage} alt={restaurant.name} className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-black">
                    ⏱️ {restaurant.deliveryTime} min
                  </div>
                </div>
                <div className="p-4 sm:p-6">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-black text-gray-900 text-base sm:text-lg">{restaurant.name}</h3>
                    <div className="flex items-center space-x-1 bg-green-50 px-2 py-1 rounded-lg">
                      <Star size={12} className="text-green-600 fill-green-600" />
                      <span className="text-xs font-black">{restaurant.rating}</span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-500 mb-3 line-clamp-2">{restaurant.cuisines.join(' • ')}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-400">Min order: ₹{restaurant.minOrder}</p>
                    <button className="text-orange-600 font-black text-xs hover:text-orange-700">View Menu →</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 sm:py-32 bg-gradient-to-br from-gray-900 to-gray-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-600 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-red-600 rounded-full blur-3xl" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-20 items-center">
            <div>
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex items-center space-x-3 text-orange-500 font-black text-xs uppercase tracking-widest mb-4 sm:mb-6"
              >
                <div className="w-6 sm:w-8 h-[2px] bg-gradient-to-r from-orange-500 to-red-500" />
                <span>Testimonials</span>
              </motion.div>
              
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white mb-4 sm:mb-6 lg:mb-8 leading-tight">
                What our <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-400">Customers</span> say
              </h2>
              
              <p className="text-gray-400 text-sm sm:text-base md:text-lg mb-8 sm:mb-12 leading-relaxed font-medium">
                We take pride in serving thousands of happy customers in Bhubaneswar every single day.
              </p>
              
              <div className="flex flex-wrap items-center gap-6 sm:gap-8">
                <div>
                  <p className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-1">50k+</p>
                  <p className="text-[10px] sm:text-xs font-black text-gray-500 uppercase tracking-widest">Orders Delivered</p>
                </div>
                <div className="w-[1px] h-8 sm:h-12 bg-gray-700" />
                <div>
                  <p className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-1">4.9/5</p>
                  <p className="text-[10px] sm:text-xs font-black text-gray-500 uppercase tracking-widest">Average Rating</p>
                </div>
              </div>
            </div>

            <div className="space-y-4 sm:space-y-6">
              {testimonials.map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.2 }}
                  className="bg-white/5 backdrop-blur-md p-4 sm:p-6 md:p-8 lg:p-10 rounded-2xl sm:rounded-3xl md:rounded-[3rem] border border-white/10 relative group hover:bg-white/10 transition-all duration-500"
                >
                  <Quote className="absolute top-4 sm:top-6 right-4 sm:right-6 text-orange-500/20" size={32} sm:size={48} md:size={64} />
                  
                  <div className="flex items-center space-x-1 mb-3 sm:mb-4">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} size={14} className="sm:w-4 sm:h-4 text-orange-500 fill-orange-500" />
                    ))}
                  </div>
                  
                  <p className="text-gray-300 text-sm sm:text-base mb-4 sm:mb-6 leading-relaxed font-medium italic">"{t.text}"</p>
                  
                  <div className="flex items-center space-x-3 sm:space-x-4">
                    <img src={t.avatar} alt={t.name} className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-xl sm:rounded-2xl object-cover border-2 border-orange-500/20" />
                    <div>
                      <h4 className="text-white font-black text-sm sm:text-base">{t.name}</h4>
                      <p className="text-[10px] sm:text-xs text-orange-500 font-black uppercase tracking-widest">{t.role} • {t.location}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Blog/Articles Section */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">Food <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">Stories</span></h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-sm sm:text-base">Discover food guides, recipes, and stories from Bhubaneswar's food scene</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {blogPosts.map((post, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -5 }}
                className="group cursor-pointer"
              >
                <div className="relative h-40 sm:h-48 rounded-xl sm:rounded-2xl overflow-hidden mb-4">
                  <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <span className="absolute top-3 left-3 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-black">
                    {post.category}
                  </span>
                </div>
                <h3 className="font-black text-gray-900 text-sm sm:text-base mb-2 line-clamp-2 group-hover:text-orange-600 transition-colors">
                  {post.title}
                </h3>
                <div className="flex items-center text-xs text-gray-500">
                  <Clock size={12} className="mr-1" />
                  {post.readTime} read
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* App Download Section - Mobile Optimized */}
      <section className="py-16 sm:py-32 bg-gradient-to-b from-white to-gray-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-gradient-to-br from-orange-600 via-red-600 to-orange-600 rounded-3xl sm:rounded-[3rem] md:rounded-[4rem] p-6 sm:p-8 md:p-12 lg:p-24 relative overflow-hidden shadow-2xl shadow-orange-200">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl -mr-32 -mt-32" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-black rounded-full blur-3xl -ml-32 -mb-32" />
            </div>
            
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center relative z-10">
              <div className="text-white order-2 lg:order-1">
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black mb-4 sm:mb-6 lg:mb-8 leading-tight tracking-tighter">
                  Order from <br />
                  your <span className="text-black/20">Pocket.</span>
                </h2>
                
                <p className="text-orange-100 text-sm sm:text-base md:text-lg mb-6 sm:mb-8 lg:mb-12 max-w-lg leading-relaxed font-medium">
                  Download the ServeNest app for a faster, more personalized ordering experience. Get exclusive app-only offers!
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 mb-6 sm:mb-8 lg:mb-12">
                  <button className="bg-black text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl flex items-center justify-center space-x-3 hover:scale-105 transition-transform border border-white/10">
                    <Smartphone size={20} className="sm:w-6 sm:h-6" />
                    <div className="text-left">
                      <p className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest text-gray-400">Download on</p>
                      <p className="text-sm sm:text-base md:text-lg font-black">App Store</p>
                    </div>
                  </button>
                  
                  <button className="bg-black text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl flex items-center justify-center space-x-3 hover:scale-105 transition-transform border border-white/10">
                    <div className="w-6 h-6 sm:w-7 sm:h-7 bg-white/10 rounded-lg flex items-center justify-center">
                      <Zap size={14} className="sm:w-4 sm:h-4 text-orange-500" />
                    </div>
                    <div className="text-left">
                      <p className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest text-gray-400">Get it on</p>
                      <p className="text-sm sm:text-base md:text-lg font-black">Google Play</p>
                    </div>
                  </button>
                </div>
                
                <div className="flex flex-wrap gap-4 sm:gap-6">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 size={16} className="sm:w-5 sm:h-5 text-orange-200" />
                    <span className="text-xs sm:text-sm font-black uppercase tracking-widest text-orange-100">Live Tracking</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 size={16} className="sm:w-5 sm:h-5 text-orange-200" />
                    <span className="text-xs sm:text-sm font-black uppercase tracking-widest text-orange-100">Easy Payments</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 size={16} className="sm:w-5 sm:h-5 text-orange-200" />
                    <span className="text-xs sm:text-sm font-black uppercase tracking-widest text-orange-100">24/7 Support</span>
                  </div>
                </div>
              </div>

              <motion.div 
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                className="relative order-1 lg:order-2"
              >
                <div className="w-48 h-96 sm:w-56 sm:h-[400px] md:w-64 md:h-[500px] lg:w-72 lg:h-[600px] bg-black rounded-2xl sm:rounded-[2rem] md:rounded-[3rem] border-4 sm:border-6 md:border-8 border-white/20 shadow-2xl mx-auto relative overflow-hidden">
                  <img 
                    src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=500&q=80" 
                    className="w-full h-full object-cover opacity-90" 
                    alt="App Screenshot" 
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4 sm:p-6 text-center bg-gradient-to-t from-black/60 via-black/30 to-transparent">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-gradient-to-r from-orange-600 to-red-600 rounded-xl sm:rounded-2xl flex items-center justify-center text-white mb-3 sm:mb-4 shadow-2xl">
                      <ShoppingBag size={24} className="sm:w-7 sm:h-7" />
                    </div>
                    <h3 className="text-white font-black text-base sm:text-lg md:text-xl mb-1">ServeNest</h3>
                    <p className="text-orange-100 text-[8px] sm:text-[10px] font-bold">Fastest Food Delivery</p>
                  </div>
                </div>
                
                {/* App Store Rating Badge */}
                <motion.div 
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute -bottom-4 -right-4 bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-2xl hidden md:block"
                >
                  <div className="flex items-center space-x-2">
                    <Star className="text-yellow-500 fill-yellow-500" size={16} />
                    <div>
                      <p className="text-xs font-black">4.9</p>
                      <p className="text-[8px] text-gray-500">App Store</p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">Frequently Asked <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">Questions</span></h2>
            <p className="text-gray-500 text-sm sm:text-base">Got questions? We've got answers.</p>
          </div>

          <div className="space-y-4">
            {[
              { q: 'How fast is your delivery?', a: 'We deliver within 30 minutes in most areas of Bhubaneswar.' },
              { q: 'What payment methods do you accept?', a: 'We accept all major credit/debit cards, UPI, net banking, and cash on delivery.' },
              { q: 'Do you have vegetarian options?', a: 'Yes, we have a wide range of pure vegetarian dishes from various cuisines.' },
              { q: 'Can I track my order?', a: 'Absolutely! You can track your order in real-time through our app or website.' },
            ].map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="border border-gray-200 rounded-2xl p-4 sm:p-6 hover:shadow-lg transition-shadow"
              >
                <h3 className="font-black text-gray-900 text-sm sm:text-base mb-2">{faq.q}</h3>
                <p className="text-gray-600 text-xs sm:text-sm">{faq.a}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SEO Content Section */}
      <section className="py-16 sm:py-24 bg-gray-50/80">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white p-6 sm:p-8 md:p-12 lg:p-16 rounded-2xl sm:rounded-3xl md:rounded-[4rem] border border-gray-100 shadow-soft">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 mb-6 sm:mb-8 text-center">
              Why Choose <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">ServeNest</span> in Bhubaneswar?
            </h2>
            
            <div className="space-y-4 sm:space-y-6 text-gray-600 text-sm sm:text-base leading-relaxed font-medium">
              <p>
                <strong>ServeNest</strong> is Bhubaneswar's premier food delivery platform, dedicated to bringing you the most authentic flavors of Odisha. Whether you're in <strong>Patia</strong>, <strong>Saheed Nagar</strong>, <strong>Old Town</strong>, <strong>Kalinga Nagar</strong>, or <strong>Nayapalli</strong>, we ensure your favorite meals reach you fresh and hot within 30 minutes.
              </p>
              
              <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 py-4 sm:py-6 border-y border-gray-100">
                <div className="space-y-2">
                  <h4 className="font-black text-gray-900 flex items-center space-x-2 text-sm sm:text-base">
                    <CheckCircle2 size={16} className="sm:w-5 sm:h-5 text-green-500" />
                    <span>Local Expertise</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-500">We know the best hidden gems in Bhubaneswar, from the spiciest Gupchup in Unit-4 to the finest Dalma in Old Town.</p>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-black text-gray-900 flex items-center space-x-2 text-sm sm:text-base">
                    <CheckCircle2 size={16} className="sm:w-5 sm:h-5 text-green-500" />
                    <span>Hygiene First</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-500">All our partner restaurants are strictly vetted for hygiene and safety standards with regular quality checks.</p>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-black text-gray-900 flex items-center space-x-2 text-sm sm:text-base">
                    <CheckCircle2 size={16} className="sm:w-5 sm:h-5 text-green-500" />
                    <span>Local Flavors</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-500">From authentic Pakhala Bhata to modern fusion dishes, we bring you the best of Odia cuisine.</p>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-black text-gray-900 flex items-center space-x-2 text-sm sm:text-base">
                    <CheckCircle2 size={16} className="sm:w-5 sm:h-5 text-green-500" />
                    <span>Eco-Friendly</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-500">We use sustainable packaging and partner with eco-conscious restaurants to reduce environmental impact.</p>
                </div>
              </div>
              
              <p>
                Our mission is to support local restaurants and home kitchens, showcasing the rich culinary heritage of Odisha. From the spicy <strong>Mutton Kassa</strong> to the refreshing <strong>Pakhala Bhata</strong>, and from <strong>Chhena Poda</strong> to <strong>Dahi Bara Aloo Dum</strong>, we curate our menu to satisfy every palate.
              </p>
              
              <p>
                With advanced real-time tracking, secure payment options like Razorpay, and a dedicated support team available 24/7, ServeNest provides a world-class food ordering experience right here in the Temple City. We're not just delivering food; we're delivering happiness, tradition, and the authentic taste of Odisha to your doorstep.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-r from-orange-600 to-red-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-4">Get <span className="text-black/20">Exclusive</span> Offers</h2>
          <p className="text-orange-100 text-sm sm:text-base mb-6 sm:mb-8">Subscribe to our newsletter and get 20% off on your first order!</p>
          
          <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input 
              type="email" 
              placeholder="Enter your email" 
              className="flex-1 px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl border-2 border-white/20 bg-white/10 backdrop-blur text-white placeholder-white/60 focus:outline-none focus:border-white text-sm"
            />
            <button className="bg-black text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-black text-sm hover:bg-gray-900 transition-all whitespace-nowrap">
              Subscribe
            </button>
          </form>
          
          <p className="text-orange-200 text-xs mt-4">By subscribing, you agree to our Privacy Policy</p>
        </div>
      </section>

      {/* Footer Area with Location Links */}
      
    </>
  );
};

export default Home;