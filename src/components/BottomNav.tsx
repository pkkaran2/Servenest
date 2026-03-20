import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, UtensilsCrossed, ShoppingBag, User, LayoutDashboard } from 'lucide-react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';

const BottomNav = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
      <div className="flex justify-between items-center">
        <NavLink 
          to="/" 
          className={({ isActive }) => `flex flex-col items-center space-y-1 ${isActive ? 'text-orange-600' : 'text-gray-400'}`}
        >
          <Home size={22} />
          <span className="text-[10px] font-bold uppercase tracking-wider">Home</span>
        </NavLink>

        <NavLink 
          to="/menu" 
          className={({ isActive }) => `flex flex-col items-center space-y-1 ${isActive ? 'text-orange-600' : 'text-gray-400'}`}
        >
          <UtensilsCrossed size={22} />
          <span className="text-[10px] font-bold uppercase tracking-wider">Menu</span>
        </NavLink>

        <NavLink 
          to="/cart" 
          className={({ isActive }) => `flex flex-col items-center space-y-1 ${isActive ? 'text-orange-600' : 'text-gray-400'}`}
        >
          <ShoppingBag size={22} />
          <span className="text-[10px] font-bold uppercase tracking-wider">Cart</span>
        </NavLink>

        {isAuthenticated && user?.role === 'admin' ? (
          <NavLink 
            to="/admin" 
            className={({ isActive }) => `flex flex-col items-center space-y-1 ${isActive ? 'text-orange-600' : 'text-gray-400'}`}
          >
            <LayoutDashboard size={22} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Admin</span>
          </NavLink>
        ) : (
          <NavLink 
            to={isAuthenticated ? "/profile" : "/login"} 
            className={({ isActive }) => `flex flex-col items-center space-y-1 ${isActive ? 'text-orange-600' : 'text-gray-400'}`}
          >
            <User size={22} />
            <span className="text-[10px] font-bold uppercase tracking-wider">{isAuthenticated ? 'Profile' : 'Login'}</span>
          </NavLink>
        )}
      </div>
    </div>
  );
};

export default BottomNav;
