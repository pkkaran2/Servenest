import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  HelpCircle, 
  MessageCircle, 
  Phone, 
  Mail, 
  X,
  ChevronRight,
  Sparkles
} from 'lucide-react';

const QuickActions = () => {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    { icon: HelpCircle, label: 'FAQ', path: '/faq', color: 'bg-blue-500' },
    { icon: MessageCircle, label: 'Live Chat', action: () => window.dispatchEvent(new Event('openChat')), color: 'bg-green-500' },
    { icon: Phone, label: 'Call Us', action: () => window.location.href = 'tel:+918000123456', color: 'bg-purple-500' },
    { icon: Mail, label: 'Email', action: () => window.location.href = 'mailto:support@servenest.com', color: 'bg-orange-500' },
  ];

  return (
    <div className="fixed bottom-24 left-4 md:bottom-8 md:left-8 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="absolute bottom-20 left-0 bg-white rounded-2xl shadow-2xl border border-gray-100 p-3 min-w-[200px]"
          >
            {actions.map((action, i) => {
              const Icon = action.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  {action.path ? (
                    <Link
                      to={action.path}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-xl transition-colors group"
                    >
                      <div className={`w-8 h-8 ${action.color} rounded-lg flex items-center justify-center text-white`}>
                        <Icon size={16} />
                      </div>
                      <span className="flex-1 text-sm font-black text-gray-700">{action.label}</span>
                      <ChevronRight size={16} className="text-gray-400 group-hover:text-orange-500 transition-colors" />
                    </Link>
                  ) : (
                    <button
                      onClick={() => {
                        action.action?.();
                        setIsOpen(false);
                      }}
                      className="w-full flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-xl transition-colors group"
                    >
                      <div className={`w-8 h-8 ${action.color} rounded-lg flex items-center justify-center text-white`}>
                        <Icon size={16} />
                      </div>
                      <span className="flex-1 text-sm font-black text-gray-700">{action.label}</span>
                      <ChevronRight size={16} className="text-gray-400 group-hover:text-orange-500 transition-colors" />
                    </button>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-full shadow-2xl hover:shadow-orange-200 transition-all flex items-center justify-center relative"
      >
        {isOpen ? <X size={24} /> : <Sparkles size={24} />}
        
        {/* Pulse Animation */}
        <span className="absolute inset-0 rounded-full animate-ping bg-orange-400 opacity-20" />
      </motion.button>
    </div>
  );
};

export default QuickActions;