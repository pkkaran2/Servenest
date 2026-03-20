import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, ShoppingBag, Utensils, Bell, Settings, LogOut, Truck, MessageSquare, Mail, Tag } from 'lucide-react';
import { motion } from 'framer-motion';
import Breadcrumbs from '../../components/Breadcrumbs';

const AdminLayout = () => {
  const navItems = [
    { to: '/admin/analytics', icon: <LayoutDashboard size={20} />, label: 'Analytics' },
    { to: '/admin/users', icon: <Users size={20} />, label: 'User Management' },
    { to: '/admin/orders', icon: <ShoppingBag size={20} />, label: 'Order Management' },
    { to: '/admin/delivery', icon: <Truck size={20} />, label: 'Delivery Management' },
    { to: '/admin/products', icon: <Utensils size={20} />, label: 'Product Catalog' },
    { to: '/admin/offers', icon: <Tag size={20} />, label: 'Offer Management' },
    { to: '/admin/reviews', icon: <MessageSquare size={20} />, label: 'Review Management' },
    { to: '/admin/contact-messages', icon: <Mail size={20} />, label: 'Contact Messages' },
    { to: '/admin/settings', icon: <Settings size={20} />, label: 'Global Settings' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-gray-100 p-8 sticky top-0 h-screen">
        <div className="flex items-center space-x-2 mb-12">
          <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-200">S</div>
          <span className="text-xl font-black text-gray-900 tracking-tighter">Admin<span className="text-orange-600">Nest</span></span>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item, i) => (
            <NavLink
              key={i}
              to={item.to}
              className={({ isActive }) => `flex items-center space-x-3 px-4 py-3.5 rounded-2xl font-bold text-sm transition-all ${
                isActive ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="pt-8 border-t border-gray-100 space-y-2">
          <button className="flex items-center space-x-3 px-4 py-3.5 rounded-2xl font-bold text-sm text-gray-400 hover:bg-red-50 hover:text-red-600 transition-all w-full">
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden bg-white border-b border-gray-100 p-4 sticky top-0 z-40 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center text-white font-black text-lg">S</div>
          <span className="text-lg font-black text-gray-900 tracking-tighter">Admin<span className="text-orange-600">Nest</span></span>
        </div>
        <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-xl">
          <Bell size={20} />
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 lg:p-12 pb-24 lg:pb-12 overflow-y-auto">
        <Breadcrumbs />
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
