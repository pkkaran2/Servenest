import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft, Search } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative mb-12"
        >
          <h1 className="text-[12rem] md:text-[18rem] font-black text-gray-100 leading-none select-none">
            404
          </h1>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="w-32 h-32 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 mb-6 animate-bounce">
              <Search size={64} />
            </div>
            <h2 className="text-4xl font-black text-gray-900">Oops! Page Not Found</h2>
          </div>
        </motion.div>

        <p className="text-xl text-gray-500 mb-12 max-w-md mx-auto leading-relaxed">
          It seems the dish you're looking for isn't on our menu today. Let's get you back to the main kitchen!
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/"
            className="w-full sm:w-auto bg-gray-900 text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center space-x-2 hover:bg-orange-600 transition-all shadow-xl shadow-gray-200"
          >
            <Home size={20} />
            <span>Back to Home</span>
          </Link>
          <button
            onClick={() => window.history.back()}
            className="w-full sm:w-auto bg-white text-gray-900 border border-gray-100 px-8 py-4 rounded-2xl font-black flex items-center justify-center space-x-2 hover:bg-gray-50 transition-all shadow-soft"
          >
            <ArrowLeft size={20} />
            <span>Go Back</span>
          </button>
        </div>

        <div className="mt-20 pt-12 border-t border-gray-50">
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">Popular Pages</p>
          <div className="flex flex-wrap justify-center gap-6">
            <Link to="/menu" className="text-sm font-black text-gray-600 hover:text-orange-600 transition-colors">Menu</Link>
            <Link to="/cart" className="text-sm font-black text-gray-600 hover:text-orange-600 transition-colors">My Cart</Link>
            <Link to="/contact" className="text-sm font-black text-gray-600 hover:text-orange-600 transition-colors">Contact Us</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
