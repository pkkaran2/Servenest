import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  Youtube, 
  Mail, 
  Phone, 
  MapPin, 
  Heart, 
  ArrowRight, 
  Download, 
  ShieldCheck, 
  Truck, 
  Clock,
  ChevronUp
} from 'lucide-react';
import { motion } from 'framer-motion';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0a0a0a] text-white pt-24 pb-12 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange-600 to-transparent opacity-30"></div>
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-orange-600/5 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-orange-600/5 rounded-full blur-3xl"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Newsletter Section */}
        <div className="bg-gradient-to-br from-gray-900 to-black border border-white/5 rounded-[3rem] p-8 md:p-12 mb-20 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-orange-600/20 transition-all duration-700"></div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center relative">
            <div className="space-y-4">
              <h3 className="text-3xl md:text-4xl font-black tracking-tighter leading-tight">
                Join the <span className="text-orange-500">ServeNest</span> <br />
                Inner Circle
              </h3>
              <p className="text-gray-400 font-medium text-lg max-w-md">
                Get exclusive offers, early access to new dishes, and the best of Bhubaneswar food news.
              </p>
            </div>
            
            <div className="relative">
              <form className="flex flex-col sm:flex-row gap-4" onSubmit={(e) => e.preventDefault()}>
                <div className="flex-1 relative">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <input 
                    type="email" 
                    placeholder="Enter your email address" 
                    className="w-full pl-14 pr-6 py-5 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none font-medium transition-all"
                  />
                </div>
                <button className="bg-orange-600 hover:bg-orange-500 text-white px-8 py-5 rounded-2xl font-black text-lg shadow-xl shadow-orange-900/20 transition-all flex items-center justify-center space-x-2 group/btn">
                  <span>Subscribe</span>
                  <ArrowRight size={20} className="group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </form>
              <p className="text-[10px] text-gray-500 mt-4 font-bold uppercase tracking-widest text-center sm:text-left">
                * We respect your privacy. Unsubscribe at any time.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20">
          {/* Brand Section */}
          <div className="space-y-8">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-12 h-12 bg-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-900/20 group-hover:rotate-12 transition-transform duration-500">
                <span className="text-white font-black text-2xl">S</span>
              </div>
              <span className="text-3xl font-black tracking-tighter">
                Serve<span className="text-orange-500">Nest</span>
              </span>
            </Link>
            <p className="text-gray-400 text-base leading-relaxed font-medium">
              Bringing the authentic taste of Bhubaneswar right to your doorstep. We partner with the best local kitchens to serve you happiness in every bite.
            </p>
            <div className="flex space-x-4">
              {[
                { icon: <Facebook size={20} />, label: 'Facebook' },
                { icon: <Twitter size={20} />, label: 'Twitter' },
                { icon: <Instagram size={20} />, label: 'Instagram' },
                { icon: <Youtube size={20} />, label: 'Youtube' }
              ].map((social, i) => (
                <a 
                  key={i}
                  href="#" 
                  className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center hover:bg-orange-600 hover:border-orange-600 hover:scale-110 transition-all duration-300 group"
                  aria-label={social.label}
                >
                  <span className="text-gray-400 group-hover:text-white transition-colors">
                    {social.icon}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-8">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">Quick Links</h4>
            <ul className="space-y-4">
              {[
                { label: 'Explore Menu', to: '/menu' },
                { label: 'Your Orders', to: '/profile' },
                { label: 'Shopping Cart', to: '/cart' },
                { label: 'Become a Partner', to: '/register' },
                { label: 'Track Delivery', to: '#' }
              ].map((link, i) => (
                <li key={i}>
                  <Link 
                    to={link.to} 
                    className="text-gray-400 hover:text-white font-bold text-sm flex items-center group transition-colors"
                  >
                    <ChevronUp size={14} className="rotate-90 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-orange-500 mr-2" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="space-y-8">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">Support</h4>
            <ul className="space-y-4">
              {[
                'Help Center',
                'Terms of Service',
                'Privacy Policy',
                'Refund Policy',
                { label: 'Contact Support', to: '/contact' }
              ].map((item, i) => (
                <li key={i}>
                  <Link 
                    to={typeof item === 'string' ? '#' : item.to} 
                    className="text-gray-400 hover:text-white font-bold text-sm flex items-center group transition-colors"
                  >
                    <ChevronUp size={14} className="rotate-90 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-orange-500 mr-2" />
                    {typeof item === 'string' ? item : item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Apps */}
          <div className="space-y-8">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">Get in Touch</h4>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center flex-shrink-0 text-orange-500">
                  <MapPin size={20} />
                </div>
                <p className="text-gray-400 font-bold text-sm leading-relaxed">
                  Patia, Bhubaneswar,<br />Odisha 751024
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center flex-shrink-0 text-orange-500">
                  <Phone size={20} />
                </div>
                <p className="text-gray-400 font-bold text-sm">+91 98765 43210</p>
              </div>
            </div>

            <div className="pt-4 space-y-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Download our App</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 rounded-xl transition-all group">
                  <Download size={18} className="text-orange-500" />
                  <div className="text-left">
                    <p className="text-[8px] font-black uppercase leading-none opacity-50">Get it on</p>
                    <p className="text-xs font-black">App Store</p>
                  </div>
                </button>
                <button className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2.5 rounded-xl transition-all group">
                  <Download size={18} className="text-orange-500" />
                  <div className="text-left">
                    <p className="text-[8px] font-black uppercase leading-none opacity-50">Get it on</p>
                    <p className="text-xs font-black">Play Store</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Features Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12 border-y border-white/5 mb-16">
          {[
            { icon: <ShieldCheck size={28} />, title: '100% Safe', desc: 'FSSAI Certified', color: 'text-emerald-500' },
            { icon: <Truck size={28} />, title: 'Free Delivery', desc: 'On orders above ₹500', color: 'text-blue-500' },
            { icon: <Clock size={28} />, title: 'Fastest', desc: 'Under 35 mins', color: 'text-orange-500' },
            { icon: <Heart size={28} />, title: 'Local Love', desc: 'Authentic Flavors', color: 'text-rose-500' }
          ].map((feature, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center text-center space-y-3 group cursor-default"
            >
              <div className={`${feature.color} mb-2 p-4 bg-white/5 rounded-2xl group-hover:scale-110 group-hover:bg-white/10 transition-all duration-500 shadow-lg shadow-black/20`}>
                {feature.icon}
              </div>
              <h5 className="text-sm font-black uppercase tracking-wider group-hover:text-orange-500 transition-colors">{feature.title}</h5>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{feature.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Payment & Status Bar */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-8 mb-12 py-6 px-8 bg-white/5 border border-white/10 rounded-3xl">
          <div className="flex flex-wrap justify-center gap-6 items-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Secure Payments</p>
            <div className="flex gap-4 opacity-50 hover:opacity-100 transition-opacity">
              {['UPI', 'VISA', 'MASTERCARD', 'RUPAY', 'NET BANKING'].map((pay) => (
                <span key={pay} className="text-[10px] font-black border border-white/20 px-2 py-1 rounded-md">{pay}</span>
              ))}
            </div>
          </div>
          
          <div className="flex items-center space-x-3 bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-full">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">All Systems Operational</span>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start space-y-2">
            <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">
              © 2026 ServeNest Food Technologies Pvt Ltd. All rights reserved.
            </p>
            <div className="flex items-center space-x-4 text-[10px] font-black uppercase tracking-widest text-gray-600">
              <a href="#" className="hover:text-orange-500 transition-colors">Sitemap</a>
              <span>•</span>
              <a href="#" className="hover:text-orange-500 transition-colors">Cookies</a>
              <span>•</span>
              <a href="#" className="hover:text-orange-500 transition-colors">Security</a>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2 text-gray-500 text-[10px] font-black uppercase tracking-widest">
              <span>Made with</span>
              <Heart size={14} className="text-red-600 fill-red-600 animate-pulse" />
              <span>by Pabitra Technology, Bhubaneswar</span>
            </div>
            
            <button 
              onClick={scrollToTop}
              className="w-12 h-12 bg-orange-600 rounded-2xl flex items-center justify-center shadow-xl shadow-orange-900/20 hover:scale-110 active:scale-95 transition-all group"
              title="Back to Top"
            >
              <ChevronUp size={24} className="group-hover:-translate-y-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
