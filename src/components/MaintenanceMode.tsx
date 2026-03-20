import React from 'react';
import { motion } from 'framer-motion';
import { Wrench, Clock, Mail } from 'lucide-react';

const MaintenanceMode = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-orange-600 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-red-600 rounded-full blur-3xl animate-pulse animation-delay-2000" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center relative z-10 px-4"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="w-24 h-24 bg-gradient-to-r from-orange-600 to-red-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl"
        >
          <Wrench size={48} className="text-white" />
        </motion.div>

        <h1 className="text-4xl md:text-6xl font-black text-white mb-4">
          Under <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-400">Maintenance</span>
        </h1>

        <p className="text-xl text-gray-400 mb-8 max-w-2xl">
          We're making things even better! Our site is currently undergoing scheduled maintenance.
        </p>

        <div className="flex items-center justify-center space-x-4 mb-12">
          <div className="flex items-center space-x-2 text-orange-400">
            <Clock size={20} />
            <span className="font-black">Estimated time: 2 hours</span>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-md p-8 rounded-[2rem] border border-white/10 max-w-md mx-auto">
          <h3 className="text-white font-black mb-4">Get notified when we're back</h3>
          <div className="flex space-x-2">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-orange-500"
            />
            <button className="px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl font-black hover:shadow-lg transition-all">
              <Mail size={20} />
            </button>
          </div>
        </div>

        {/* Floating Elements */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-white/5 text-4xl"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            animate={{
              y: [null, -100, 100, -100],
              rotate: [0, 360],
            }}
            transition={{
              duration: 10 + Math.random() * 10,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
          >
            ⚙️
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default MaintenanceMode;