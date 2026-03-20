import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Search, Star, Eye, X } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { addToCart } from '../redux/slices/cartSlice';
import Breadcrumbs from '../components/Breadcrumbs';

const Menu = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const dispatch = useDispatch();

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category))).sort()];

  useEffect(() => {
    const query = searchParams.get('search');
    if (query !== null) {
      setSearchTerm(query);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products');
        setProducts(data);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => 
    (activeCategory === 'All' || p.category === activeCategory) &&
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs />
      <div className="flex flex-col lg:flex-row justify-between items-end mb-12 gap-8">
        <div className="max-w-xl">
          <h1 className="text-5xl font-black text-gray-900 mb-4 leading-tight">
            Explore <span className="text-orange-600">Bhubaneswar's</span> <br />
            Finest Flavors
          </h1>
          <p className="text-gray-500 text-lg">
            From traditional Odia Dalma to spicy street food, we bring the best of the Temple City to your table.
          </p>
        </div>
        
        <div className="w-full lg:w-auto space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search for dishes..." 
              className="pl-12 pr-12 py-4 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/10 w-full lg:w-80 shadow-soft"
              value={searchTerm}
              onChange={(e) => {
                const val = e.target.value;
                setSearchTerm(val);
                if (val) {
                  setSearchParams({ search: val });
                } else {
                  searchParams.delete('search');
                  setSearchParams(searchParams);
                }
              }}
            />
            {searchTerm && (
              <button 
                onClick={() => {
                  setSearchTerm('');
                  searchParams.delete('search');
                  setSearchParams(searchParams);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={18} />
              </button>
            )}
          </div>
          
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Filter by Category</p>
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-6 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${
                    activeCategory === cat 
                    ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' 
                    : 'bg-white text-gray-500 hover:bg-gray-100 border border-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="bg-white rounded-[2rem] p-4 md:p-6 space-y-4 animate-pulse border border-gray-50">
              <div className="aspect-square bg-gray-50 rounded-2xl"></div>
              <div className="h-4 bg-gray-50 rounded w-2/3"></div>
              <div className="h-4 bg-gray-50 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
              {filteredProducts.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="group bg-white rounded-[2rem] p-3 md:p-5 border border-gray-100 hover:shadow-2xl hover:shadow-orange-200/20 transition-all duration-500 relative"
                >
                  <Link to={`/product/${product.id}`} className="relative aspect-square overflow-hidden rounded-2xl mb-4 md:mb-6 block">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2 left-2 md:top-4 md:left-4 bg-white/90 backdrop-blur px-2 py-1 md:px-3 md:py-1.5 rounded-xl flex items-center space-x-1 shadow-sm">
                      <Star size={10} className="text-orange-500 fill-orange-500" />
                      <span className="text-[10px] md:text-xs font-black text-gray-900">{product.averageRating?.toFixed(1) || '0.0'}</span>
                    </div>
                    <div className="absolute bottom-2 right-2 md:bottom-4 md:right-4 bg-orange-600 text-white px-2 py-1 md:px-4 md:py-1.5 rounded-xl text-[10px] md:text-sm font-black shadow-lg">
                      ₹{product.price}
                    </div>
                  </Link>
                  
                  <div className="px-1 md:px-2">
                    <Link to={`/product/${product.id}`}>
                      <h3 className="font-black text-gray-900 text-sm md:text-xl leading-tight group-hover:text-orange-600 transition-colors line-clamp-1 mb-1 md:mb-2">{product.name}</h3>
                    </Link>
                    
                    <div className="flex items-center space-x-2 mb-2 md:mb-4 text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-400">
                      <span className="text-orange-600">{product.category}</span>
                    </div>

                    <button
                      onClick={() => dispatch(addToCart(product))}
                      disabled={!product.isAvailable}
                      className={`w-full py-2.5 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] md:text-sm transition-all flex items-center justify-center space-x-1 md:space-x-2 group/btn shadow-lg ${
                        product.isAvailable 
                        ? 'bg-gray-900 text-white hover:bg-orange-600 shadow-gray-200 hover:shadow-orange-200' 
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                      }`}
                    >
                      <ShoppingBag size={14} className="group-hover/btn:scale-110 transition-transform hidden md:block" />
                      <span>{product.isAvailable ? 'Add' : 'Sold Out'}</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-16 rounded-[3rem] border border-gray-100 shadow-soft text-center"
            >
              <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8 text-gray-300">
                <Search size={48} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-3">No dishes found</h3>
              <p className="text-gray-500 font-medium mb-8 max-w-md mx-auto">
                We couldn't find any dishes matching "{searchTerm}" in {activeCategory === 'All' ? 'our menu' : activeCategory}.
              </p>
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setActiveCategory('All');
                  searchParams.delete('search');
                  setSearchParams(searchParams);
                }}
                className="bg-orange-600 text-white px-8 py-4 rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-lg shadow-orange-100"
              >
                Clear All Filters
              </button>
            </motion.div>
          )}
        </>
      )}

      {/* SEO Content for Menu */}
      <div className="mt-32 pt-20 border-t border-gray-100">
        <div className="max-w-3xl">
          <h2 className="text-3xl font-black text-gray-900 mb-6">The Best Food Delivery in Bhubaneswar</h2>
          <div className="space-y-4 text-gray-500 leading-relaxed">
            <p>
              Looking for the best <strong>Odia cuisine</strong> in Bhubaneswar? ServeNest brings you a curated selection of dishes from top-rated local restaurants. Our menu features everything from the soul-satisfying <strong>Dalma</strong> to the rich and spicy <strong>Mutton Kassa</strong>.
            </p>
            <p>
              We understand the diverse palate of the Temple City. That's why we also offer a wide range of <strong>Indo-Chinese</strong>, <strong>Biryanis</strong>, and <strong>Street Foods</strong> like the famous Dahi Bara Aloodum. Every dish is prepared with fresh ingredients and delivered with care.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Menu;
