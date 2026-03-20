import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  path: string;
}

const Breadcrumbs = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  // Map paths to labels
  const pathLabelMap: { [key: string]: string } = {
    'menu': 'Menu',
    'cart': 'Cart',
    'checkout': 'Checkout',
    'profile': 'Profile',
    'order-tracking': 'Order Tracking',
    'product': 'Product',
    'admin': 'Admin',
    'analytics': 'Analytics',
    'users': 'Users',
    'orders': 'Orders',
    'products': 'Products',
    'settings': 'Settings',
  };

  const breadcrumbs: BreadcrumbItem[] = pathnames.map((name, index) => {
    const path = `/${pathnames.slice(0, index + 1).join('/')}`;
    // If name is a number, it's likely an ID, so we might want to handle it differently
    // For now, we'll just use the mapped label or the name itself
    const label = pathLabelMap[name] || name.charAt(0).toUpperCase() + name.slice(1);
    return { label, path };
  });

  return (
    <nav className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-8">
      <Link to="/" className="flex items-center hover:text-orange-600 transition-colors">
        <Home size={12} className="mr-1" />
        <span>Home</span>
      </Link>
      
      {breadcrumbs.map((breadcrumb, index) => {
        const isLast = index === breadcrumbs.length - 1;
        
        return (
          <React.Fragment key={breadcrumb.path}>
            <ChevronRight size={10} className="text-gray-300" />
            {isLast ? (
              <span className="text-gray-900 font-black">{breadcrumb.label}</span>
            ) : (
              <Link to={breadcrumb.path} className="hover:text-orange-600 transition-colors">
                {breadcrumb.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
