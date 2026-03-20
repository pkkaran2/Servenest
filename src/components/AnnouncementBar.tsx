import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Gift } from 'lucide-react';

const AnnouncementBar = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [currentOffer, setCurrentOffer] = useState(0);

  const offers = [
    { text: '🎉 Free delivery on orders above ₹299', code: 'FREEDEL' },
    { text: '🔥 20% off on your first order', code: 'FIRST20' },
    { text: '🎁 Combo offers starting at ₹199', code: 'COMBO' },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentOffer((prev) => (prev + 1) % offers.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      exit={{ y: -100 }}
      className="relative z-50 bg-gradient-to-r from-orange-600 to-red-600 text-white py-3 px-4 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentOffer}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="flex items-center space-x-4 mx-auto"
          >
            <Gift size={20} className="flex-shrink-0" />
            <span className="text-sm font-medium">{offers[currentOffer].text}</span>
            <span className="bg-white/20 backdrop-blur px-3 py-1 rounded-full text-xs font-black">
              CODE: {offers[currentOffer].code}
            </span>
          </motion.div>
        </AnimatePresence>

        <button
          onClick={() => setIsVisible(false)}
          className="flex-shrink-0 ml-4 hover:bg-white/10 rounded-full p-1 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Animated Background */}
      <div className="absolute inset-0 opacity-10">
        <motion.div
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent"
        />
      </div>
    </motion.div>
  );
};

export default AnnouncementBar;