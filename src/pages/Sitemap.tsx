import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Map, ChevronRight, Home, Utensils, User, ShoppingBag, Info, Mail, Shield, FileText } from 'lucide-react';

const Sitemap = () => {
  const sections = [
    {
      title: 'Main Pages',
      icon: <Home size={24} className="text-orange-600" />,
      links: [
        { to: '/', label: 'Home' },
        { to: '/menu', label: 'Menu' },
        { to: '/cart', label: 'My Cart' },
        { to: '/contact', label: 'Contact Us' },
      ],
    },
    {
      title: 'User Account',
      icon: <User size={24} className="text-blue-600" />,
      links: [
        { to: '/profile', label: 'Profile' },
        { to: '/login', label: 'Sign In' },
        { to: '/register', label: 'Sign Up' },
      ],
    },
    {
      title: 'Legal & Info',
      icon: <Shield size={24} className="text-green-600" />,
      links: [
        { to: '/privacy', label: 'Privacy Policy' },
        { to: '/terms', label: 'Terms of Service' },
        { to: '/sitemap', label: 'Sitemap' },
      ],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-20"
      >
        <div className="w-20 h-20 bg-orange-50 rounded-3xl flex items-center justify-center mx-auto mb-8 text-orange-600">
          <Map size={40} />
        </div>
        <h1 className="text-5xl font-black text-gray-900 mb-6">Sitemap</h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
          Explore all sections of ServeNest and find what you're looking for with ease.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-12">
        {sections.map((section, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-soft hover:shadow-2xl hover:shadow-orange-200/20 transition-all duration-500"
          >
            <div className="flex items-center space-x-4 mb-8">
              <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center">
                {section.icon}
              </div>
              <h2 className="text-2xl font-black text-gray-900">{section.title}</h2>
            </div>

            <div className="space-y-4">
              {section.links.map((link, lIdx) => (
                <Link
                  key={lIdx}
                  to={link.to}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl group hover:bg-orange-600 transition-all"
                >
                  <span className="font-bold text-gray-700 group-hover:text-white transition-colors">{link.label}</span>
                  <ChevronRight size={18} className="text-gray-300 group-hover:text-white transition-colors" />
                </Link>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-24 p-12 bg-gray-900 rounded-[3rem] text-center text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-600/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl -ml-32 -mb-32"></div>
        
        <div className="relative z-10">
          <h2 className="text-3xl font-black mb-6">Can't find what you're looking for?</h2>
          <p className="text-gray-400 mb-10 max-w-xl mx-auto">
            Our support team is available 24/7 to help you navigate through our services.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center space-x-2 bg-orange-600 text-white px-10 py-5 rounded-2xl font-black text-lg hover:bg-orange-700 transition-all shadow-2xl shadow-orange-900/40"
          >
            <Mail size={20} />
            <span>Contact Support</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Sitemap;
